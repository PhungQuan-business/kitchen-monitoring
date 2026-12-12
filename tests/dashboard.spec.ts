import { expect, test } from "@playwright/test";

test("dashboard metrics follow saved labels and support all requested filters", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Corrected label").selectOption("Compliant");
  await page.getByRole("button", { name: "Save correction" }).click();
  await expect(page.getByRole("status", { name: "Save feedback" })).toContainText("updated");

  await page.getByRole("button", { name: "Dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  const summary = page.getByRole("region", { name: "Dashboard statistics" });
  await expect(summary).toContainText("5");
  await expect(summary.getByText("Compliant", { exact: true })).toBeVisible();
  await expect(summary.getByText("Non-compliant", { exact: true })).toBeVisible();
  await expect(summary.getByText("Uncertain", { exact: true })).toBeVisible();
  await expect(summary).toContainText("50%");

  await page.getByLabel("Time range").selectOption("7 days");
  await page.getByLabel("Kitchen Area").selectOption({ label: "6th floor kitchen" });
  await expect(summary).toContainText("33%");
  await expect(page.getByRole("row", { name: /Dec 11.*1.*2.*0.*33%/ })).toBeVisible();

  await page.getByLabel("Requirement").selectOption("Gloves");
  await page.getByLabel("Job Role").selectOption("Cook");
  await page.getByLabel("Uniform Type").selectOption("Chef coat");
  await expect(summary).toContainText("100%");
  await expect(summary).toContainText("1");
  await expect(page.getByRole("row", { name: /Dec 11.*1.*0.*0.*100%/ })).toBeVisible();
});
