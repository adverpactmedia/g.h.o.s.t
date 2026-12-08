# G.H.O.S.T. public access and deployment security

## Public access model

G.H.O.S.T. is a free public companion. Anyone may open the hosted application and use its supported meeting workflows without a shared password, front-door account or STABLOCITY licence.

G.H.O.S.T. is independently usable. STABLOCITY is optional. A user who chooses to transfer a Blueprint to STABLOCITY must authenticate to their own STABLOCITY deployment and the receiving application must independently authorize the selected workspace and any linked contact, company or deal. A G.H.O.S.T. visitor must never gain access to another person's STABLOCITY account or workspace.

The public G.H.O.S.T. application does not provide multi-user cloud accounts or shared cloud meeting history. Meeting history remains in browser-local storage. Do not describe local browser history as a cloud archive.

## Required production variables

- `GEMINI_API_KEY`: server-side Gemini API access for transcription and analysis.
- `GHOST_SESSION_SECRET`: independent random signing secret, at least 32 bytes, used for short-lived interaction-poll tokens and any signed internal integration messages.

There is no `GHOST_ACCESS_PASSWORD` requirement in the public release. Keep provider keys and signing secrets server-side. Never prefix them with `NEXT_PUBLIC_` or commit them to Git.

## API and abuse controls

- The application page and user-initiated AI APIs are publicly reachable; no shared-password middleware gate is applied.
- The Vercel firewall applies a 10 POST/minute/IP limit to `/api/analyze`, `/api/transcribe` and `/api/assistant`.
- Individual handlers apply additional endpoint-specific request limits, payload validation, file-size limits and provider configuration checks.
- Analysis polling still requires a short-lived signed token bound to the exact Gemini interaction ID. Public access does not expose another visitor's stored interaction.
- API responses are no-store. The service worker caches only public shell assets and does not cache meeting content or API responses.
- The application does not provide a shared server-side meeting archive in this release.
- The handler-level limiter is process-local; the Vercel edge firewall is the distributed per-IP control. Do not claim a global per-user quota or customer-grade identity management.

## Data and provider boundaries

Meeting history remains in the user's browser local storage. Audio and transcripts are sent to Google's Gemini API when the user requests transcription or analysis. On projects without an active Cloud Billing account, Google may use submitted content and responses to improve products and human reviewers may inspect them; do not submit sensitive, confidential or personal information through unpaid/free-tier use. An active Cloud Billing account makes Gemini API access a Paid Service for data-use terms even when using free quota, but usage above free allowances may incur charges. G.H.O.S.T. does not currently use Supabase Auth or a Supabase meeting-history database in this release.

The current STABLOCITY handoff is user-directed and requires authentication at the receiving STABLOCITY application. The RM worker and signed G.H.O.S.T. receiver are implemented, and HMAC acceptance/rejection is verified. A real Google OAuth account, Meet Events/Pub/Sub configuration and complete Meet-to-RM Blueprint round trip remain unverified. The receiver's duplicate-request cache is process-local, not a durable cross-instance idempotency store.

## Acceptance checks

- Unauthenticated navigation to `/` loads the application and does not redirect to `/login`.
- Public AI POST endpoints do not return the shared-password 401. They may return 503 when Gemini configuration is absent, 429 when rate-limited, or validation/provider errors.
- Analysis polling without the correct short-lived interaction token is rejected.
- The Vercel edge firewall rate limit is active on all three public AI POST endpoints.
- STABLOCITY import remains independently authenticated and workspace-authorized.
- Public PWA icons and manifest remain available.
- Meeting content and API responses are not cached by the service worker or HTTP cache.
