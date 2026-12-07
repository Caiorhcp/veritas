import pytest
from django.urls import reverse

from apps.projects import services
from apps.projects.models import Project
from apps.projects.services import ProjectNameTaken
from tests.factories import ProjectFactory

pytestmark = pytest.mark.django_db
LIST = "/projects/"
HTMX = {"HX-Request": "true"}


def test_create_trims_the_name(user):
    assert services.create_project(owner=user, name="  Alpha ").name == "Alpha"


def test_names_are_unique_per_owner_ignoring_case(user):
    services.create_project(owner=user, name="Alpha")
    with pytest.raises(ProjectNameTaken):
        services.create_project(owner=user, name="alpha")
    ProjectFactory(name="Alpha")  # outro dono pode repetir o nome


def test_list_requires_login(client):
    response = client.get(LIST)
    assert response.status_code == 302
    assert response.url.startswith(reverse("accounts:login"))


def test_plain_post_redirects(auth_client, user):
    assert auth_client.post(LIST, {"name": "Alpha"}).status_code == 302
    assert Project.objects.filter(owner=user).count() == 1


def test_htmx_post_returns_only_the_section(auth_client):
    response = auth_client.post(LIST, {"name": "Alpha"}, headers=HTMX)
    assert response.status_code == 200
    assert "<html" not in response.text
    assert 'id="project-section"' in response.text
    assert "Alpha" in response.text


def test_htmx_duplicate_shows_an_accessible_field_error(auth_client, user):
    ProjectFactory(owner=user, name="Alpha")
    response = auth_client.post(LIST, {"name": "alpha"}, headers=HTMX)
    assert "already have a project" in response.text
    assert 'aria-invalid="true"' in response.text
    assert 'id="id_name_error"' in response.text


def test_row_forms_get_a_csrf_token_through_only(auth_client, user):
    ProjectFactory(owner=user)
    page = auth_client.get(LIST).text
    assert page.count('name="csrfmiddlewaretoken"') == 4  # sair, criar, arquivar, excluir


def test_cannot_touch_another_users_project(auth_client):
    other = ProjectFactory()
    for name in ("projects:archive", "projects:delete"):
        assert auth_client.post(reverse(name, args=[other.pk])).status_code == 404
    assert Project.objects.filter(pk=other.pk, status=Project.Status.ACTIVE).exists()


def test_htmx_archive_returns_the_row_and_delete_returns_nothing(auth_client, user):
    project = ProjectFactory(owner=user)
    archived = auth_client.post(reverse("projects:archive", args=[project.pk]), headers=HTMX)
    assert "Restore" in archived.text
    deleted = auth_client.post(reverse("projects:delete", args=[project.pk]), headers=HTMX)
    assert deleted.status_code == 200
    assert deleted.content == b""
    assert not Project.objects.filter(pk=project.pk).exists()


def test_csp_nonce_matches_the_inline_script(auth_client):
    response = auth_client.get(LIST)
    policy = response.headers["Content-Security-Policy"]
    nonce = policy.split("'nonce-")[1].split("'")[0]
    assert f'nonce="{nonce}"' in response.text


def test_health(client):
    assert client.get("/health/").json() == {"status": "ok"}
