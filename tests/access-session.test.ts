import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isValidAccessSession } from "../src/lib/access-session";

const secret = "test-session-secret-with-at-least-32-bytes";
const now = 1_800_000_000_000;

function makeCookie(expiresAt: number, signingSecret = secret) {
  const rawExpiry = String(expiresAt);
  const signature = createHmac("sha256", signingSecret)
    .update(rawExpiry)
    .digest("base64url");
  return rawExpiry + "." + signature;
}

describe("G.H.O.S.T. access session", () => {
  it("accepts a valid, unexpired session signed by the configured secret", async () => {
    expect(await isValidAccessSession(makeCookie(now + 60_000), secret, now)).toBe(true);
  });

  it("rejects missing, malformed and tampered cookies", async () => {
    const valid = makeCookie(now + 60_000);
    const [expiry, signature] = valid.split(".");
    const tampered = expiry + "." + (signature[0] === "A" ? "B" : "A") + signature.slice(1);

    expect(await isValidAccessSession(undefined, secret, now)).toBe(false);
    expect(await isValidAccessSession("not-a-session", secret, now)).toBe(false);
    expect(await isValidAccessSession(valid + ".extra", secret, now)).toBe(false);
    expect(await isValidAccessSession(tampered, secret, now)).toBe(false);
  });

  it("rejects expired sessions and cookies with an excessive lifetime", async () => {
    expect(await isValidAccessSession(makeCookie(now), secret, now)).toBe(false);
    expect(await isValidAccessSession(makeCookie(now + 13 * 60 * 60 * 1000), secret, now)).toBe(false);
  });

  it("rejects a missing, short or incorrect signing secret", async () => {
    const valid = makeCookie(now + 60_000);
    expect(await isValidAccessSession(valid, undefined, now)).toBe(false);
    expect(await isValidAccessSession(valid, "too-short", now)).toBe(false);
    expect(await isValidAccessSession(valid, secret + "-wrong", now)).toBe(false);
  });
});
