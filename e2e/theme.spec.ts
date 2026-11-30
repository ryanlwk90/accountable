import path from "node:path";

import { expect, test } from "./fixtures";
import { ROOT, resetToSampleData } from "./helpers";

const SHOTS = path.join(ROOT, "docs", "changes", "dark-mode");

test.beforeAll(resetToSampleData);

test("defaults to light mode, toggles to dark across dashboard and pipeline, and captures screenshots", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("summary")).toBeVisible();

  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(240, 244, 245)");
  await expect(page.locator("header")).toHaveCSS("background-color", "rgb(255, 255, 255)");

  const revenueArea = page.locator(".recharts-area-area").first();
  await expect(revenueArea).toHaveCSS("fill", "rgb(6, 214, 160)");
  await expect(page.getByTestId("band-new")).toHaveCSS("color", "rgb(7, 59, 76)");
  await expect(page.locator('[aria-label="Deals won"] .recharts-rectangle').first()).toHaveCSS(
    "fill",
    "rgb(7, 59, 76)",
  );
  await expect(page.locator('[aria-label="Sales funnel"] path').last()).toHaveCSS("fill", "rgb(7, 59, 76)");

  // Wait until the Recharts line draw-in finishes (stroke-dasharray is removed) before taking screenshots.
  await expect(page.locator(".recharts-line-curve").first()).not.toHaveAttribute("stroke-dasharray", /.+/);
  await page.screenshot({ path: path.join(SHOTS, "dashboard-light.png") });

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(4, 35, 46)");
  await expect(page.locator("header")).toHaveCSS("background-color", "rgb(9, 51, 66)");
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toHaveAttribute("aria-pressed", "true");

  await expect(revenueArea).toHaveCSS("fill", "rgb(4, 92, 70)");
  await expect(page.getByTestId("band-new")).toHaveCSS("color", "rgb(7, 59, 76)");
  await expect(page.locator('[aria-label="Deals won"] .recharts-rectangle').first()).toHaveCSS(
    "fill",
    "rgb(205, 216, 219)",
  );
  await expect(page.locator('[aria-label="Sales funnel"] path').last()).toHaveCSS("fill", "rgb(205, 216, 219)");
  await page.screenshot({ path: path.join(SHOTS, "dashboard-dark.png") });

  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Pipeline" }).click();
  await expect(page.locator("[data-deal]").first()).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("column-won").locator("> div").first()).toHaveCSS(
    "background-color",
    "rgb(205, 216, 219)",
  );
  await page.screenshot({ path: path.join(SHOTS, "pipeline-dark.png") });

  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(240, 244, 245)");
  await expect(page.getByTestId("column-won").locator("> div").first()).toHaveCSS("background-color", "rgb(7, 59, 76)");
  await page.screenshot({ path: path.join(SHOTS, "pipeline-light.png") });
});

test("dialogs, toasts, and other sections follow dark mode and persist across reload", async ({ page }) => {
  await page.goto("/organizations");
  await expect(page.locator("tbody tr").first()).toBeVisible();

  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Add organization" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("background-color", "rgb(9, 51, 66)");

  await dialog.getByLabel("Name").fill("Nightfall Labs");
  await dialog.getByRole("button", { name: "Save organization" }).click();

  const toaster = page.locator("[data-sonner-toaster]");
  await expect(toaster).toHaveAttribute("data-sonner-theme", "dark");
  const toast = page.locator("[data-sonner-toast]").filter({ hasText: "Organization saved." });
  await expect(toast).toBeVisible();
  await expect(toast).toHaveCSS("background-color", "rgb(9, 51, 66)");

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(4, 35, 46)");

  await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: "Deals" }).click();
  await expect(page.locator("tbody tr").first()).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("button", { name: "Switch to light mode" }).click();
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(240, 244, 245)");
});

test("ignores device prefers-color-scheme dark when localStorage is empty", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(240, 244, 245)");
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toHaveAttribute("aria-pressed", "false");
});
