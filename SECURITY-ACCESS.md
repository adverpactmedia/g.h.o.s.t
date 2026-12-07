# G.H.O.S.T. access and deployment security

## Current access model

The current beta uses one shared access password configured as the server-only Vercel variable `GHOST_ACCESS_PASSWORD`. Successful sign-in creates a 12-hour, HttpOnly, Secure-in-production session cookie signed with `GHOST_SESSION_SECRET`.

The shared-password gate is enforced by Next.js middleware for application pages and every API route other than the sign-in/sign-out endpoint. Public PWA manifest, service-worker and icon assets remain accessible without a session.

This is a restricted beta access gate, not individual user accounts, organization identity, team workspaces, per-user permissions or billing enforcement. Do not use it as a substitute for customer-specific identity and access management.

## Required production variables

- `GEMINI_API_KEY`: server-side Gemini API access for transcription and analysis.
- `GHOST_ACCESS_PASSWORD`: unique beta access password, at least 16 characters.
- `GHOST_SESSION_SECRET`: independent random signing secret, at least 32 bytes.

Keep all three server-side. Never prefix them with `NEXT_PUBLIC_`, commit them to Git, or reuse a Google account password.

## API and cache controls

- The application and AI APIs reject requests without a valid signed session.
- Analysis polling additionally requires its short-lived interaction-bound bearer token.
- API responses and authenticated pages are marked no-store.
- The service worker caches only public icons; it does not cache authenticated app navigations.
- The current rate limiter is process-local. It is not a distributed quota or a reliable multi-instance abuse-control system.

Keep the beta restricted to intended testers until per-user identity and reliable distributed usage controls are implemented. Do not treat a shared password as customer-grade multi-tenant authentication.

## Data and provider boundaries

Meeting history remains in the user's browser local storage. Audio and transcripts are sent to Google's Gemini API when the user requests transcription or analysis. G.H.O.S.T. does not currently use Supabase Auth or a Supabase meeting-history database in this release. The paused Supabase project and stale Supabase environment variables are not part of the current application runtime.

The current STABLOCITY handoff is user-directed Markdown/CSV transfer into the authenticated STABLOCITY import page. Automatic Google Meet transcript delivery into G.H.O.S.T. is not verified as an end-to-end production capability and must not be promised until its receiver, event store, matching secrets and full round trip are implemented and tested.

## Acceptance checks

- Unauthenticated page navigation redirects to `/login`.
- Unauthenticated requests to `/api/analyze`, `/api/transcribe` and `/api/assistant` return HTTP 401.
- Invalid, altered, expired and excessive-lifetime session cookies are rejected.
- Valid sign-in permits the application and protected API handlers.
- Public PWA icons and manifest remain available.
- Authenticated pages and AI API responses are not cached by the service worker or HTTP cache.
