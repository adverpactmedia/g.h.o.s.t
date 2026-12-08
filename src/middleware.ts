import { NextRequest, NextResponse } from "next/server";

// G.H.O.S.T. is a free public companion. User data remains local to the
// browser unless the user explicitly requests Gemini processing or an export.
// API abuse controls are enforced at the edge and by the API handlers.
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
