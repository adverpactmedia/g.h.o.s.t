# G.H.O.S.T.

**Gather. Highlight. Organize. Summarize. Track.**

**Your meetings end. Their decisions don't.**

G.H.O.S.T. turns a recorded conversation or pasted transcript into a structured leadership Meeting Blueprint: confirmed decisions, accountable owners, deadlines, corrections and unresolved issues.

## Free public access

G.H.O.S.T. is free to use and publicly accessible. Anyone can open the hosted application and use it independently; no shared password, front-door sign-in or STABLOCITY licence is required. STABLOCITY is optional, not a prerequisite.

When a user chooses **Transfer to STABLOCITY**, the user's own STABLOCITY deployment handles sign-in and independently authorizes the selected workspace and any linked records. G.H.O.S.T. does not receive access to that account or workspace. Meeting history remains local to the browser unless the user explicitly sends content to Gemini for processing.

## What G.H.O.S.T. produces

The implemented Blueprint format is designed to include the following sections. Their accuracy and completeness depend on the source transcript and model output; review every result. See [FEATURE-STATUS-REGISTER.md](https://github.com/adverpactmedia/g.h.o.s.t/blob/main/FEATURE-STATUS-REGISTER.md) for current verification status.



- **Meeting Summary:** the objective, main friction and alignment.
- **Decision Intelligence:** separates confirmed, tentative, reversed and unresolved decisions.
- **Supporting Evidence:** extracts relevant transcript wording and confidence indicators.
- **Verbal Corrections:** shows superseded wording and the replacement where a correction is identified.
- **Confirmed Decisions:** explicit agreements identified in the conversation.
- **Action Items:** tasks, owners and deadlines where stated.
- **Efficiency Meter:** estimated measures based on transcript content, not verified meeting duration.
- **Executive Blueprint:** a concise decision-focused follow-up draft.
- **Client-Facing Delight:** a professional external follow-up draft.
- **Team-Hustle Pulse:** an internal next-steps draft.
- **Original Transcript:** retained with the saved meeting record.
- **Language Selection:** choose the output language for the Blueprint and follow-up drafts; language metadata and a translated transcript are included when returned by the model.

AI-generated content can be incomplete or incorrect. Review every decision, owner, deadline and follow-up before relying on or sending it.

## How it works

1. Enter a meeting title.
2. Choose microphone recording or shared-tab recording.
3. Confirm that participants know recording is taking place.
4. Start recording and grant the browser's requested permissions.
5. Stop recording when the conversation ends.
6. G.H.O.S.T. sends the audio for transcription.
7. Review the transcript.
8. Generate and review the Meeting Blueprint.
9. Copy or export the result.

You can also paste an existing transcript instead of recording.

## Implemented source capabilities — deployment acceptance pending

The source code contains implementations for the following workflows. This is not a claim that every capability has passed current deployed browser/provider acceptance. Check [FEATURE-STATUS-REGISTER.md](https://github.com/adverpactmedia/g.h.o.s.t/blob/main/FEATURE-STATUS-REGISTER.md) for evidence and status.

- Browser microphone and supported shared-tab audio capture.
- Transcript review and pasted transcript input.
- Gemini transcription and meeting analysis.
- Blueprint sections and follow-up draft generation.
- Writing-style and output-language preferences.
- Browser-local meeting history.
- Browser speech synthesis recap.
- Copy and Markdown export, including optional transcript.
- Prefilled email draft links and local record deletion.

Only features marked **Live and verified** in the register may be described as currently available.

## What it does not do

The current version does not:

- Automatically join Zoom, Google Meet, Microsoft Teams or other meetings.
- Intercept phone calls or record every application on a device.
- Guarantee that every speaker or commitment is identified correctly.
- Send follow-up emails directly from G.H.O.S.T. (it can open a prefilled draft in the user's email application).
- Create calendar events or reminders.
- Track whether assigned tasks are completed.
- Sync meeting history between devices.
- Provide user accounts or team workspaces.
- Provide subscription billing.
- Accept MP4/video uploads or standalone audio-file uploads.

Do not assume that a task is being tracked after the Blueprint is generated. The current product creates a record and follow-up drafts; it does not manage task completion.

## Recording and privacy

**Record only with the knowledge and consent required from everyone involved.**

G.H.O.S.T. sends recorded audio to Google's Gemini API for transcription. The resulting transcript is sent to Gemini for analysis.

Meeting history is stored in the current browser's local storage. It is not a cloud-synced archive. Clearing browser storage may permanently remove saved meeting records.

The transcription endpoint sets `store:false` for its synchronous Gemini interaction and attempts to delete the temporary uploaded audio file after processing. The analysis endpoint uses Gemini background interactions with `store:true` so G.H.O.S.T. can poll for the result, then attempts to delete the interaction when it reaches a terminal state. Google documents one-day retention for stored free-tier interactions and 55-day retention for stored paid-tier interactions; abandoned analysis sessions or failed cleanup may remain subject to that provider retention. The free Gemini API tier may use submitted content to improve Google products; the paid API tier says it does not. Audio is still transmitted to Google for processing, so this is not zero-provider-processing.

Do not submit confidential, regulated or sensitive conversations unless you have permission and have reviewed the applicable provider terms and your organization's requirements.

## Technical requirements

- Node.js 20.9 or newer
- npm
- A Google Gemini API key
- A modern browser
- HTTPS in production

For the most reliable first test of shared-tab audio, use a current desktop Chromium-based browser. Microphone and tab-audio support varies by browser and operating system.

## Local setup

```bash
npm install
cp .env.example .env.local

## Role in the STABLOCITY operating platform

G.H.O.S.T. is the meeting-intelligence companion. Its role is to turn supported conversations into reviewable decisions and commitments that can flow into STABLOCITY for approved follow-through. See [STABLOCITY-OPERATING-PLATFORM-STRATEGY.md](STABLOCITY-OPERATING-PLATFORM-STRATEGY.md). The authenticated handoff and managed task lifecycle remain separate acceptance gates.

## STABLOCITY relationship

G.H.O.S.T. is a separate, free public service. It works without STABLOCITY and is not installed in STABLOCITY or included in the STABLOCITY source-code ZIP or customer handover archive.

STABLOCITY users may optionally transfer a reviewed Blueprint to their own STABLOCITY deployment. The receiving deployment authenticates the user and checks workspace permissions. The user can also use G.H.O.S.T. without ever connecting STABLOCITY.

Free public access does not create an uptime, support, retention or service-level guarantee. Reasonable-use controls may be applied.

## STABLOCITY handoff status

The desired handoff is a user-initiated Markdown Meeting Blueprint transfer. The user must choose the destination industry workspace and may optionally attach the meeting to a contact, company or deal, or save it at workspace level. STABLOCITY must independently authenticate the user and authorize every destination. The Markdown file is data only and must never grant permissions.

The user-directed Markdown handoff is implemented in the G.H.O.S.T. sender and both STABLOCITY CRM and RM receivers. The receiving import pages are deployed and smoke-checked. The user chooses the workspace and may optionally attach a contact, company or deal. The receiver enforces current workspace write permissions and validates same-workspace references. Full authenticated customer acceptance testing is still pending, and STABLOCITY does not yet enforce per-contract/deal ACLs across every application path.

## External integrations status

G.H.O.S.T. does not automatically join Zoom, Google Meet or Microsoft Teams meetings. The source now includes a signed server-to-server receiver for Google Meet transcript submissions from an authorized STABLOCITY RM Google Workspace connection. RM's Meet worker and the G.H.O.S.T. receiver are implemented, but the complete flow remains **built but untested** until production Google OAuth, Meet Events/Pub/Sub configuration, the shared signing secret and a real Meet-to-RM Blueprint round trip pass. This integration does not require G.H.O.S.T. to have a public user account and does not give G.H.O.S.T. access to a STABLOCITY workspace. Email sending, calendar event creation, task completion tracking and cloud-synced G.H.O.S.T. history are not current G.H.O.S.T. capabilities.


## STABLOCITY transfer implementation

The Meeting Blueprint screen now includes a Transfer to STABLOCITY action. It asks for the user's own STABLOCITY deployment URL, downloads the reviewed Markdown Blueprint and opens that deployment's /ghost-import page. The user then chooses the destination workspace and may optionally attach the meeting to a contact, company or deal. The receiving STABLOCITY server validates workspace access and same-workspace record references.

The sender and receiver code has been added to the repositories and the import page is deployed on the STABLOCITY CRM and RM demos. This does not yet constitute a full authenticated customer acceptance test. The current STABLOCITY access model is workspace-level, not per-contract/deal ACL. Do not represent it as named-user access control for each contract.

## Additional API protection

Analysis polling now uses a short-lived signed token tied to the Gemini interaction ID. This reduces the risk of another visitor retrieving a poll result using only a guessed or exposed interaction ID. It does not replace user authentication, distributed abuse controls or cloud account permissions.

## Feature status register

See [FEATURE-STATUS-REGISTER.md](https://github.com/adverpactmedia/g.h.o.s.t/blob/main/FEATURE-STATUS-REGISTER.md) for evidence-backed capability status and release/marketing restrictions.
