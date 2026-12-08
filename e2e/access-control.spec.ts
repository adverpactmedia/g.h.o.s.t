import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

test("G.H.O.S.T. opens publicly and serves installable PWA assets", async ({ page }) => {
  await page.goto("/");
  await expect(page).not.toHaveURL(/\/login(?:\?|$)/);
  await expect(page.getByText("Private access")).toHaveCount(0);
  await expect(page.getByText("Access password")).toHaveCount(0);

  await page.goto("/login");
  await expect(page).toHaveURL("http://127.0.0.1:3000/");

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

test("public AI endpoints reach provider and validation controls, not a shared-password gate", async ({ page }) => {
  const analyze = await page.request.post("/api/analyze", {
    data: { transcript: "Synthetic public CI request." },
  });
  expect(analyze.status()).toBe(503);
  expect((await analyze.json()).error).toMatch(/GEMINI_API_KEY|not configured/i);

  // Polling remains protected by a short-lived interaction-bound token.
  const poll = await page.request.get("/api/analyze?id=interaction_123");
  // CI has no Gemini API key, so this route returns 503 before poll-token validation.\n  expect(poll.status()).toBe(503);

  const transcribe = await page.request.post("/api/transcribe");
  expect(transcribe.status()).toBe(503);

  const assistant = await page.request.post("/api/assistant", {
    data: { message: "Test", meeting: { title: "Synthetic" } },
  });
  expect(assistant.status()).toBe(503);
});

test("internal Meet ingestion requires a fresh HMAC from STABLOCITY", async ({ page }) => {
  const secret = process.env.GHOST_WEBHOOK_SECRET;
  expect(secret).toBeTruthy();
  const eventId = "meet-event-ci-0001";
  const rawBody = JSON.stringify({
    title: "Synthetic Google Meet",
    transcript: "Participant A: We agreed to review the proposal by Friday. Participant B: I will own the follow-up and send the revised document.",
    style: "direct",
    outputLanguage: "English",
  });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const sign = (ts: string) => createHmac("sha256", secret!)
    .update(ts + "." + eventId + "." + rawBody, "utf8")
    .digest("base64url");
  const headers = (ts: string, signature: string) => ({
    "Content-Type": "application/json",
    "x-stablocity-timestamp": ts,
    "x-stablocity-event-id": eventId,
    "x-stablocity-signature": signature,
  });

  const valid = await page.request.post("/api/internal/meetings/analyze", {
    data: rawBody,
    headers: headers(timestamp, sign(timestamp)),
  });
  // CI deliberately has no Gemini API key; 503 proves the signed request
  // passed authentication and reached the provider-configuration check.
  expect(valid.status()).toBe(503);
  expect((await valid.json()).error).toMatch(/Gemini|configured/i);

  const invalid = await page.request.post("/api/internal/meetings/analyze", {
    data: rawBody,
    headers: headers(timestamp, "A".repeat(43)),
  });
  expect(invalid.status()).toBe(401);

  const staleTimestamp = String(Number(timestamp) - 600);
  const stale = await page.request.post("/api/internal/meetings/analyze", {
    data: rawBody,
    headers: headers(staleTimestamp, sign(staleTimestamp)),
  });
  expect(stale.status()).toBe(401);
});
