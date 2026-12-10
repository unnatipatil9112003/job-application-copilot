from django.conf import settings
from django.db import models


class Application(models.Model):
    """Represents a single job application tracked by a user."""

    class Status(models.TextChoices):
        SAVED = "saved", "Saved"
        APPLIED = "applied", "Applied"
        INTERVIEW = "interview", "Interview"
        OFFER = "offer", "Offer"
        REJECTED = "rejected", "Rejected"

    class Source(models.TextChoices):
        NAUKRI = "naukri", "Naukri"
        LINKEDIN = "linkedin", "LinkedIn"
        REFERRAL = "referral", "Referral"
        COMPANY_SITE = "company_site", "Company Site"
        OTHER = "other", "Other"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    resume = models.ForeignKey(
        "resumes.Resume",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="applications",
    )
    company = models.CharField(max_length=150)
    role_title = models.CharField(max_length=150)
    location = models.CharField(max_length=150, blank=True)
    source = models.CharField(
        max_length=30,
        choices=Source.choices,
        default=Source.OTHER,
    )
    job_url = models.URLField(max_length=500, blank=True)
    jd_text = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.SAVED,
    )
    applied_date = models.DateField(null=True, blank=True)
    follow_up_date = models.DateField(null=True, blank=True)
    salary_range = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["user", "created_at"]),
            models.Index(fields=["user", "follow_up_date"]),
        ]

    def __str__(self) -> str:
        return f"{self.company} - {self.role_title} ({self.status})"


class StatusHistory(models.Model):
    """Audit trail of status transitions for an application (powers response-time analytics)."""

    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name="status_history",
    )
    from_status = models.CharField(
        max_length=20,
        choices=Application.Status.choices,
        blank=True,
    )
    to_status = models.CharField(
        max_length=20,
        choices=Application.Status.choices,
    )
    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-changed_at"]
        verbose_name_plural = "Status histories"
        indexes = [
            models.Index(fields=["application", "changed_at"]),
        ]

    def __str__(self) -> str:
        origin = self.from_status or "created"
        return f"{self.application_id}: {origin} -> {self.to_status}"


class Analysis(models.Model):
    """Persisted resume-vs-JD match analysis (prevents redundant AI calls)."""

    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name="analyses",
    )
    resume = models.ForeignKey(
        "resumes.Resume",
        on_delete=models.CASCADE,
        related_name="analyses",
    )
    match_score = models.FloatField()
    matched_skills = models.JSONField(default=list)
    missing_skills = models.JSONField(default=list)
    keywords = models.JSONField(default=list)
    suggestions = models.JSONField(default=list)
    model_name = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Analyses"

    def __str__(self) -> str:
        return f"Analysis #{self.id} for App #{self.application_id} ({self.match_score}%)"


class GeneratedDocument(models.Model):
    """Versioned AI-generated document (cover letter, emails, bullet suggestions)."""

    class DocType(models.TextChoices):
        COVER_LETTER = "cover_letter", "Cover Letter"
        RECRUITER_EMAIL = "recruiter_email", "Recruiter Email"
        FOLLOWUP_EMAIL = "followup_email", "Follow-up Email"
        BULLET_SUGGESTIONS = "bullet_suggestions", "Bullet Suggestions"

    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name="generated_documents",
    )
    doc_type = models.CharField(max_length=30, choices=DocType.choices)
    content = models.TextField()
    version = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["application", "doc_type", "version"]),
        ]

    def __str__(self) -> str:
        return f"{self.doc_type} v{self.version} (App #{self.application_id})"


class AIUsageLog(models.Model):
    """Tracks per-user daily AI usage for quotas and debugging (never stores full text)."""

    class Status(models.TextChoices):
        SUCCESS = "success", "Success"
        ERROR = "error", "Error"
        RATE_LIMITED = "rate_limited", "Rate Limited"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ai_usage_logs",
    )
    feature = models.CharField(max_length=50)
    status = models.CharField(max_length=20, choices=Status.choices)
    input_chars = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "created_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.user_id} | {self.feature} | {self.status}"
