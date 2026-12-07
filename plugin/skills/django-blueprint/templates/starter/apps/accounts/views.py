from django.conf import settings
from django.contrib.auth import login
from django.contrib.auth.views import LoginView
from django.core.cache import cache
from django.http import HttpResponse
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods

from apps.accounts import services
from apps.accounts.forms import SignupForm
from apps.core.errors import DomainError

WINDOW = 15 * 60


class ThrottledLoginView(LoginView):
    template_name = "accounts/login.html"
    redirect_authenticated_user = True

    def post(self, request, *args, **kwargs):
        # REMOTE_ADDR só é o cliente se o proxy o reescrever; veja settings-and-security.md.
        key = f"login-fail:{request.META.get('REMOTE_ADDR', '')}"
        if cache.get(key, 0) >= settings.LOGIN_RATE_LIMIT:
            return HttpResponse("Too many attempts. Try again later.", status=429)
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:  # form renderizado de novo: a tentativa falhou
            cache.add(key, 0, WINDOW)
            cache.incr(key)
        return response


@require_http_methods(["GET", "POST"])
def signup(request):
    form = SignupForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        try:
            user = services.register_user(**form.cleaned_data)
        except DomainError as exc:
            form.add_error("email", str(exc))
        else:
            login(request, user)
            return redirect(settings.LOGIN_REDIRECT_URL)
    return render(request, "accounts/signup.html", {"form": form})
