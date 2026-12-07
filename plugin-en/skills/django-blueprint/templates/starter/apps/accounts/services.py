from django.db import transaction

from apps.accounts.models import User
from apps.accounts.tasks import send_welcome_email
from apps.core.errors import Conflict


class EmailTaken(Conflict):
    code = "email_taken"


@transaction.atomic
def register_user(*, email: str, password: str) -> User:
    if User.objects.filter(email__iexact=email).exists():
        raise EmailTaken("An account with this email already exists.")
    user = User.objects.create_user(email=email, password=password)
    transaction.on_commit(lambda: send_welcome_email.enqueue(user_id=user.pk))
    return user
