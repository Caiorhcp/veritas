from django.core.mail import send_mail
from django.tasks import task


@task
def send_welcome_email(user_id: int) -> None:
    from apps.accounts.models import User

    user = User.objects.get(pk=user_id)
    send_mail("Welcome", "Your account is ready.", None, [user.email])
