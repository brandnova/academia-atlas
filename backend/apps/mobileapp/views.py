from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsPlatformAdmin

from .models import MobileAppConfig, disabled_payload
from .serializers import MobileAppConfigSerializer


class MobileAppPublicView(APIView):
    """Public and read only. No authentication on purpose: it never varies by user,
    and skipping it means an expired token cookie can never turn a harmless banner
    lookup into a 401. Reads without creating the settings row."""

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        config = MobileAppConfig.objects.first()
        return Response(config.public_payload() if config else disabled_payload())


class MobileAppAdminView(APIView):
    permission_classes = [IsPlatformAdmin]

    def get(self, request):
        config = MobileAppConfig.get_solo()
        return Response(MobileAppConfigSerializer(config).data)

    def patch(self, request):
        config = MobileAppConfig.get_solo()
        serializer = MobileAppConfigSerializer(config, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(updated_by=request.user)
        return Response(serializer.data)