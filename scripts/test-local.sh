#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Node.js and npm are required." >&2
  exit 2
fi

NODE_VERSION="$(node -p 'process.versions.node')"
NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
NODE_MINOR="$(node -p 'Number(process.versions.node.split(".")[1])')"
if (( NODE_MAJOR < 20 || (NODE_MAJOR == 20 && NODE_MINOR < 9) )); then
  echo "Node.js 20.9 or newer is required; found $NODE_VERSION." >&2
  exit 2
fi

echo "==> Installing package dependencies without creating a lockfile"
npm install --no-audit --no-fund --package-lock=false

echo "==> Running Vitest"
npm test

echo "==> Running TypeScript checks"
npm run typecheck

echo "==> Running ESLint"
npm run lint

echo "==> Building the Next.js production bundle"
npm run build

echo
echo "PASS: local G.H.O.S.T. unit, type, lint and build checks completed."
echo "This does not verify a live Gemini key, deployed authentication, real Meet handoff or physical-device recording."
