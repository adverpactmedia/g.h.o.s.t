# G.H.O.S.T. Post-Quantum Security Status

Status date: 2026-12-19  
Candidate: release/ghost-security-meet  
Policy: post-quantum security is a mandatory STABLOCITY product release requirement.

## Current product data boundary

The candidate G.H.O.S.T. application keeps meeting history in browser local storage. It does not currently provide server-side cloud meeting history, shared team workspaces or cross-device recovery. The Supabase event ledger stores internal handoff metadata, event IDs, body hashes, status and interaction IDs; it is not intended to store transcript content. Transcript text and audio are sent to the configured Gemini API for processing.

This is a data-flow description, not a claim that browser storage or third-party processing is end-to-end PQ protected.

## Existing candidate controls

- Supabase passwordless authentication and verified-session checks for application pages and public AI endpoints.
- Shared atomic Supabase rate limits using HMAC-hashed IP/device/user buckets, with fail-closed behavior when the quota store is unavailable.
- STABLOCITY-to-G.H.O.S.T. transcript handoff authenticated with HMAC-SHA256 over the timestamp, event ID and exact request body.
- Durable idempotency ledger for internal handoff events.
- Server-only Supabase service-role and webhook secrets.
- No server-side transcript history in the current candidate.

The current release/ghost-security-meet commit 72dd352 has a successful GitHub Actions workflow run (G.H.O.S.T. checks, run 83) and a successful Vercel preview status. This does not establish production Supabase configuration or live authentication acceptance.

## PQS transport inventory

| Connection | Data | Current evidence | Release state |
|---|---|---|---|
| Browser to Vercel | Audio/transcript requests, authentication and Blueprint results | HTTPS deployment exists; hybrid key exchange not measured | Outstanding |
| Vercel to Gemini API | Audio and transcript content | HTTPS API use; hybrid key exchange not measured | Outstanding |
| Vercel to Supabase | Authentication, rate-limit buckets and internal event metadata | HTTPS API use; hybrid key exchange not measured | Outstanding |
| STABLOCITY to G.H.O.S.T. | Transcript handoff | HMAC-SHA256 request authentication over HTTPS; hybrid key exchange not measured | Outstanding |

The HMAC-SHA256 webhook is a shared-secret message authentication mechanism, not an ML-DSA digital signature. With a properly generated 256-bit secret it retains a substantial post-quantum security margin, but it does not replace PQ transport.

## At-rest and endpoint limitations

- Browser local-storage meeting history is not currently protected by a separate customer recovery key. Browser/device compromise can expose it.
- Supabase event metadata is managed by the hosted Supabase database. The app does not control the provider's disk encryption or database key lifecycle.
- Gemini receives the audio/transcript content required for transcription and analysis. The provider's terms and retention behavior must be assessed for the account tier in use.
- The Vercel edge terminates inbound TLS outside this application. The application cannot independently assert which key-exchange group was negotiated by every browser connection.
- The application cannot infer hybrid PQ TLS support from an HTTPS URL or provider marketing statement.

## Mandatory acceptance gates

1. Capture negotiated TLS key-exchange evidence for the actual Vercel hostname and every configured Supabase/Gemini endpoint.
2. Confirm whether each provider path supports and negotiates the required hybrid X25519 + ML-KEM-768 profile. Where it does not, document the compensating architecture and block any unsupported claim.
3. Decide whether local meeting history must be encrypted with customer-controlled key custody; if so, implement and test the full key creation, recovery, rotation and export path before cloud sync is introduced.
4. Verify that the deployed Vercel environment contains the correct Supabase public configuration, server-only service-role key, session secret and matching STABLOCITY webhook secret without exposing values to browser bundles.
5. Apply migrations to the actual Supabase project and test authentication, shared quotas and signed handoff against the live project.
6. Preserve the current rule that G.H.O.S.T. does not claim automatic meeting joining or universal Meet transcript availability.

## Release language

Until the transport gates pass, describe G.H.O.S.T. as an authenticated, rate-limited meeting capture and analysis front end with an HMAC-authenticated STABLOCITY handoff. HMAC authentication is not a digital signature and does not establish PQ-secure transport. Do not describe it as end-to-end post-quantum secure, zero-retention, or fully private from the AI provider.

## Deployment dependency check — 2026-12-19

- The Vercel project g-h-o-s-t has a ready preview deployment for this branch. The production alias remains on an older main deployment; this candidate has not been promoted.
- The configured Supabase project supabase-teal-pebble is currently INACTIVE. Database migration inspection timed out because the project is not active.
- The branch-specific Vercel preview environment contains GHOST_SESSION_SECRET and STABLOCITY_GHOST_WEBHOOK_SECRET. The required Supabase service-role and public anon-key variables are not provisioned for this preview. The configured Supabase URL points to the inactive project.
- Therefore, Supabase Auth, durable shared rate limiting and the handoff idempotency ledger cannot be accepted as operational against the live project.
- Do not promote this preview or claim G.H.O.S.T. production-ready until the Supabase project is reactivated (without unapproved spend), required environment variables are configured directly in Vercel, migrations are applied, and live sign-in/rate-limit/handoff tests pass.

