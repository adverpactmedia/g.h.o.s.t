import { expect, test } from "@playwright/test";

test("G.H.O.S.T. opens publicly and exposes installable PWA assets", async ({ page }) => {
  await page.goto("/");
  await expect(page).not.toHaveURL(/\/login/);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");

  const manifestResponse = await page.request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  const data = await manifestResponse.json();
  expect(data.display).toBe("standalone");
  expect(data.name).toBe("G.H.O.S.T. Meeting Intelligence");
  expect(data.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ src: "/ghost-icon-192.png", sizes: "192x192", type: "image/png" }),
    expect.objectContaining({ src: "/ghost-icon-512.png", sizes: "512x512", type: "image/png" }),
    expect.objectContaining({ src: "/ghost-icon-512.png", purpose: "maskable" }),
    expect.objectContaining({ src: "/ghost-icon.svg" }),
  ]));

  for (const [path, size] of [["/ghost-icon-180.png", "180"], ["/ghost-icon-192.png", "192"], ["/ghost-icon-512.png", "512"]]) {
    const iconResponse = await page.request.get(path);
    expect(iconResponse.ok(), path).toBeTruthy();
    expect(iconResponse.headers()["content-type"]).toContain("image/png");
    const bytes = await iconResponse.body();
    expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(bytes.length).toBeGreaterThan(Number(size) * 2);
  }

  const serviceWorker = await page.request.get("/sw.js");
  expect(serviceWorker.ok()).toBeTruthy();
  const workerText = await serviceWorker.text();
  expect(workerText).toContain("/ghost-icon-192.png");
  expect(workerText).toContain("/ghost-icon-512.png");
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
