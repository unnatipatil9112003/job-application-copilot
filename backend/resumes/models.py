from django.conf import settings
from django.db import models


class Resume(models.Model):
    """Stores a user's uploaded or pasted resume and its extracted structured data."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="resumes",
    )
    title = models.CharField(max_length=150)
    file = models.FileField(upload_to="resumes/%Y/%m/", blank=True, null=True)
    raw_text = models.TextField(blank=True)
    parsed_json = models.JSONField(default=dict, blank=True)
    is_master = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_master", "-updated_at"]
        indexes = [
            models.Index(fields=["user", "is_master"]),
        ]

    def __str__(self) -> str:
        return f"{self.title} ({self.user.username})"
