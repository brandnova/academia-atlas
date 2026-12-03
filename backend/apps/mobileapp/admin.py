from django.contrib import admin

from .models import MobileAppConfig


@admin.register(MobileAppConfig)
class MobileAppConfigAdmin(admin.ModelAdmin):
    list_display = ("is_enabled", "version_label", "updated_by", "updated_at")
    readonly_fields = ("updated_by", "created_at", "updated_at")

    def has_add_permission(self, request):
        return not MobileAppConfig.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False

    def save_model(self, request, obj, form, change):
        obj.updated_by = request.user
        super().save_model(request, obj, form, change)