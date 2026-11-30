#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
printf '%s' "$WEB3FORMS_ACCESS_KEY" | npx wrangler secret put WEB3FORMS_ACCESS_KEY && npx wrangler deploy
