from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import URLValidator
from rest_framework import serializers

from .models import MobileAppConfig

_https_validator = URLValidator(schemes=["https"])


def _clean_https_url(value):
    value = (value or "").strip()
    if not value:
        return ""
    try:
        _https_validator(value)
    except DjangoValidationError:
        raise serializers.ValidationError("Enter a valid https URL.")
    return value


class MobileAppConfigSerializer(serializers.ModelSerializer):
    version_label = serializers.CharField(max_length=40, allow_blank=True, required=False)
    apk_url = serializers.CharField(max_length=500, allow_blank=True, required=False)
    play_store_url = serializers.CharField(max_length=500, allow_blank=True, required=False)
    app_store_url = serializers.CharField(max_length=500, allow_blank=True, required=False)
    updated_by = serializers.SerializerMethodField()

    class Meta:
        model = MobileAppConfig
        fields = [
            "is_enabled",
            "version_label",
            "apk_url",
            "play_store_url",
            "app_store_url",
            "updated_by",
            "updated_at",
        ]
        read_only_fields = ["updated_by", "updated_at"]

    def get_updated_by(self, obj):
        user = obj.updated_by
        return {"id": str(user.id), "full_name": user.full_name} if user else None

    def validate_apk_url(self, value):
        return _clean_https_url(value)

    def validate_play_store_url(self, value):
        return _clean_https_url(value)

    def validate_app_store_url(self, value):
        return _clean_https_url(value)