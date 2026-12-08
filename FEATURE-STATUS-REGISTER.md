# G.H.O.S.T. — Evidence-Backed Feature Status Register

**Reviewed:** 2026-12-03  
**Repository:** `adverpactmedia/g.h.o.s.t`  
**Review branch:** `main`  
**Purpose:** Product, deployment and marketing control.

## Status rules

- **Live and verified** — successfully exercised in the intended environment, with current evidence recorded here.
- **Built but untested** — implementation or automated coverage exists, but required current end-to-end verification is incomplete.
- **Planned** — not implemented and verified as an operational capability.
- **Unknown** — evidence is insufficient to determine implementation or operational status.

Documentation and code existence are not substitutes for real deployed behavior. A checklist with unchecked cases is not acceptance evidence.

## Product role

G.H.O.S.T. is the meeting-intelligence companion in the wider STABLOCITY operating-platform direction. It captures supported conversations and produces reviewable meeting records; STABLOCITY is responsible for turning approved commitments into managed company work. See `STABLOCITY-OPERATING-PLATFORM-STRATEGY.md`. This direction does not mean that CRM handoff or task tracking is already verified.

## Feature register

| Capability | Status | Evidence and boundary |
|---|---|---|
| Browser microphone recording | Built but untested | README and PRODUCT_SPEC describe browser MediaRecorder capture. Browser/device acceptance and deployed audio test evidence were not present in the reviewed acceptance record. |
| Shared-tab audio capture | Built but untested | README/PRODUCT_SPEC describe supported-browser capture; browser and OS support varies. Requires physical browser test with tab audio selected. |
| Pasted transcript input and editing | Built but untested | README and PRODUCT_SPEC describe paste/edit workflow; current deployed acceptance evidence not attached. |
| Gemini audio transcription | Built but untested | `src/app/api/transcribe/route.ts` and deployment docs describe the integration. DEPLOYMENT.md explicitly says deployment does not prove key/model/quota/billing and requires a deployed transcription test. |
| Gemini meeting analysis and Meeting Blueprint | Built but untested | PRODUCT_SPEC and README describe the structured output; real API analysis, error handling and output review need a recorded deployed test. |
| Decisions, evidence, corrections, action items and follow-up drafts | Built but untested | README/PRODUCT_SPEC specify these output sections. AI output accuracy is not guaranteed; every item needs human review. |
| Efficiency Meter | Built but untested | Product docs state these are estimates derived from transcript content, not measured meeting duration or verified time savings. |
| Four writing styles and output-language selection | Built but untested | README describes Direct/Warm/Executive/Casual and language selection; no current deployed acceptance artifact located. |
| Browser-local meeting history | Built but untested | README describes localStorage history; no cloud sync, account-based backup or cross-device persistence. Clearing browser storage may permanently remove records. |
| Spoken recap using browser speech synthesis | Built but untested | README describes browser speech synthesis; voice availability/behavior varies by browser/device. |
| Copy and Markdown export | Built but untested | README and `src/lib/blueprint-export.ts` indicate implementation; deployed clipboard/export acceptance remains unchecked in `STABLOCITY-HANDOFF-TEST.md`. |
| Prefilled follow-up email via mailto | Built but untested | README describes opening a prefilled draft in the user's email application. G.H.O.S.T. does not send email. |
| Delete saved meeting history | Built but untested | README describes local record deletion; no independent deletion/retention audit. |
| STABLOCITY Markdown handoff sender | Built but untested | README describes a user-initiated transfer flow; sender-to-authenticated-receiver acceptance is not complete. |
| STABLOCITY CRM/RM authenticated import, workspace authorization and persistence | Built but untested | README says receiver code is deployed and smoke-checked, but full authenticated customer acceptance is pending. The handoff checklist remains unchecked. |
| Per-deal / per-contract ACL at STABLOCITY receiver | Unknown | README explicitly says current access is workspace-level, not per-contract/deal ACL. Do not claim deal-level authorization. |
| Shared-password beta access gate for application and AI APIs | Built but untested | Middleware verifies the signed 12-hour session on application pages and AI APIs. CI covers valid, invalid, expired and unauthenticated requests; deployed production acceptance remains required. This is not per-user identity or tenancy. |\n| User accounts, individual authentication and team workspaces in G.H.O.S.T. | Planned | The shared beta password is not an individual account system, workspace model or per-user authorization. |
| Cloud-synced meeting history | Planned | PRODUCT_SPEC and README state browser-local history only; no hosted archive or cross-device sync. |
| Direct email sending | Planned | README explicitly says G.H.O.S.T. does not send email; mailto opens a prefilled draft in the user's email application. |
| Calendar events and reminders | Planned | README explicitly lists these as unavailable. |
| Task completion tracking | Planned | README explicitly says action items are not tracked after Blueprint generation. |
| Automatic joining of Zoom, Google Meet or Teams | Planned | README/PRODUCT_SPEC state there are no autonomous meeting bots or native meeting-platform integrations. |
| Authorized Google Meet transcript bridge through STABLOCITY RM | Built but untested | RM contains the Meet Events/Pub/Sub worker and transcript retrieval path; G.H.O.S.T. contains the HMAC-signed internal analysis receiver. Production Google OAuth, Meet Events/Pub/Sub credentials, shared `GHOST_WEBHOOK_SECRET`, and a real Meet-to-RM Blueprint round trip remain unverified. This is transcript ingestion, not an autonomous meeting bot. |
| Phone-call interception / capture from every application | Planned | Explicitly excluded in README. |
| PDF/DOCX export and video/standalone audio-file uploads | Planned | README/PRODUCT_SPEC list these as unsupported. |
| Billing, subscription enforcement and user quotas | Planned | PRODUCT_SPEC/DEPLOYMENT state these are not implemented. |
| Automatic software updates | Planned | No verified customer update lifecycle established. |
| Automated health checks as a managed service | Planned | Deployment readiness/build checks are not an ongoing customer-facing health-check service. |
| Failed-update rollback | Planned | Vercel manual deployment rollback instructions are not an automated update rollback mechanism. No failed-update rollback drill established. |
| Update reporting | Planned | No verified customer-facing update report flow established. |
| Proposal-only patch validator | Not an update system | Must not be described as applying, deploying, monitoring or rolling back updates. |

