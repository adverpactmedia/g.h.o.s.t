import { NextRequest, NextResponse } from "next/server";

/** G.H.O.S.T. is free and publicly accessible. API routes enforce input validation, payload limits and per-IP request limits. Provider credentials remain server-side. */
export function middleware(_request: NextRequest) { return NextResponse.next(); }

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|ghost-icon.svg|manifest.webmanifest|sw.js).*)"] };
