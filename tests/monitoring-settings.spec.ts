import { expect, test } from "@playwright/test";

test("only admins can open Monitoring Setup and view Models", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("button", { name: "Monitoring setup" })).toHaveCount(0);
  await expect(page.getByLabel("Active Model")).toHaveCount(0);

  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();
  await expect(page.getByRole("heading", { name: "Monitoring Setup" })).toBeVisible();
  await expect(page.getByLabel("Active Model")).toBeVisible();

  await page.getByLabel("Demo role").selectOption("Read-only");
  await expect(page.getByLabel("Active Model")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Event review" })).toBeVisible();
});

test("admin can change the one active Model and the choice persists", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();

  const activeModel = page.getByLabel("Active Model");
  await expect(activeModel).toHaveValue("kitchen-ppe-v2-4");
  await activeModel.selectOption("kitchen-ppe-v2-3");
  await page.getByRole("button", { name: "Save monitoring configuration" }).click();
  await expect(page.getByRole("status", { name: "Monitoring settings feedback" })).toContainText("saved");

  await page.reload();
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();
  await expect(page.getByLabel("Active Model")).toHaveValue("kitchen-ppe-v2-3");
});

test("admin can configure PPE checks and save the changes", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();

  await expect(page.getByLabel("Protective clothing")).toBeChecked();
  await expect(page.getByLabel("Hats")).toBeChecked();
  await expect(page.getByLabel("Boots")).toBeChecked();
  await expect(page.getByLabel("Gloves")).toBeChecked();
  await expect(page.getByLabel("Masks")).toBeChecked();
  await page.getByLabel("Hats").uncheck();
  await page.getByRole("button", { name: "Save monitoring configuration" }).click();

  await page.reload();
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();
  await expect(page.getByLabel("Hats")).not.toBeChecked();
  await expect(page.getByLabel("Gloves")).toBeChecked();
});

test("configured Job Roles and Uniform Types are available in Observation Event filters", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();

  await page.getByLabel("Job Role: Cook").fill("Lead cook");
  await page.getByLabel("New Job Role").fill("Bakery staff");
  await page.getByRole("button", { name: "Add Job Role" }).click();
  await page.getByLabel("New Job Role").fill("bakery staff");
  await page.getByRole("button", { name: "Add Job Role" }).click();
  await expect(page.getByRole("status", { name: "Monitoring settings feedback" })).toContainText("already exists");
  await expect(page.getByLabel("New Job Role")).toHaveValue("bakery staff");
  await page.getByLabel("Uniform Type: Chef coat").fill("Chef jacket");
  await page.getByLabel("New Uniform Type").fill("Bakery coat");
  await page.getByRole("button", { name: "Add Uniform Type" }).click();
  await page.getByRole("button", { name: "Save monitoring configuration" }).click();

  await page.getByRole("button", { name: "Event review" }).click();
  await expect(page.getByLabel("Job Role").getByRole("option", { name: "Bakery staff" })).toBeAttached();
  await expect(page.getByLabel("Job Role").getByRole("option", { name: "Lead cook" })).toBeAttached();
  await expect(page.getByLabel("Uniform Type").getByRole("option", { name: "Bakery coat" })).toBeAttached();
  await expect(page.getByLabel("Uniform Type").getByRole("option", { name: "Chef jacket" })).toBeAttached();
});

test("Monitoring Setup fits phone, landscape, tablet, and desktop widths", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("navigation", { name: "Mobile primary navigation" }).getByRole("button", { name: "Monitoring setup" }).click();

  for (const viewport of [
    { width: 375, height: 812 },
    { width: 667, height: 375 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    const pageWidths = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(pageWidths.content, `horizontal overflow at ${viewport.width}×${viewport.height}`).toBeLessThanOrEqual(pageWidths.viewport);
    await expect(page.getByRole("heading", { name: "Monitoring Setup" })).toBeVisible();
  }
});
