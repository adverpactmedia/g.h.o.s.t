import { expect, test } from "@playwright/test";

test("unauthenticated browser and API requests are denied", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login/);

  const response = await page.request.post("/api/analyze", {
    data: { transcript: "This request must be rejected before analysis." },
  });
  expect(response.status()).toBe(401);
});
