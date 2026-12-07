import { NextRequest, NextResponse } from "next/server";
import { isValidAccessSession } from "@/lib/access-session";

const PUBLIC_PATHS = new Set([
  "/login",
  "/api/session",
  "/manifest.webmanifest",
  "/sw.js",
  "/robots.txt",
  "/favicon.ico",
  "/ghost-icon.svg",
  "/ghost-icon-180.png",
  "/ghost-icon-192.png",
  "/ghost-icon-512.png",
]);

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const session = request.cookies.get("ghost_access")?.value;
  const valid = await isValidAccessSession(
    session,
    process.env.GHOST_SESSION_SECRET
  );

  if (valid) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Sign in to use G.H.O.S.T." },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store, max-age=0",
          Pragma: "no-cache",
        },
      }
    );
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("next", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
