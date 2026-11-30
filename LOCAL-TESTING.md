# Local zero-cost test run

## Requirements

- Node.js 20.9 or newer
- npm
- Internet access for dependency installation

No Supabase project, Vercel deployment, paid service, Google account or Gemini API key is required for the static/unit/build checks.

## Run

From the repository root:

```bash
bash scripts/test-local.sh
```

The script installs dependencies with `--package-lock=false` so it does not create or change a package lockfile, then runs the existing Vitest suite, TypeScript checks, ESLint and Next.js production build. It does not deploy or change Supabase/Vercel settings.

## What a pass means

A pass confirms the local unit/type/lint/build checks only. It does not prove live Gemini transcription/analysis, deployed authentication, rate limiting against a live Supabase project, Google Meet HMAC handoff or physical-device recording and clipboard behavior.

Do not use real meeting transcripts or confidential customer data in development tests. Record the branch, commit SHA, OS, Node/npm versions, output and date. Never include API keys or other secrets in test evidence.
