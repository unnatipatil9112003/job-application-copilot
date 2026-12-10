from django.contrib import admin

from .models import Resume


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "user", "is_master", "created_at", "updated_at")
    list_filter = ("is_master", "created_at")
    search_fields = ("title", "user__email", "user__username")
    # Exclude raw_text from list views and mark timestamps read-only for privacy/safety
    readonly_fields = ("created_at", "updated_at")
