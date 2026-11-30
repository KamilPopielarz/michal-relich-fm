#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
npx wrangler@4 pages deploy dist --project-name=michal-relich-fm
