import { test, expect } from "@playwright/test";

test("registered customer creates and reads back a ticket", async ({ page }) => {
  const suffix = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const email = `e2e-ticket-${suffix}@example.test`;
  const password = "E2ETicketPassword123!";
  const subject = `E2E ticket ${suffix}`;

  await page.goto("/register");
  await page.getByLabel("Full name").fill("E2E Ticket Customer");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel("Email address").fill(email);
  await page.locator("#login-password").fill(password);
  await page.getByRole("button", { name: "Sign in to SupportDesk" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/tickets/new");
  await page.getByLabel("Subject").fill(subject);
  await page.getByLabel("Description").fill("Created by the Playwright runtime validation suite.");
  await page.getByRole("button", { name: "Create ticket" }).click();

  await expect(page).toHaveURL(/\/tickets\/[^/]+$/);
  await expect(page.getByRole("heading", { name: subject })).toBeVisible();
  await expect(page.getByText("Ticket created successfully.", { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: subject })).toBeVisible();
});
