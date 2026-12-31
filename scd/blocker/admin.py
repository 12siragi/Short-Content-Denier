from django.contrib import admin
from .models import DetectorConfig

@admin.register(DetectorConfig)
class DetectorConfigAdmin(admin.ModelAdmin):
    list_display = ["platform", "config_version", "min_app_version", "active"]
