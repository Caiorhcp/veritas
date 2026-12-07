from django.db import transaction

from apps.core.errors import Conflict
from apps.projects.models import Project


class ProjectNameTaken(Conflict):
    code = "project_name_taken"


@transaction.atomic
def create_project(*, owner, name: str) -> Project:
    name = name.strip()
    if Project.objects.filter(owner=owner, name__iexact=name).exists():
        raise ProjectNameTaken(f"You already have a project named {name!r}.")
    return Project.objects.create(owner=owner, name=name)


def toggle_archive(*, project: Project) -> Project:
    project.status = Project.Status.ACTIVE if project.is_archived else Project.Status.ARCHIVED
    project.save(update_fields=["status", "updated_at"])
    return project


def delete_project(*, project: Project) -> None:
    project.delete()
