from django.urls import path

from apps.projects import views

app_name = "projects"
urlpatterns = [
    path("", views.project_list, name="list"),
    path("<int:pk>/archive/", views.project_archive, name="archive"),
    path("<int:pk>/delete/", views.project_delete, name="delete"),
]
