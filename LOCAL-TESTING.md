# Local zero-cost test run

## Requirements

- Node.js 20.9 or newer
- npm
- Internet access for dependency installation

No Supabase project, Vercel deployment, paid service, Google account or Gemini API key is required for the static/unit/build checks.

## Run automated checks

From the repository root:

```bash
bash scripts/test-local.sh
```

The script installs dependencies with `--package-lock=false` so it does not create or change a package lockfile, then runs the existing Vitest suite, TypeScript checks, ESLint and Next.js production build. It does not deploy or change Supabase/Vercel settings.

## Run G.H.O.S.T. locally

```bash
npm install --no-audit --no-fund --package-lock=false
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The app can be inspected without a Gemini key, but transcription and Blueprint generation require a valid `GEMINI_API_KEY` in `.env.local`. Never commit that file or paste the key into test evidence. In GitHub Codespaces, forward port 3000 and open the forwarded address.

Use synthetic or non-confidential meeting text only. Audio/transcript processing sends content to Gemini when those features are used.

## What a pass means

A pass confirms the local unit/type/lint/build checks only. It does not prove live Gemini transcription/analysis, deployed authentication, rate limiting against a live Supabase project, Google Meet HMAC handoff or physical-device recording and clipboard behavior.

Do not use real meeting transcripts or confidential customer data in development tests. Record the branch, commit SHA, OS, Node/npm versions, output and date. Never include API keys or other secrets in test evidence.
