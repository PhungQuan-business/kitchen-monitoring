import { expect, test } from "@playwright/test";

test("admins can alert a chosen reviewer about selected Violation Events", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();

  await page.getByLabel("Gloves violation alerts").check();
  await page.getByLabel("Demo Reviewer alert recipient").check();
  await page.getByRole("button", { name: "Save violation alerts" }).click();
  await expect(page.getByRole("status", { name: "Violation alerts feedback" })).toContainText("saved");

  await page.getByRole("button", { name: "Event review" }).click();
  await page.getByLabel("Demo role").selectOption("Reviewer");
  await expect(page.getByRole("button", { name: "Notifications, 1 unread" })).toBeVisible();
  await page.getByRole("button", { name: "Notifications, 1 unread" }).click();
  await expect(page.getByRole("region", { name: "Notifications" })).toContainText("Gloves");
  await expect(page.getByRole("region", { name: "Notifications" })).toContainText("6th floor kitchen");

  await page.getByRole("button", { name: "Review EV-1042" }).click();
  await expect(page.getByRole("heading", { name: "EV-1042" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Notifications, 0 unread" })).toBeVisible();

  await page.getByLabel("Demo reviewer account").selectOption("kitchen-supervisor");
  await expect(page.getByRole("button", { name: "Notifications, 0 unread" })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  const pageWidths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(pageWidths.content).toBeLessThanOrEqual(pageWidths.viewport);
});
