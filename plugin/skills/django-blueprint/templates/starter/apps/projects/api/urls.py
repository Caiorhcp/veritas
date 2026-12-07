from django.urls import path

from apps.projects.api import views

urlpatterns = [
    path("", views.ProjectListCreate.as_view(), name="api-projects"),
    path("<int:pk>/", views.ProjectDetail.as_view(), name="api-project"),
]
