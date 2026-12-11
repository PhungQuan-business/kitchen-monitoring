import { expect, test } from "@playwright/test";

test("review opens with non-compliant Observation Events by default", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Event review" })).toBeVisible();
  await expect(page.getByRole("row", { name: /gloves.*non-compliant/i })).toBeVisible();
  await expect(page.getByRole("row", { name: /hair cover.*compliant/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Non-compliant", pressed: true })).toBeVisible();
});

test("reviewer can correct an Observation Event and keep the original Model label in its audit", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Open EV-1042/ }).click();

  await expect(page.getByRole("img", { name: /Full captured camera frame/ })).toBeVisible();
  await page.getByLabel("Corrected label").selectOption("Compliant");
  await expect(page.getByRole("button", { name: "Save correction" })).toBeEnabled();
  await page.getByRole("button", { name: "Save correction" }).click();

  await expect(page.getByRole("status", { name: "Save feedback" })).toContainText("Label updated");
  const details = page.getByRole("complementary", { name: "Event details" });
  await expect(details.getByRole("status", { name: "Current assessment" })).toHaveText("Compliant");
  await expect(details.getByLabel("Review status", { exact: true })).toHaveValue("Corrected");
  await expect(details.getByText("Original model label", { exact: true }).locator("xpath=.." )).toContainText("Non-compliant");
  await expect(details.getByText(/Corrected by Demo Reviewer/)).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "All events" }).click();
  await page.getByRole("button", { name: /Open EV-1042/ }).click();
  await expect(details.getByRole("status", { name: "Current assessment" })).toHaveText("Compliant");
  await expect(details.getByText(/Corrected by Demo Reviewer/)).toBeVisible();
});

test("reviewer can combine event filters and reset to the default violation queue", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "All events" }).click();
  await page.getByLabel("Requirement").selectOption("Gloves");
  await page.getByLabel("Kitchen Area").selectOption("6th floor kitchen");
  await page.getByLabel("Review status filter").selectOption("New");
  await page.getByText("More filters").click();
  await page.getByLabel("Job Role").selectOption("Cook");
  await page.getByLabel("Uniform Type").selectOption("Chef coat");
  await page.getByLabel("From date and time").fill("2026-12-11T06:00");
  await page.getByLabel("To date and time").fill("2026-12-11T06:42");
  await page.getByLabel("Search events").fill("EV-1042");

  await expect(page.getByRole("row", { name: /EV-1042/ })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("button", { name: "Non-compliant", pressed: true })).toBeVisible();
  await expect(page.getByRole("row", { name: /EV-1042/ })).toBeVisible();
  await expect(page.getByRole("row", { name: /EV-1039/ })).toHaveCount(0);
});

test("admins and reviewers can edit labels while read-only users cannot", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Read-only");
  await page.getByRole("button", { name: /Open EV-1042/ }).click();

  await expect(page.getByText("Read-only access · corrections are disabled.")).toBeVisible();
  await expect(page.getByLabel("Corrected label")).toHaveCount(0);
  await expect(page.getByLabel("Review status", { exact: true })).toBeDisabled();

  await page.getByLabel("Demo role").selectOption("Admin");
  await expect(page.getByLabel("Corrected label")).toBeVisible();
  await page.getByLabel("Demo role").selectOption("Reviewer");
  await expect(page.getByLabel("Corrected label")).toBeVisible();
});

test("reviewer can change an event's review status", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Open EV-1042/ }).click();
  const reviewStatus = page.getByLabel("Review status", { exact: true });
  await expect(reviewStatus.getByRole("option", { name: "Corrected" })).toHaveCount(0);
  await reviewStatus.selectOption("Reviewed");

  await expect(page.getByRole("status", { name: "Save feedback" })).toContainText("Review status changed to reviewed");
  await expect(reviewStatus).toHaveValue("Reviewed");
  await expect(reviewStatus.getByRole("option", { name: "Corrected" })).toHaveCount(0);
});

test("reviewer cannot save an unchanged label as a correction", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Open EV-1042/ }).click();

  await expect(page.getByLabel("Corrected label")).toHaveValue("Non-compliant");
  await expect(page.getByRole("button", { name: "Save correction" })).toBeDisabled();
  await expect(page.getByText(/Corrected by/)).toHaveCount(0);
});

test("event review stays within the viewport from phone through desktop widths", async ({ page }) => {
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const pageWidths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(pageWidths.content, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(pageWidths.viewport);
    await expect(page.getByRole("heading", { name: "Event review" })).toBeVisible();
  }
});
