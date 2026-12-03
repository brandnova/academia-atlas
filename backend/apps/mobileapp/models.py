import uuid

from django.conf import settings
from django.db import models


def _https_only(url):
    """Never hand a non-https link to a client, even if one was saved through the
    Django admin site, which does not apply the API's https check."""
    url = (url or "").strip()
    return url if url.startswith("https://") else ""


def disabled_payload():
    return {"enabled": False, "version_label": "", "android": None, "ios": None}


class MobileAppConfig(models.Model):
    """Single settings row for the web's mobile app promotion. Never listed,
    always read through get_solo(). Links, not uploads."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    is_enabled = models.BooleanField(default=False)
    version_label = models.CharField(max_length=40, blank=True)
    apk_url = models.URLField(max_length=500, blank=True)
    play_store_url = models.URLField(max_length=500, blank=True)
    app_store_url = models.URLField(max_length=500, blank=True)
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "mobile app config"
        verbose_name_plural = "mobile app config"

    def __str__(self):
        return "Mobile app links"

    @classmethod
    def get_solo(cls):
        return cls.objects.first() or cls.objects.create()

    def public_payload(self):
        """What visitors may see. The priority rule lives here, once: a store link
        beats the APK on Android, iPhone only ever gets an App Store link."""
        if not self.is_enabled:
            return disabled_payload()

        play = _https_only(self.play_store_url)
        apk = _https_only(self.apk_url)
        app_store = _https_only(self.app_store_url)

        android = None
        if play:
            android = {"url": play, "kind": "store"}
        elif apk:
            android = {"url": apk, "kind": "apk"}
        ios = {"url": app_store, "kind": "store"} if app_store else None

        return {
            "enabled": True,
            "version_label": self.version_label,
            "android": android,
            "ios": ios,
        }