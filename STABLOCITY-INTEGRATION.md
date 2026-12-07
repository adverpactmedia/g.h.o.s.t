# STABLOCITY Integration Contract

**Current release status:** G.H.O.S.T. supports user-directed Markdown/CSV export and transfer into a STABLOCITY import page. The authenticated CRM/RM import flow still requires real-user acceptance in both products. Automatic Google Meet transcript delivery into G.H.O.S.T. is not an available, verified end-to-end capability in the current release.

## 1. User-directed Blueprint transfer

1. The user reviews a completed Meeting Blueprint in G.H.O.S.T.
2. The user chooses Transfer to STABLOCITY or downloads the Markdown/CSV export.
3. G.H.O.S.T. opens the user's chosen STABLOCITY deployment and its `/ghost-import` page.
4. The user signs in to STABLOCITY, selects an authorized workspace, and uploads/pastes the file.
5. The user may optionally select a same-workspace contact, company or deal.
6. STABLOCITY validates the signed-in user's workspace write permission, validates selected record references, rejects duplicates and records the imported meeting.

The export file is data only. It cannot grant access, choose permissions, create CRM tasks automatically, send email or create Calendar events. The original transcript is excluded unless the user explicitly chooses to include it.

## 2. Google Meet transcript automation

The current G.H.O.S.T. production source does not contain the signed inbound Meet webhook receiver or Supabase-backed event store described in earlier design notes. The CRM/RM repositories contain a Google Meet worker candidate, but that alone does not establish a working end-to-end pipeline.

Therefore:
- Do not enable `GOOGLE_MEET_SYNC_WORKER` for production acceptance.
- Do not claim that Meet transcripts automatically become G.H.O.S.T. Blueprints.
- Do not configure a Supabase service-role key for G.H.O.S.T. on the assumption that the current app uses it.
- Treat automated Meet ingestion as planned work until a receiver, event store/idempotency layer, shared signing-secret flow, provider event subscription and complete CRM/RM round-trip test exist.

This is a post-meeting transcript design, not an autonomous meeting bot. It does not join or impersonate a participant in Google Meet, Zoom or Teams.

## 3. Current G.H.O.S.T. deployment requirements

The current local-first G.H.O.S.T. MVP uses:
- `GEMINI_API_KEY` for server-side transcription and analysis.
- `GHOST_ACCESS_PASSWORD` for the shared beta access gate.
- `GHOST_SESSION_SECRET` for signing access and polling tokens.

It does not currently use Supabase Auth, a Supabase meeting-history database or a server-side Supabase event store. Meeting history remains in the user's browser local storage. The shared password is not per-user identity or team authentication.

## 4. Authorization boundaries

The STABLOCITY receiver must:
- Authenticate the STABLOCITY user session.
- Confirm write permission in the selected workspace.
- Validate every optional contact/company/deal reference against that same workspace.
- Ignore owner, permission and workspace claims contained in imported files.
- Treat Markdown/CSV and transcript content as untrusted data.
- Reject malformed, oversized, duplicate or unauthorized imports.
- Record an audit event.

The current documented guarantee is workspace-level authorization. Do not promise per-contract or per-deal ACL enforcement across every read, search, export and write path until separately implemented and independently tested.

## 5. Acceptance gates

For both CRM and RM:
- Valid workspace-level Markdown import.
- Valid CSV import.
- Optional contact, company and deal attachment.
- Viewer and non-member import rejection.
- Cross-workspace and deleted-record rejection.
- Forged workspace/record identifiers ignored.
- Duplicate meeting identifier rejected or safely idempotent.
- Malformed, oversized and hostile content safely rejected/rendered.
- Imported meeting visible only to authorized workspace members.
- Audit event records actor, workspace, destination and time.

For automatic Google Meet ingestion, add separate tests for OAuth consent, Pub/Sub event delivery and OIDC verification, transcript retrieval, event deduplication, HMAC verification, Gemini analysis, poll completion, CRM/RM persistence and retry/cleanup behavior. These tests have not passed for the current release.

## Current URLs

- G.H.O.S.T.: https://g-h-o-s-t-drab.vercel.app/
- CRM demo: https://stablocity-client-demo.onrender.com/
- RM customer package: install in a separate customer-controlled environment; the hosted RM candidate is not a substitute for a persistent customer installation.
