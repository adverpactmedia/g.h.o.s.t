import { expect, test } from "@playwright/test";
import { signIn } from "./auth";

test("keeps installable PWA assets public while protecting the app", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login(?:\?|$)/);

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

test("rejects unauthenticated requests to every AI API", async ({ page }) => {
  const analyze = await page.request.post("/api/analyze", {
    data: { transcript: "Synthetic unauthenticated test." },
  });
  expect(analyze.status()).toBe(401);

  const poll = await page.request.get("/api/analyze?id=interaction_123");
  expect(poll.status()).toBe(401);

  const transcribe = await page.request.post("/api/transcribe");
  expect(transcribe.status()).toBe(401);

  const assistant = await page.request.post("/api/assistant", {
    data: { message: "Test", meeting: { title: "Synthetic" } },
  });
  expect(assistant.status()).toBe(401);
});

test("a valid shared-password session can open the app and reach its protected API", async ({ page }) => {
  await signIn(page);
  await expect(page).toHaveURL("http://127.0.0.1:3000/");

  const response = await page.request.post("/api/analyze", {
    data: { transcript: "Synthetic authenticated CI test." },
  });

  // CI intentionally has no Gemini key. Reaching the handler proves the
  // session passed middleware; the expected provider configuration response is 503.
  expect(response.status()).toBe(503);
  const body = await response.json();
  expect(body.error).toMatch(/GEMINI_API_KEY|not configured/i);
});
