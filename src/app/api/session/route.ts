import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const COOKIE_NAME = "ghost_access";
const SESSION_SECONDS = 12 * 60 * 60;

function constantTimeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    const padded = Buffer.alloc(leftBuffer.length);
    timingSafeEqual(leftBuffer, padded);
    return false;
  }
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export async function POST(request: Request) {
  const limit = checkRateLimit(request, "login", 10, 15 * 60);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Wait before trying again." },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(limit.retryAfter),
        },
      }
    );
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 4096) {
    return NextResponse.json(
      { error: "The sign-in request is too large." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  const password = process.env.GHOST_ACCESS_PASSWORD;
  const secret = process.env.GHOST_SESSION_SECRET;

  if (!password || password.length < 16 || !secret || secret.length < 32) {
    return NextResponse.json(
      { error: "G.H.O.S.T. access is not configured. Contact the administrator." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Enter the access password." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supplied =
    body && typeof body === "object" && "password" in body &&
    typeof body.password === "string"
      ? body.password
      : "";

  if (supplied.length > 256 || !constantTimeEqual(supplied, password)) {
    return NextResponse.json(
      { error: "The access password is incorrect." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000);
  const signature = createHmac("sha256", secret)
    .update(expiresAt)
    .digest("base64url");
  const response = NextResponse.json(
    { authenticated: true },
    { headers: { "Cache-Control": "no-store" } }
  );

  response.cookies.set(COOKIE_NAME, expiresAt + "." + signature, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { authenticated: false },
    { headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
