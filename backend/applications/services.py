from django.db import transaction
from django.utils import timezone

from .models import Application, StatusHistory


@transaction.atomic
def create_application(user, validated_data: dict) -> Application:
    """Create an application and record its initial status history entry."""
    status = validated_data.get("status", Application.Status.SAVED)
    if status == Application.Status.APPLIED and not validated_data.get("applied_date"):
        validated_data["applied_date"] = timezone.localdate()

    application = Application.objects.create(user=user, **validated_data)
    StatusHistory.objects.create(
        application=application,
        from_status="",
        to_status=application.status,
    )
    return application


@transaction.atomic
def update_application(application: Application, validated_data: dict) -> Application:
    """Update application fields and log status history if status changed."""
    old_status = application.status
    new_status = validated_data.get("status", old_status)

    if (
        new_status == Application.Status.APPLIED
        and old_status != Application.Status.APPLIED
        and application.applied_date is None
        and "applied_date" not in validated_data
    ):
        validated_data["applied_date"] = timezone.localdate()

    for attr, value in validated_data.items():
        setattr(application, attr, value)
    application.save()

    if new_status != old_status:
        StatusHistory.objects.create(
            application=application,
            from_status=old_status,
            to_status=new_status,
        )
    return application


@transaction.atomic
def update_application_status(application: Application, new_status: str) -> Application:
    """Transition application status (used by Kanban drag-and-drop) and log history."""
    old_status = application.status
    if new_status == old_status:
        return application

    application.status = new_status
    update_fields = ["status", "updated_at"]
    if new_status == Application.Status.APPLIED and application.applied_date is None:
        application.applied_date = timezone.localdate()
        update_fields.append("applied_date")

    application.save(update_fields=update_fields)
    StatusHistory.objects.create(
        application=application,
        from_status=old_status,
        to_status=new_status,
    )
    return application
