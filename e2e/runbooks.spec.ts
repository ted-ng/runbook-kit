import { expect, test } from "@playwright/test";

test("support engineer finds a runbook and creates an incident template", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Webhook deliveries are delayed" })).toBeVisible();
  await page.getByLabel("Search runbooks").fill("authentication");
  await page.getByRole("button", { name: /Partner API authentication failures/ }).click();
  await expect(page.getByRole("heading", { name: "Partner API authentication failures" })).toBeVisible();
  await page.locator("header").getByRole("button", { name: "Use in incident" }).click();
  await expect(page.getByRole("dialog")).toContainText("Incident: Partner API authentication failures");
  await expect(page.getByRole("dialog")).toContainText("Identity Engineering");
});
