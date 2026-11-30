# STABLOCITY Clipboard Handoff Acceptance Test

## Scope

Verify that a user can explicitly copy a complete G.H.O.S.T. Meeting Blueprint and import it into a selected STABLOCITY workspace without losing Markdown content or silently creating CRM records.

## Safety

- Use synthetic meeting content and a disposable STABLOCITY workspace.
- Do not paste confidential meeting transcripts into public/demo environments.
- Copying a Blueprint is user-initiated. Importing it must not send email, create Calendar events or trigger external actions.
- Confirm the destination workspace before import.

## Test cases

- [ ] Open a synthetic meeting result in G.H.O.S.T.
- [ ] Use the dedicated Copy Blueprint action.
- [ ] Confirm success feedback only after clipboard write succeeds.
- [ ] Confirm clipboard text includes title, summary, objective, friction, alignment, decision register, action register, follow-ups and any included evidence sections.
- [ ] Confirm transcript is excluded unless the user explicitly selected transcript inclusion.
- [ ] Open STABLOCITY CRM candidate and select the intended workspace.
- [ ] Open the G.H.O.S.T. import flow and paste the Markdown clipboard content.
- [ ] Confirm title and full Markdown content are preserved.
- [ ] Attach optional contact/deal links only when the user explicitly selects them.
- [ ] Confirm import does not create duplicate contacts, deals, tasks or activities without an explicit import choice.
- [ ] Repeat with structured CSV clipboard content to preserve the existing supported flow.
- [ ] Try unsupported clipboard text and confirm a clear rejection with no records created.
- [ ] Repeat the Markdown import against the RM candidate.
- [ ] Confirm workspace isolation: a user cannot import into or view another workspace without permission.

## Acceptance

Pass only when clipboard contents, destination workspace, imported content and any optional record associations are visibly correct. No automatic external action may occur. Record browser, OS, branch commit, test result and redacted screenshots.

## Limits

The importer regression script validates parsing logic, not the real browser clipboard API, browser permissions, authenticated session, workspace authorization or end-to-end import persistence. Those require the manual acceptance steps above.
