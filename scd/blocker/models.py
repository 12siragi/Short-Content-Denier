import uuid
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

class Platform(models.TextChoices):
    INSTAGRAM = "instagram"
    TIKTOK = "tiktok"
    YOUTUBE = "youtube"

class Device(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

class Rule(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE)
    platform = models.CharField(max_length=20, choices=Platform.choices)
    enabled = models.BooleanField(default=True)
    days = models.JSONField()  # 0=Monday
    start = models.TimeField()  # start == end means all day
    end = models.TimeField()
    timezone = models.CharField(max_length=64)
    version = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "platform"], name="one_rule_per_platform")]

class Mutation(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, models.CASCADE)
    mutation_id = models.UUIDField()
    result = models.JSONField(null=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["user", "mutation_id"], name="unique_mutation")]

class DailyStat(models.Model):
    device = models.ForeignKey(Device, models.CASCADE)
    date = models.DateField()
    platform = models.CharField(max_length=20, choices=Platform.choices)
    blocks = models.PositiveIntegerField(default=0)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["device", "date", "platform"], name="one_stat_per_day")]

class DetectorConfig(models.Model):
    platform = models.CharField(max_length=20, choices=Platform.choices)
    config_version = models.PositiveIntegerField()
    min_app_version = models.PositiveBigIntegerField(default=0)
    signatures = models.JSONField(help_text='[{"id": "yt-1", "view_id": "..."}]')
    active = models.BooleanField(default=False)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["platform", "config_version"], name="unique_config")]

    def clean(self):
        items = self.signatures
        if not isinstance(items, list) or not items or not all(
            isinstance(s, dict) and set(s) == {"id", "view_id"}
            and all(isinstance(v, str) and v for v in s.values()) for s in items
        ):
            raise ValidationError({"signatures": "Need a list of {id, view_id} strings."})
