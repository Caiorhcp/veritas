from django import forms
from django.contrib.auth import password_validation

from apps.accounts.models import User


class SignupForm(forms.Form):
    email = forms.EmailField()
    password = forms.CharField(widget=forms.PasswordInput, strip=False)

    def clean_email(self) -> str:
        return self.cleaned_data["email"].lower()

    def clean(self):
        data = super().clean()
        if "email" in data and "password" in data:
            password_validation.validate_password(data["password"], User(email=data["email"]))
        return data
