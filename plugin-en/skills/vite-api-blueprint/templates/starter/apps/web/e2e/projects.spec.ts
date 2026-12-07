import { expect, test } from "@playwright/test";

test("sign up, add a project, sign out", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByLabel("Email").fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/projects$/);

  await page.getByLabel("Name").fill("Website redesign");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.getByText("Website redesign")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("signed-out visitors are sent to sign-in", async ({ page }) => {
  await page.goto("/projects");
  await expect(page).toHaveURL(/\/sign-in$/);
});
