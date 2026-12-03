import { createHmac, timingSafeEqual } from "node:crypto";

export function getPollSecret(value = process.env.GHOST_SESSION_SECRET): string | null {
  const secret = value?.trim() || "";
  return Buffer.byteLength(secret, "utf8") >= 32 ? secret : null;
}

export function createPollToken(interactionId: string, secret: string, nowMs = Date.now()): string {
  if (Buffer.byteLength(secret, "utf8") < 32) throw new Error("GHOST_SESSION_SECRET must contain at least 32 characters.");
  const expires = Math.floor(nowMs / 1000) + 30 * 60;
  const signature = createHmac("sha256", secret)
    .update(interactionId + "." + expires)
    .digest("base64url");
  return expires + "." + signature;
}

export function validPollToken(interactionId: string, token: string, secret: string, nowMs = Date.now()): boolean {
  if (Buffer.byteLength(secret, "utf8") < 32) return false;
  const [rawExpires, signature, extra] = token.split(".");
  if (!rawExpires || !signature || extra !== undefined || !/^\\d{10}$/.test(rawExpires)) return false;
  const expires = Number(rawExpires);
  const now = Math.floor(nowMs / 1000);
  if (!Number.isSafeInteger(expires) || expires <= now || expires > now + 31 * 60) return false;
  const expected = createHmac("sha256", secret)
    .update(interactionId + "." + expires)
    .digest("base64url");
  const suppliedBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expected);
  return suppliedBytes.length === expectedBytes.length && timingSafeEqual(suppliedBytes, expectedBytes);
}
