from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(_request):
    """Simple health probe endpoint for uptime checks."""
    return JsonResponse({"status": "ok", "service": "ai-job-copilot-api"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    path("api/auth/", include("accounts.urls")),
    path("api/applications/", include("applications.urls")),
]
