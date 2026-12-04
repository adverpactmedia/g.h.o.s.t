import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "ghost_access";

function decodeBase64Url(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  return Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
}

async function isValidSession(value: string, secret: string): Promise<boolean> {
  const [expiresAt, signature, extra] = value.split(".");
  if (!expiresAt || !signature || extra !== undefined) return false;
  if (!/^\d{10,13}$/.test(expiresAt)) return false;
  const expiry = Number(expiresAt);
  if (!Number.isSafeInteger(expiry) || expiry <= Date.now()) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );
    const signatureBytes = decodeBase64Url(signature);
    const signatureBuffer = new ArrayBuffer(signatureBytes.byteLength);
    new Uint8Array(signatureBuffer).set(signatureBytes);
    const messageBytes = new TextEncoder().encode(expiresAt);
    const messageBuffer = new ArrayBuffer(messageBytes.byteLength);
    new Uint8Array(messageBuffer).set(messageBytes);
    return crypto.subtle.verify("HMAC", key, signatureBuffer, messageBuffer);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname === "/login" || pathname === "/api/session") {
    return NextResponse.next();
  }

  const secret = process.env.GHOST_SESSION_SECRET;
  const session = request.cookies.get(COOKIE_NAME)?.value;

  if (
    secret &&
    secret.length >= 32 &&
    session &&
    (await isValidSession(session, secret))
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Access required. Sign in to G.H.O.S.T. and try again." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
