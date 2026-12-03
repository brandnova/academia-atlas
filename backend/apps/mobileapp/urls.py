from django.urls import path

from .views import MobileAppAdminView, MobileAppPublicView

urlpatterns = [
    path("mobile-app/", MobileAppPublicView.as_view(), name="mobile-app-public"),
    path("admin/mobile-app/", MobileAppAdminView.as_view(), name="mobile-app-admin"),
]