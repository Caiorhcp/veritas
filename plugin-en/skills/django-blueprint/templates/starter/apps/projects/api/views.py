from rest_framework import generics, status
from rest_framework.response import Response

from apps.projects import selectors, services
from apps.projects.api.serializers import ProjectIn, ProjectOut


class ProjectListCreate(generics.ListCreateAPIView):
    serializer_class = ProjectOut

    def get_queryset(self):
        return selectors.projects_for(self.request.user)

    def create(self, request, *args, **kwargs):
        payload = ProjectIn(data=request.data)
        payload.is_valid(raise_exception=True)
        project = services.create_project(owner=request.user, **payload.validated_data)
        return Response(ProjectOut(project).data, status=status.HTTP_201_CREATED)


class ProjectDetail(generics.RetrieveDestroyAPIView):
    serializer_class = ProjectOut

    def get_queryset(self):
        return selectors.projects_for(self.request.user)

    def perform_destroy(self, instance):
        services.delete_project(project=instance)
