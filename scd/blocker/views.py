from django.db import IntegrityError, transaction
from django.db.models import F, Sum, Value
from django.db.models.functions import Greatest
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, serializers
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import DailyStat, DetectorConfig, Device, Mutation, Platform, Rule
from .serializers import RegisterSerializer, RuleWrite, StatWrite

RULE_FIELDS = ["platform", "enabled", "days", "start", "end", "timezone", "version"]

def rule_data(rule):
    data = {f: getattr(rule, f) for f in RULE_FIELDS}
    data["start"], data["end"] = str(rule.start), str(rule.end)
    return data

class Register(generics.CreateAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer
    throttle_scope = "auth"

class Me(APIView):
    def delete(self, request):
        request.user.delete()
        return Response(status=204)

class Devices(APIView):
    def post(self, request):
        device_id = serializers.UUIDField().run_validation(request.data.get("id"))
        device, created = Device.objects.get_or_create(id=device_id, defaults={"user": request.user})
        if device.user_id != request.user.id:
            return Response(status=404)
        return Response({"id": str(device.id)}, status=201 if created else 200)

class Rules(APIView):
    def get(self, request):
        return Response([rule_data(r) for r in Rule.objects.filter(user=request.user)])

class Conflict(Exception):
    pass

class RuleDetail(APIView):
    def put(self, request, platform):
        if platform not in Platform.values:
            return Response(status=404)
        body = RuleWrite(data=request.data)
        body.is_valid(raise_exception=True)
        data = dict(body.validated_data)
        mutation_id, version = data.pop("mutation_id"), data.pop("version")
        mine = Rule.objects.filter(user=request.user, platform=platform)
        seen = Mutation.objects.filter(user=request.user, mutation_id=mutation_id)
        if previous := seen.first():
            return Response(previous.result)
        try:
            with transaction.atomic():
                mutation = Mutation.objects.create(user=request.user, mutation_id=mutation_id)
                if version == 0:
                    Rule.objects.create(user=request.user, platform=platform, **data)
                elif not mine.filter(version=version).update(version=F("version") + 1, **data):
                    raise Conflict
                mutation.result = rule_data(mine.get())
                mutation.save(update_fields=["result"])
        except (IntegrityError, Conflict):
            if previous := seen.first():  # same request arrived twice at once
                return Response(previous.result)
            current = mine.first()
            return Response({"current": rule_data(current) if current else None}, status=409)
        return Response(mutation.result)

class Stats(APIView):
    throttle_scope = "stats"

    def put(self, request):
        body = StatWrite(data=request.data)
        body.is_valid(raise_exception=True)
        d = body.validated_data
        device = get_object_or_404(Device, id=d["device_id"], user=request.user)
        stat, _ = DailyStat.objects.get_or_create(device=device, date=d["date"], platform=d["platform"])
        DailyStat.objects.filter(pk=stat.pk).update(blocks=Greatest(F("blocks"), Value(d["blocks"])))
        return Response(status=204)

    def get(self, request):
        rows = DailyStat.objects.filter(device__user=request.user)
        for param, lookup in (("from", "date__gte"), ("to", "date__lte")):
            if raw := request.query_params.get(param):
                day = serializers.DateField().run_validation(raw)
                rows = rows.filter(**{lookup: day})
        return Response(list(rows.values("date", "platform").annotate(total=Sum("blocks")).order_by("date", "platform")))

class Configs(APIView):
    def get(self, request):
        app_version = serializers.IntegerField(min_value=0)
        result = {}
        for platform in Platform.values:
            # each app has its own version code, e.g. ?youtube=123
            code = app_version.run_validation(request.query_params.get(platform, 0))
            config = DetectorConfig.objects.filter(
                platform=platform, active=True, min_app_version__lte=code
            ).order_by("-config_version").first()
            if config:
                result[platform] = {"config_version": config.config_version, "signatures": config.signatures}
        return Response(result)
