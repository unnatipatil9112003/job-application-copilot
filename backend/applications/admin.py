from django.contrib import admin

from .models import AIUsageLog, Analysis, Application, GeneratedDocument, StatusHistory


class StatusHistoryInline(admin.TabularInline):
    model = StatusHistory
    extra = 0
    readonly_fields = ("from_status", "to_status", "changed_at")
    can_delete = False


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "company",
        "role_title",
        "status",
        "source",
        "user",
        "applied_date",
        "follow_up_date",
        "updated_at",
    )
    list_filter = ("status", "source", "created_at")
    search_fields = ("company", "role_title", "location", "user__email", "user__username")
    readonly_fields = ("created_at", "updated_at")
    inlines = [StatusHistoryInline]


@admin.register(StatusHistory)
class StatusHistoryAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "from_status", "to_status", "changed_at")
    list_filter = ("to_status", "changed_at")
    readonly_fields = ("changed_at",)


@admin.register(Analysis)
class AnalysisAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "resume", "match_score", "model_name", "created_at")
    list_filter = ("model_name", "created_at")
    readonly_fields = ("created_at",)


@admin.register(GeneratedDocument)
class GeneratedDocumentAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "doc_type", "version", "created_at")
    list_filter = ("doc_type", "created_at")
    readonly_fields = ("created_at",)


@admin.register(AIUsageLog)
class AIUsageLogAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "feature", "status", "input_chars", "created_at")
    list_filter = ("feature", "status", "created_at")
    search_fields = ("user__email", "user__username", "feature")
    readonly_fields = ("created_at",)
