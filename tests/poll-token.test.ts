import { describe, expect, it } from "vitest";
import { createPollToken, getPollSecret, validPollToken } from "../src/lib/poll-token";

describe("G.H.O.S.T. poll token signing", () => {
  const secret = "test-session-secret-32-bytes-minimum-000000";

  it("requires a dedicated secret of at least 32 bytes", () => {
    expect(getPollSecret("short")).toBeNull();
    expect(getPollSecret(secret)).toBe(secret);
  });

  it("creates and validates a time-limited token", () => {
    const now = 1_800_000_000_000;
    const token = createPollToken("interaction_123", secret, now);
    expect(validPollToken("interaction_123", token, secret, now)).toBe(true);
    expect(validPollToken("other_interaction", token, secret, now)).toBe(false);
  });

  it("rejects tampered, expired and wrong-secret tokens", () => {
    const now = 1_800_000_000_000;
    const token = createPollToken("interaction_123", secret, now);
    const [expiry, signature] = token.split(".");
    const altered = expiry + "." + (signature[0] === "A" ? "B" : "A") + signature.slice(1);
    expect(validPollToken("interaction_123", altered, secret, now)).toBe(false);
    expect(validPollToken("interaction_123", token, secret + "wrong", now)).toBe(false);
    expect(validPollToken("interaction_123", token, secret, now + 31 * 60 * 1000)).toBe(false);
  });
});
