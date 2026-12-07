import pytest
from rest_framework.test import APIClient

from tests.factories import ProjectFactory

pytestmark = pytest.mark.django_db
URL = "/api/projects/"


@pytest.fixture
def api(user):
    client = APIClient()
    client.force_login(user)
    return client


def test_requires_authentication():
    assert APIClient().get(URL).status_code == 403


def test_lists_only_own_projects(api, user):
    ProjectFactory(owner=user, name="Mine")
    ProjectFactory(name="Theirs")
    body = api.get(URL).json()
    assert [p["name"] for p in body["results"]] == ["Mine"]


def test_create_then_conflict_uses_the_error_shape(api):
    created = api.post(URL, {"name": " Alpha "}, format="json")
    assert created.status_code == 201
    assert created.json()["name"] == "Alpha"
    conflict = api.post(URL, {"name": "alpha"}, format="json")
    assert conflict.status_code == 409
    assert conflict.json()["error"]["code"] == "project_name_taken"


def test_invalid_payload_is_400(api):
    assert api.post(URL, {"name": ""}, format="json").status_code == 400


def test_other_users_project_is_404(api):
    other = ProjectFactory()
    assert api.get(f"{URL}{other.pk}/").status_code == 404
    assert api.delete(f"{URL}{other.pk}/").status_code == 404


def test_session_auth_enforces_csrf(user):
    client = APIClient(enforce_csrf_checks=True)
    client.force_login(user)
    assert client.post(URL, {"name": "x"}, format="json").status_code == 403
