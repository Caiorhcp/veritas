from django.conf import settings
from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView

from apps.core.views import health

admin.site.site_header = "Acme admin"

urlpatterns = [
    path("", RedirectView.as_view(pattern_name="projects:list", permanent=False)),
    path("health/", health, name="health"),
    path("accounts/", include("apps.accounts.urls")),
    path("projects/", include("apps.projects.urls")),
    path("api/projects/", include("apps.projects.api.urls")),
    path(settings.ADMIN_URL, admin.site.urls),
]
