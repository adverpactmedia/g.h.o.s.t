const SESSION_SECONDS = 12 * 60 * 60;

function decodeSignature(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]{43}$/.test(value)) return null;

  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=";
    const binary = atob(base64);
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch {
    return null;
  }
}

/**
 * Validate the shared-password session cookie created by /api/session.
 * Uses Web Crypto so the same verifier works in Next.js Edge middleware.
 */
export async function isValidAccessSession(
  cookieValue: string | undefined,
  secret = process.env.GHOST_SESSION_SECRET,
  nowMs = Date.now()
): Promise<boolean> {
  if (!cookieValue || !secret || new TextEncoder().encode(secret).byteLength < 32) {
    return false;
  }

  const parts = cookieValue.split(".");
  if (parts.length !== 2) return false;

  const [rawExpiresAt, rawSignature] = parts;
  if (!/^\d{13}$/.test(rawExpiresAt)) return false;

  const expiresAt = Number(rawExpiresAt);
  const latestAllowedExpiry = nowMs + (SESSION_SECONDS + 60) * 1000;
  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= nowMs ||
    expiresAt > latestAllowedExpiry
  ) {
    return false;
  }

  const signature = decodeSignature(rawSignature);
  if (!signature) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const signatureBuffer = new Uint8Array(signature.byteLength);
    signatureBuffer.set(signature);
    const message = new TextEncoder().encode(rawExpiresAt);
    const messageBuffer = new Uint8Array(message.byteLength);
    messageBuffer.set(message);

    return await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBuffer.buffer,
      messageBuffer.buffer
    );
  } catch {
    return false;
  }
}
