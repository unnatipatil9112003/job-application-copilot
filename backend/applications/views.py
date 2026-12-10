from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .filters import ApplicationFilter
from .models import Application
from .permissions import IsOwner
from .serializers import (
    ApplicationDetailSerializer,
    ApplicationSerializer,
    ApplicationStatusSerializer,
)
from .services import update_application_status


class ApplicationViewSet(viewsets.ModelViewSet):
    """
    CRUD and Kanban status transitions for the authenticated user's job applications.

    Endpoints:
    - GET    /api/applications/            (filterable by status, source, company, dates, search)
    - POST   /api/applications/
    - GET    /api/applications/{id}/
    - PATCH  /api/applications/{id}/
    - DELETE /api/applications/{id}/
    - PATCH  /api/applications/{id}/status/
    """

    permission_classes = [permissions.IsAuthenticated, IsOwner]
    filterset_class = ApplicationFilter
    search_fields = ("company", "role_title", "location", "notes")
    ordering_fields = ("created_at", "updated_at", "applied_date", "follow_up_date", "company")
    ordering = ("-updated_at",)

    def get_queryset(self):
        qs = Application.objects.filter(user=self.request.user).select_related("resume")
        if self.action == "retrieve":
            qs = qs.prefetch_related("status_history")
        return qs

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ApplicationDetailSerializer
        if self.action == "update_status":
            return ApplicationStatusSerializer
        return ApplicationSerializer

    @action(detail=True, methods=["patch"], url_path="status")
    def update_status(self, request, pk=None):
        application = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated = update_application_status(
            application=application,
            new_status=serializer.validated_data["status"],
        )
        return Response(
            ApplicationDetailSerializer(updated, context={"request": request}).data,
            status=status.HTTP_200_OK,
        )
