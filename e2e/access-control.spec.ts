import { expect, test } from "@playwright/test";

test("G.H.O.S.T. opens publicly and exposes installable PWA assets", async ({ page }) => {
  await page.goto("/");
  await expect(page).not.toHaveURL(/\/login/);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
  const manifest = await page.request.get("/manifest.webmanifest");
  expect(manifest.ok()).toBeTruthy();
  const data = await manifest.json();
  expect(data.display).toBe("standalone");
  expect(data.icons).toEqual(expect.arrayContaining([expect.objectContaining({src:"/ghost-icon.svg"})]));
  expect((await page.request.get("/sw.js")).ok()).toBeTruthy();
});

test("public API is not blocked by a shared-password gate", async ({ page }) => {
  await page.goto("/");
  const response = await page.request.post("/api/analyze", {
    data: { transcript: "CI request without configured Gemini credentials." },
  });
  // No provider credentials in CI: 503 is expected. 401 means the old gate remains.
  expect(response.status()).toBe(503);
  const body = await response.json();
  expect(body.error).not.toMatch(/access required|sign in/i);
});
