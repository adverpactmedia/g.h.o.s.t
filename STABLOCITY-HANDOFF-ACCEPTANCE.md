# STABLOCITY Handoff Acceptance

**Status:** Test procedure only. No end-to-end staging result is claimed here.

## Required synthetic-data test

1. Create a short synthetic meeting in G.H.O.S.T. with one explicit decision, one correction, two action items, one named owner and one deadline.
2. Review the transcript and Blueprint. Confirm uncertain statements remain uncertain and no owner/deadline is invented.
3. Export Markdown with the transcript excluded. Confirm the export includes the Blueprint content needed for CRM handoff and excludes raw transcript text.
4. Copy the Markdown and confirm clipboard content matches the visible export.
5. Open the STABLOCITY CRM staging `/ghost-import` route, authenticate with a staging-only account and choose the intended synthetic workspace.
6. Import once without linking a record; verify the resulting activity/record is assigned to the selected workspace.
7. Repeat with a synthetic contact, company and deal. Confirm each linked record belongs to the same selected workspace.
8. Attempt an unauthorized workspace or record reference. The receiver must reject it without creating or exposing records.
9. Retry the same import and verify duplicate handling is explicit and does not silently create unintended duplicate activity.
10. Confirm logout, browser refresh and a second workspace cannot reveal the imported meeting outside the authorized scope.

## Evidence to record

- G.H.O.S.T. candidate commit and deployment URL.
- CRM staging commit and deployment URL.
- Browser/device and test date.
- Export text with transcript omitted (synthetic only).
- Import response and resulting workspace-scoped record IDs.
- PASS/FAIL/NOT RUN for every step.

Do not use confidential meeting content. G.H.O.S.T. sends audio and transcripts to Google Gemini for processing; review applicable provider terms before using non-synthetic content.