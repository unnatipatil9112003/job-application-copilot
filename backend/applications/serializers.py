from rest_framework import serializers

from resumes.models import Resume

from .models import Application, StatusHistory
from .services import create_application, update_application


class StatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = StatusHistory
        fields = ("id", "from_status", "to_status", "changed_at")
        read_only_fields = fields


class ApplicationSerializer(serializers.ModelSerializer):
    """Serializes job applications for list, create, and update operations."""

    resume = serializers.PrimaryKeyRelatedField(
        queryset=Resume.objects.all(),
        required=False,
        allow_null=True,
    )

    class Meta:
        model = Application
        fields = (
            "id",
            "resume",
            "company",
            "role_title",
            "location",
            "source",
            "job_url",
            "jd_text",
            "status",
            "applied_date",
            "follow_up_date",
            "salary_range",
            "notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_resume(self, value: Resume | None) -> Resume | None:
        request = self.context.get("request")
        if value is not None and request is not None and value.user_id != request.user.id:
            raise serializers.ValidationError("You do not have permission to use this resume.")
        return value

    def create(self, validated_data: dict) -> Application:
        request = self.context["request"]
        return create_application(user=request.user, validated_data=validated_data)

    def update(self, instance: Application, validated_data: dict) -> Application:
        return update_application(application=instance, validated_data=validated_data)


class ApplicationDetailSerializer(ApplicationSerializer):
    """Includes status transition history when retrieving a single application."""

    status_history = StatusHistorySerializer(many=True, read_only=True)

    class Meta(ApplicationSerializer.Meta):
        fields = ApplicationSerializer.Meta.fields + ("status_history",)


class ApplicationStatusSerializer(serializers.Serializer):
    """Validates status payloads for PATCH /api/applications/{id}/status/."""

    status = serializers.ChoiceField(choices=Application.Status.choices)