## Security, privacy and operating limitations

- Application pages and AI API routes require a valid shared-password session. This is not individual user identity or tenancy. Rate limiting remains process-local and is not a reliable distributed abuse-control system; keep the beta restricted to intended testers.
- Audio and transcript content are sent to Google Gemini. The app is not zero-provider-processing. Stored background analysis interactions and attempted cleanup are subject to provider retention behavior described in README/DEPLOYMENT.
- Browser-local history is not an encrypted cloud archive. Clearing browser storage can remove saved meetings.
- AI-generated decisions, owners, deadlines and follow-ups can be incomplete or incorrect; human review is mandatory.
- Recording requires the knowledge and consent required from everyone involved.
- `STABLOCITY-HANDOFF-TEST.md` is a manual acceptance checklist; its cases are unchecked and the document explicitly says parser tests do not prove clipboard API, authenticated session, workspace authorization or end-to-end persistence.

## Marketing rule

Only **Live and verified** capabilities may be described in present tense as available. **Built but untested** capabilities may be described only as implemented and undergoing verification, with limitations stated. **Planned** capabilities may appear only as coming or on the roadmap. **Unknown** capabilities must not be claimed.

Do not describe G.H.O.S.T. as a task manager, CRM, email sender, cloud meeting archive, meeting bot or fully integrated Google Meet/Zoom/Teams product. Do not claim zero retention, encrypted cloud storage, compliance certification or guaranteed AI accuracy.

## Evidence required to upgrade a status

Record exact main commit SHA, deployed URL/environment, test date, browser/OS/device, test input, expected/actual result, artifact/log reference and tester. For audio, include a successful real recording-to-transcript-to-Blueprint path. For handoff, record clipboard content, destination, authenticated session, workspace authorization, optional association validation and persisted result in both CRM and RM.

## Review notes

This is an initial conservative register based on repository evidence inspected on 2026-12-03. Re-audit source and runtime before any status upgrade.
