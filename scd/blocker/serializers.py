from zoneinfo import available_timezones
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import Platform

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, data):
        return User.objects.create_user(**data)

class RuleWrite(serializers.Serializer):
    mutation_id = serializers.UUIDField()
    version = serializers.IntegerField(min_value=0)  # 0 = new rule
    enabled = serializers.BooleanField()
    days = serializers.ListField(child=serializers.IntegerField(min_value=0, max_value=6), max_length=7)
    start = serializers.TimeField()
    end = serializers.TimeField()
    timezone = serializers.CharField()

    def validate_timezone(self, value):
        if value not in available_timezones():
            raise serializers.ValidationError("Unknown timezone.")
        return value

class StatWrite(serializers.Serializer):
    device_id = serializers.UUIDField()
    date = serializers.DateField()
    platform = serializers.ChoiceField(Platform.choices)
    blocks = serializers.IntegerField(min_value=0, max_value=100000)
