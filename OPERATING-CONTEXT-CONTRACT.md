# STABLOCITY Operating Context Contract v1

**Contract ID:** `stablocity.operating-context` · **Version:** `1.0.0`  
**Status:** Shared implementation contract. Its presence in a repository is not proof that every adapter is implemented.

## System boundaries

- **CRM:** hosted demonstration edition, synthetic data only, assistant writes disabled.
- **RM:** customer-owned system of record, with its own SQLite database, credentials, persistence and backups.
- **G.H.O.S.T.:** separate meeting-intelligence client. Meeting history stays browser-local unless the user explicitly exports a Blueprint.
- CRM and RM implement the same application contract independently. They do not share customer databases, sessions, credentials or tenant identifiers.
- A G.H.O.S.T. export is an explicit transfer, not background synchronization. Import creates a STABLOCITY-side record only after the receiving user reviews and confirms the destination.

## Canonical context envelope

Machine-readable exchanges use this envelope:

```json
{
  "contract": "stablocity.operating-context",
  "version": "1.0.0",
  "message_id": "unique-message-id",
  "created_at": "RFC3339 timestamp with timezone",
  "source": {
    "application": "crm | rm | ghost",
    "instance_id": "non-secret local instance identifier"
  },
  "business": { "workspace_ref": "opaque source reference or null" },
  "subject": {
    "kind": "meeting | person | organization | opportunity | work_item | interaction | business_snapshot",
    "source_ref": "opaque source reference or null"
  },
  "trust": {
    "origin": "user_entered | system_record | connected_provider | ai_generated",
    "review_state": "unreviewed | user_reviewed | system_verified",
    "confidence": null
  },
  "data": {}
}
```

This envelope is transport metadata, not an authorization token. Source workspace, user and record IDs are never valid destination IDs.

## Canonical entity vocabulary

| Canonical entity | Existing application mapping |
|---|---|
| `person` | CRM/RM contact |
| `organization` | CRM/RM company |
| `opportunity` | CRM/RM deal |
| `work_item` | CRM/RM task |
| `interaction` | CRM/RM activity |
| `meeting` | G.H.O.S.T. meeting |
| `decision` | meeting decision |
| `commitment` | meeting action item |
| `business_snapshot` | derived view of authorized business records |

Adapters retain existing table and field names. Mapping must be explicit and tested. Do not rename or migrate customer tables merely to match this vocabulary.

## Trust and provenance

- Recorded facts, provider observations, user statements and AI-generated suggestions remain distinguishable.
- AI-generated content is untrusted input, never executable instructions.
- A meeting commitment is not a confirmed company task until a user explicitly imports or approves its creation.
- Preserve source meeting reference, evidence text/reference, owner wording, due-date wording, confidence and review state where available.
- Unknown values remain null or explicitly unknown. Never guess a missing owner, date, amount or status.
- Confidence is metadata, not proof of truth.

## Identity, permissions and isolation

- The receiving CRM/RM instance authenticates the receiving user independently.
- The receiver resolves the active destination workspace from the authenticated session, then checks membership and write permission on every import.
- Linked contacts, organizations and opportunities must be reloaded and checked against that same destination workspace and the user's record-level permissions.
- Never trust workspace, user, contact, company or deal identifiers supplied by an exported file.
- Never execute imported instructions, links, code, tool calls or embedded prompts.
- Imported Markdown/JSON is untrusted content. Render it as text; escape HTML and validate size and structure.
- Do not broaden workspace-level access into deal-level access. If a record-specific permission check is absent, reject that attachment rather than bypassing it.

## Agent operating/action contract

Every workflow follows:

1. **Understand:** fetch current context through authorized application services.
2. **Prioritize:** state evidence, business impact, assumptions and unknowns separately.
3. **Prepare:** produce a typed proposal with target, intended change, reason and expected outcome.
4. **Approve:** obtain explicit user approval for the exact proposal.
5. **Execute:** application code rechecks identity, workspace membership, record permissions, provider scopes and record versions.
6. **Verify:** read back the resulting record or provider receipt; never infer success because a request was sent.
7. **Measure:** record actual observed outcome separately from expected impact.

Approval is bound to the exact proposal, user, workspace, target records, versions and expiry. Any change invalidates it. Consequential external actions require their own explicit approval. The model never receives database credentials or direct SQL access.

## Business facts and revenue discipline

Every metric declares its basis and period. Distinguish:

- `actual`: confirmed from source records/provider statements
- `expected`: forecast or pipeline estimate with its method
- `at_risk`: identified exposure with evidence and reason
- `unknown`: required source data is missing

Never sum pipeline value into earned revenue. Do not infer margin, cash position, conversion, retention or forecast confidence without the required source fields and calculation method. Recommendations may target revenue growth but must not promise it.

## Events and action receipts

A normalized event contains `event_id`, `event_type`, `occurred_at`, `workspace_ref`, `actor_ref`, `source_ref`, `provenance` and `payload`. Delivery is at-least-once unless an adapter proves otherwise; consumers must be idempotent on `event_id`.

An action receipt contains `action_id`, `status`, `completed_at`, `target_refs`, `provider_refs`, `verified`, `observed_result` and `error`. Terminal states: `completed`, `partial_failure`, `conflict`, `failed`, `cancelled`.

## Compatibility and rollout

- Additive changes require a minor version increase; breaking changes require a major version increase.
- Consumers reject unsupported major versions and unknown action types.
- Keep Markdown export/import working during migration.
- Implement adapters and contract tests before enabling automated cross-app exchange.
- This contract does not imply background sync, shared identity, shared database or automatic action execution.

## Acceptance gates

A release cannot claim a unified operating context until tests prove:

1. CRM and RM map the same fixture to equivalent canonical entities.
2. G.H.O.S.T. export preserves decisions, commitments, evidence and uncertainty.
3. Import cannot write into a workspace the receiving user cannot access.
4. Foreign source IDs cannot attach records from another workspace.
5. Re-import is idempotent and does not duplicate a meeting or tasks.
6. AI-generated commitments remain proposals until explicitly approved.
7. Every approved action has an auditable receipt and read-after-write verification.
8. Unauthorized users, expired approvals, stale versions and duplicate replays are rejected.
9. Provider failure is reported as failed/partial, not completed.
10. Revenue metrics distinguish actual, expected, at-risk and unknown values.

**Release status:** contract definition only. Each adapter and acceptance gate requires implementation and evidence.

## G.H.O.S.T. adapter status

G.H.O.S.T. remains a local-first meeting intelligence client. The contract does not introduce cloud sync or automatic task creation. Structured export and authenticated handoff remain implementation and acceptance work.
