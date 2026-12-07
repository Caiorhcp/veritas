import os

import pytest

pytest.importorskip("playwright")
from playwright.sync_api import Page, expect

# Playwright's sync API runs an event loop; Django refuses ORM calls inside one without this.
os.environ.setdefault("DJANGO_ALLOW_ASYNC_UNSAFE", "true")
pytestmark = [pytest.mark.e2e, pytest.mark.django_db(transaction=True)]


def test_sign_up_and_add_a_project(live_server, page: Page):
    page.goto(f"{live_server.url}/accounts/signup/")
    page.get_by_label("Email").fill("e2e@example.com")
    page.get_by_label("Password").fill("correct-horse-battery-9")
    page.get_by_role("button", name="Create account").click()
    page.get_by_label("Name").fill("Launch")
    page.get_by_role("button", name="Add project").click()
    expect(page.get_by_role("listitem").filter(has_text="Launch")).to_be_visible()
