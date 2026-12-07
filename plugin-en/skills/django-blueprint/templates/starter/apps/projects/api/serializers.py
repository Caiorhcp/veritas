from rest_framework import serializers

from apps.projects.models import Project


class ProjectIn(serializers.Serializer):
    name = serializers.CharField(max_length=120)


class ProjectOut(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ("id", "name", "status", "created_at")
        read_only_fields = fields
