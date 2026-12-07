from django.contrib.auth.decorators import login_required
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_http_methods, require_POST

from apps.core.errors import DomainError
from apps.projects import selectors, services
from apps.projects.forms import ProjectForm

PAGE = "projects/list.html"


@login_required
@require_http_methods(["GET", "POST"])
def project_list(request):
    form = ProjectForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        try:
            services.create_project(owner=request.user, name=form.cleaned_data["name"])
        except DomainError as exc:
            form.add_error("name", str(exc))
        else:
            if not request.htmx:
                return redirect("projects:list")
            form = ProjectForm()
    # atalho: só as 200 primeiras linhas; use um Paginator quando um dono puder passar disso.
    context = {"form": form, "projects": selectors.projects_for(request.user)[:200]}
    return render(request, f"{PAGE}#project-section" if request.htmx else PAGE, context)


@login_required
@require_POST
def project_archive(request, pk: int):
    project = get_object_or_404(selectors.projects_for(request.user), pk=pk)
    services.toggle_archive(project=project)
    if request.htmx:
        return render(request, "components/organisms/_project_row.html", {"project": project})
    return redirect("projects:list")


@login_required
@require_POST
def project_delete(request, pk: int):
    project = get_object_or_404(selectors.projects_for(request.user), pk=pk)
    services.delete_project(project=project)
    return HttpResponse("") if request.htmx else redirect("projects:list")
