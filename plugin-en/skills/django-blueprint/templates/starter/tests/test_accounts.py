import pytest
from django.core import mail
from django.urls import reverse

from apps.accounts.models import User
from tests.factories import PASSWORD, UserFactory

pytestmark = pytest.mark.django_db


def test_email_is_the_login_and_is_normalized():
    user = User.objects.create_user(email="Ana@Example.COM", password=PASSWORD)
    assert user.email == "ana@example.com"
    assert user.check_password(PASSWORD)


def test_signup_logs_in_and_sends_welcome_email_after_commit(
    client, django_capture_on_commit_callbacks
):
    with django_capture_on_commit_callbacks(execute=True):
        response = client.post(
            reverse("accounts:signup"), {"email": "New@Example.com", "password": PASSWORD}
        )
    assert response.status_code == 302
    assert client.get(reverse("projects:list")).status_code == 200
    assert [m.to for m in mail.outbox] == [["new@example.com"]]


def test_signup_rejects_duplicate_email(client):
    UserFactory(email="taken@example.com")
    response = client.post(
        reverse("accounts:signup"), {"email": "TAKEN@example.com", "password": PASSWORD}
    )
    assert response.status_code == 200
    assert "already exists" in response.text


def test_signup_runs_password_validators(client):
    response = client.post(
        reverse("accounts:signup"), {"email": "a@example.com", "password": "123"}
    )
    assert response.status_code == 200
    assert not User.objects.exists()


def test_login_is_throttled_after_repeated_failures(client, settings):
    settings.LOGIN_RATE_LIMIT = 3
    url = reverse("accounts:login")
    bad = {"username": "nobody@example.com", "password": "wrong"}
    for _ in range(3):
        assert client.post(url, bad).status_code == 200
    assert client.post(url, bad).status_code == 429


def test_login_with_email(client, user):
    response = client.post(
        reverse("accounts:login"), {"username": user.email, "password": PASSWORD}
    )
    assert response.status_code == 302


def test_admin_requires_staff(client, user):
    client.force_login(user)
    assert client.get(reverse("admin:index")).status_code == 302
