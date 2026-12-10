import pytest
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from applications.models import Application, StatusHistory
from resumes.models import Resume

User = get_user_model()


def _auth_client(user: User) -> APIClient:
    client = APIClient()
    token = str(RefreshToken.for_user(user).access_token)
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    return client


@pytest.mark.django_db
class TestApplicationsAPI:
    def setup_method(self):
        self.user_a = User.objects.create_user(
            username="alice@example.com",
            email="alice@example.com",
            password="Password123!",
        )
        self.user_b = User.objects.create_user(
            username="bob@example.com",
            email="bob@example.com",
            password="Password123!",
        )
        self.client_a = _auth_client(self.user_a)
        self.client_b = _auth_client(self.user_b)

    def test_health_endpoint(self):
        resp = APIClient().get("/api/health/")
        assert resp.status_code == status.HTTP_200_OK
        assert resp.json()["status"] == "ok"

    def test_unauthenticated_requests_rejected(self):
        resp = APIClient().get("/api/applications/")
        assert resp.status_code == status.HTTP_401_UNAUTHORIZED

    def test_create_application_records_initial_status_history(self):
        payload = {
            "company": "Razorpay",
            "role_title": "Junior Backend Engineer",
            "location": "Bengaluru",
            "source": "linkedin",
            "job_url": "https://razorpay.com/jobs/123",
            "jd_text": "Python, Django, PostgreSQL, REST APIs",
            "status": "saved",
            "notes": "Ask referral before applying",
        }
        resp = self.client_a.post("/api/applications/", payload, format="json")
        assert resp.status_code == status.HTTP_201_CREATED
        app_id = resp.data["id"]

        history = StatusHistory.objects.filter(application_id=app_id)
        assert history.count() == 1
        assert history.first().from_status == ""
        assert history.first().to_status == "saved"

    def test_status_transition_endpoint_logs_history_and_sets_applied_date(self):
        create_resp = self.client_a.post(
            "/api/applications/",
            {"company": "Zerodha", "role_title": "Full Stack Developer"},
            format="json",
        )
        app_id = create_resp.data["id"]
        assert create_resp.data["applied_date"] is None

        # Transition saved -> applied
        patch_resp = self.client_a.patch(
            f"/api/applications/{app_id}/status/",
            {"status": "applied"},
            format="json",
        )
        assert patch_resp.status_code == status.HTTP_200_OK
        assert patch_resp.data["status"] == "applied"
        assert patch_resp.data["applied_date"] is not None
        assert len(patch_resp.data["status_history"]) == 2
        assert patch_resp.data["status_history"][0]["from_status"] == "saved"
        assert patch_resp.data["status_history"][0]["to_status"] == "applied"

        # Same-status transition should not duplicate history
        noop_resp = self.client_a.patch(
            f"/api/applications/{app_id}/status/",
            {"status": "applied"},
            format="json",
        )
        assert noop_resp.status_code == status.HTTP_200_OK
        assert len(noop_resp.data["status_history"]) == 2

    def test_invalid_status_rejected(self):
        create_resp = self.client_a.post(
            "/api/applications/",
            {"company": "Postman", "role_title": "SDE-1"},
            format="json",
        )
        app_id = create_resp.data["id"]
        resp = self.client_a.patch(
            f"/api/applications/{app_id}/status/",
            {"status": "ghosted"},
            format="json",
        )
        assert resp.status_code == status.HTTP_400_BAD_REQUEST

    def test_filters_and_search(self):
        self.client_a.post(
            "/api/applications/",
            {
                "company": "Swiggy",
                "role_title": "Django Developer",
                "source": "naukri",
                "status": "applied",
                "applied_date": "2026-12-01",
            },
            format="json",
        )
        self.client_a.post(
            "/api/applications/",
            {
                "company": "Cred",
                "role_title": "React Frontend",
                "source": "linkedin",
                "status": "saved",
            },
            format="json",
        )

        by_status = self.client_a.get("/api/applications/?status=applied")
        assert by_status.status_code == status.HTTP_200_OK
        assert by_status.data["count"] == 1
        assert by_status.data["results"][0]["company"] == "Swiggy"

        by_search = self.client_a.get("/api/applications/?search=Frontend")
        assert by_search.status_code == status.HTTP_200_OK
        assert by_search.data["count"] == 1
        assert by_search.data["results"][0]["company"] == "Cred"

        by_date = self.client_a.get("/api/applications/?applied_after=2026-12-01")
        assert by_date.status_code == status.HTTP_200_OK
        assert by_date.data["count"] == 1

    def test_cross_user_isolation(self):
        app_a = Application.objects.create(
            user=self.user_a,
            company="Flipkart",
            role_title="Backend Intern",
        )
        resume_a = Resume.objects.create(
            user=self.user_a,
            title="Alice Master",
            raw_text="Python, Django",
            is_master=True,
        )

        # User B cannot see User A's application in list
        list_b = self.client_b.get("/api/applications/")
        assert list_b.status_code == status.HTTP_200_OK
        assert list_b.data["count"] == 0

        # User B cannot retrieve, update, transition status, or delete User A's application
        assert self.client_b.get(f"/api/applications/{app_a.id}/").status_code == status.HTTP_404_NOT_FOUND
        assert (
            self.client_b.patch(
                f"/api/applications/{app_a.id}/",
                {"company": "Hacked"},
                format="json",
            ).status_code
            == status.HTTP_404_NOT_FOUND
        )
        assert (
            self.client_b.patch(
                f"/api/applications/{app_a.id}/status/",
                {"status": "offer"},
                format="json",
            ).status_code
            == status.HTTP_404_NOT_FOUND
        )
        assert (
            self.client_b.delete(f"/api/applications/{app_a.id}/").status_code
            == status.HTTP_404_NOT_FOUND
        )

        # User B cannot link User A's resume to User B's application
        bad_resume_resp = self.client_b.post(
            "/api/applications/",
            {
                "company": "Meesho",
                "role_title": "SDE-1",
                "resume": resume_a.id,
            },
            format="json",
        )
        assert bad_resume_resp.status_code == status.HTTP_400_BAD_REQUEST
