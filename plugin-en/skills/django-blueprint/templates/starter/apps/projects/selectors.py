from django.db.models import QuerySet

from apps.projects.models import Project


def projects_for(user) -> QuerySet[Project]:
    """Every read goes through here, so no query can forget the owner."""
    return Project.objects.filter(owner=user)
