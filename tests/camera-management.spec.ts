import { expect, test } from "@playwright/test";

test("users can view camera connection status, last-frame time, and a preview", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cameras & Areas" }).click();

  await expect(page.getByRole("heading", { name: "Kitchen Areas & Cameras" })).toBeVisible();
  await expect(page.getByText("Online", { exact: true })).toBeVisible();
  await expect(page.getByText("Offline", { exact: true })).toBeVisible();
  await expect(page.getByText("Last frame", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("No frames received yet")).toHaveCount(0);

  await page.getByRole("button", { name: "Preview Prep line · CAM-03" }).click();
  const preview = page.getByRole("region", { name: "Camera connection preview" });
  await expect(preview.getByRole("img", { name: "Sample camera frame, not live video" })).toBeVisible();
  await expect(preview).toContainText("Sample frame");
  await page.getByRole("button", { name: "Preview Hot line · CAM-01" }).click();
  await expect(preview).toContainText("No live frames are available");
  await expect(preview).toContainText("Last frame ·");
});

test("admin can create a Kitchen Area and assign a Camera without exposing its address", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Cameras & Areas" }).click();

  await page.getByLabel("Kitchen Area name").fill("Basement prep kitchen");
  await page.getByRole("button", { name: "Add Kitchen Area" }).click();
  await expect(page.getByRole("status", { name: "Camera management feedback" })).toContainText("Kitchen Area added");
  await page.getByLabel("Kitchen Area for Prep line · CAM-03").selectOption({ label: "Basement prep kitchen" });
  await expect(page.getByRole("status", { name: "Camera management feedback" })).toContainText("assigned to Basement prep kitchen");

  await page.getByLabel("Camera name").fill("Dish station · CAM-08");
  await page.getByLabel("Stream address").fill("rtsp://10.0.0.8/live/dish-station");
  await page.getByLabel("Camera Kitchen Area").selectOption({ label: "Basement prep kitchen" });
  await page.getByRole("button", { name: "Add Camera" }).click();

  const camera = page.getByRole("article", { name: /Dish station · CAM-08/ });
  await expect(camera).toContainText("Basement prep kitchen");
  await expect(camera).toContainText("Offline");
  await expect(camera).toContainText("No frames received yet");
  await expect(page.getByText("10.0.0.8", { exact: false })).toHaveCount(0);
  await expect(page.getByText("/live/dish-station", { exact: false })).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Cameras & Areas" }).click();
  await expect(page.getByRole("article", { name: /Camera Dish station · CAM-08/ })).toContainText("Basement prep kitchen");
  await expect(page.getByRole("article", { name: /Camera Prep line · CAM-03/ })).toContainText("Basement prep kitchen");
});

test("camera addresses containing credentials or query tokens are rejected and not saved", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Demo role").selectOption("Admin");
  await page.getByRole("button", { name: "Cameras & Areas" }).click();
  for (const address of ["rtsp://demo:topsecret@camera.local/live", "https://camera.local/live?access_token=topsecret"]) {
    await page.getByLabel("Camera name").fill("Private camera");
    await page.getByLabel("Stream address").fill(address);
    await page.getByRole("button", { name: "Add Camera" }).click();

    await expect(page.getByRole("status", { name: "Camera management feedback" })).toContainText("Remove credentials");
    await expect(page.getByLabel("Stream address")).toHaveValue("");
    await expect(page.getByText("topsecret", { exact: false })).toHaveCount(0);
  }
  const savedCameras = await page.evaluate(() => localStorage.getItem("kitchen-monitoring.cameras.v1"));
  expect(savedCameras ?? "").not.toContain("topsecret");

  await page.evaluate(() => localStorage.setItem("kitchen-monitoring.cameras.v1", JSON.stringify([{
    id: "unsafe-camera", name: "Unsafe camera", streamAddress: "rtsp://demo:topsecret@camera.local/live",
    areaId: "area-sixth-floor", connectionStatus: "Offline",
  }])));
  await page.reload();
  await page.getByRole("button", { name: "Cameras & Areas" }).click();
  const sanitizedCameras = await page.evaluate(() => localStorage.getItem("kitchen-monitoring.cameras.v1"));
  expect(sanitizedCameras ?? "").not.toContain("topsecret");
  await expect(page.getByText("No Cameras have been added to this workspace.")).toBeVisible();
});

test("non-admin users can see cameras but cannot add Kitchen Areas or Cameras", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cameras & Areas" }).click();

  await expect(page.getByRole("heading", { name: "Prep line · CAM-03" })).toBeVisible();
  await expect(page.getByLabel("Kitchen Area name")).toHaveCount(0);
  await expect(page.getByLabel("Camera name")).toHaveCount(0);
});

test("camera management fits phone, tablet, and desktop widths", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Mobile primary navigation" }).getByRole("button", { name: "Cameras & Areas" }).click();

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
    await expect(page.getByRole("heading", { name: "Kitchen Areas & Cameras" })).toBeVisible();
  }
});
