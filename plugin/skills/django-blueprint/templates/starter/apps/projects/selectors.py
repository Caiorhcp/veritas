from django.db.models import QuerySet

from apps.projects.models import Project


def projects_for(user) -> QuerySet[Project]:
    """Toda leitura passa por aqui, então nenhuma consulta esquece o dono."""
    return Project.objects.filter(owner=user)
