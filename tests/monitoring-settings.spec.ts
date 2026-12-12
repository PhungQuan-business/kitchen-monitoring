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

  await expect(page.getByRole("checkbox", { name: "Protective clothing", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Hats", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Boots", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Gloves", exact: true })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Masks", exact: true })).toBeChecked();
  await page.getByRole("checkbox", { name: "Hats", exact: true }).uncheck();
  await page.getByRole("button", { name: "Save monitoring configuration" }).click();

  await page.reload();
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();
  await expect(page.getByRole("checkbox", { name: "Hats", exact: true })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Gloves", exact: true })).toBeChecked();
});

test("admin can retain event metadata longer than violation frames", async ({ page }) => {
  await page.addInitScript(() => {
    const now = Date.now();
    const createEvent = (id: string, ageInDays: number, frame?: string) => ({
      id,
      happenedAt: new Date(now - ageInDays * 24 * 60 * 60 * 1000).toISOString(),
      area: "Test kitchen",
      camera: "Test camera",
      requirement: "Gloves",
      jobRole: "Cook",
      uniformType: "Chef coat",
      originalLabel: "Non-compliant",
      currentLabel: "Non-compliant",
      reviewStatus: "New",
      confidence: 90,
      frame,
      modelName: "Test Model",
    });
    localStorage.setItem("kitchen-monitoring.observation-events.v1", JSON.stringify([
      createEvent("EV-RETAINED-METADATA", 5, "/frames/kitchen-cam-03.svg"),
      createEvent("EV-EXPIRED-METADATA", 15),
    ]));
  });

  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();
  await page.getByLabel("Event metadata retention (days)").fill("10");
  await page.getByLabel("Violation frame retention (days)").fill("2");
  await page.getByRole("button", { name: "Save retention settings" }).click();
  await expect(page.getByRole("status", { name: "Retention settings feedback" })).toContainText("saved");

  await page.getByRole("button", { name: "Event review" }).click();
  await expect(page.getByRole("button", { name: "Open EV-RETAINED-METADATA, Gloves, Non-compliant" })).toBeVisible();
  await expect(page.getByRole("button", { name: /EV-EXPIRED-METADATA/ })).toHaveCount(0);
  await expect(page.getByText("No frame saved", { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Open EV-RETAINED-METADATA, Gloves, Non-compliant" })).toBeVisible();
  await expect(page.getByRole("button", { name: /EV-EXPIRED-METADATA/ })).toHaveCount(0);
  await expect(page.getByText("No frame saved", { exact: true })).toBeVisible();
});

test("configured Job Roles and Uniform Types are available in Observation Event filters", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Monitoring setup" }).click();

  await page.getByLabel("Job Role 1").fill("Lead cook");
  await page.getByLabel("New Job Role").fill("Bakery staff");
  await page.getByRole("button", { name: "Add Job Role" }).click();
  await page.getByLabel("New Job Role").fill("bakery staff");
  await page.getByRole("button", { name: "Add Job Role" }).click();
  await expect(page.getByRole("status", { name: "Monitoring settings feedback" })).toContainText("already exists");
  await expect(page.getByLabel("New Job Role")).toHaveValue("bakery staff");
  await page.getByLabel("Uniform Type 1").fill("Chef jacket");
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
