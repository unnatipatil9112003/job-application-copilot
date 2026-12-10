from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """Allows access only to the owner of the object."""

    def has_object_permission(self, request, view, obj) -> bool:
        return getattr(obj, "user_id", None) == request.user.id
