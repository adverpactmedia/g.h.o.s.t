import { expect, test } from "@playwright/test";

test("G.H.O.S.T. is public and exposes an installable PWA shell", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");

  const manifestResponse = await page.request.get("/manifest.webmanifest");
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ src: "/ghost-icon.svg" }),
  ]));

  const workerResponse = await page.request.get("/sw.js");
  expect(workerResponse.status()).toBe(200);
});
 
test("public analysis endpoint is not blocked by a shared-password gate", async ({ page }) => {
  await page.goto("/");
  const response = await page.request.post("/api/analyze", {
    data: { transcript: "CI request without a configured Gemini API key." },
  });
  // CI deliberately has no Gemini API key. The expected 503 is configuration
  // feedback; 401 would mean the old shared-password gate is still active.
  expect(response.status()).toBe(503);
  const body = await response.json();
  expect(body.error).not.toMatch(/access required|sign in/i);
});
