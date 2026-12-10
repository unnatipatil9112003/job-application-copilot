import pytest
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APIClient

from applications.models import Application

User = get_user_model()


@pytest.mark.django_db
class TestAuthEndpoints:
    def setup_method(self):
        self.client = APIClient()

    def test_register_creates_user_with_hashed_password_and_returns_tokens(self):
        payload = {
            "email": "Priya@Example.com",
            "name": "Priya Sharma",
            "password": "StrongPassword123!",
        }
        response = self.client.post("/api/auth/register/", payload, format="json")

        assert response.status_code == status.HTTP_201_CREATED
        assert "access" in response.data
        assert "refresh" in response.data
        assert response.data["user"]["email"] == "priya@example.com"
        assert response.data["user"]["name"] == "Priya Sharma"

        user = User.objects.get(email="priya@example.com")
        assert user.password != payload["password"]
        assert user.check_password(payload["password"]) is True

    def test_register_rejects_duplicate_email_case_insensitive(self):
        User.objects.create_user(
            username="priya@example.com",
            email="priya@example.com",
            password="StrongPassword123!",
        )
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "PRIYA@example.com",
                "name": "Priya",
                "password": "AnotherPassword123!",
            },
            format="json",
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_login_and_refresh_flow(self):
        self.client.post(
            "/api/auth/register/",
            {
                "email": "arjun@example.com",
                "name": "Arjun Nair",
                "password": "StrongPassword123!",
            },
            format="json",
        )

        login_resp = self.client.post(
            "/api/auth/login/",
            {"email": "arjun@example.com", "password": "StrongPassword123!"},
            format="json",
        )
        assert login_resp.status_code == status.HTTP_200_OK
        assert "access" in login_resp.data
        assert "refresh" in login_resp.data

        refresh_resp = self.client.post(
            "/api/auth/refresh/",
            {"refresh": login_resp.data["refresh"]},
            format="json",
        )
        assert refresh_resp.status_code == status.HTTP_200_OK
        assert "access" in refresh_resp.data

    def test_login_rejects_invalid_credentials(self):
        User.objects.create_user(
            username="arjun@example.com",
            email="arjun@example.com",
            password="StrongPassword123!",
        )
        response = self.client.post(
            "/api/auth/login/",
            {"email": "arjun@example.com", "password": "WrongPassword!"},
            format="json",
        )
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_me_requires_authentication(self):
        response = self.client.get("/api/auth/me/")
        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_me_get_patch_and_delete_cascades_user_data(self):
        reg = self.client.post(
            "/api/auth/register/",
            {
                "email": "meera@example.com",
                "name": "Meera Iyer",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        token = reg.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        user = User.objects.get(email="meera@example.com")
        Application.objects.create(user=user, company="Acme", role_title="Backend Dev")

        me_resp = self.client.get("/api/auth/me/")
        assert me_resp.status_code == status.HTTP_200_OK
        assert me_resp.data["email"] == "meera@example.com"

        patch_resp = self.client.patch(
            "/api/auth/me/",
            {"name": "Meera Krishnan"},
            format="json",
        )
        assert patch_resp.status_code == status.HTTP_200_OK
        assert patch_resp.data["name"] == "Meera Krishnan"

        del_resp = self.client.delete("/api/auth/me/")
        assert del_resp.status_code == status.HTTP_204_NO_CONTENT
        assert User.objects.filter(email="meera@example.com").count() == 0
        assert Application.objects.filter(company="Acme").count() == 0
