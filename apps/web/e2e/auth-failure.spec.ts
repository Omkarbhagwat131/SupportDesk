import { test, expect } from "@playwright/test";

test("rejects invalid login credentials", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("missing.e2e@example.test");
  await page.locator("#login-password").fill("NotAValidPassword1!");
  await page.getByRole("button", { name: "Sign in to SupportDesk" }).click();

  await expect(page.getByRole("alert")).toContainText("Email or password is incorrect.");
});
