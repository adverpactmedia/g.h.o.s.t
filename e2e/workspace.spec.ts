import { test, expect } from "@playwright/test";
import { signIn } from "./auth";
test("workspace presents the capture path and transcript fallback", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /nothing gets lost here/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /meeting tab/i })).toBeVisible();
  await page.getByRole("button", { name: /import a transcript instead/i }).click();
  await expect(page.getByLabel("Review or edit your transcript")).toBeVisible();
});
