#!/usr/bin/env bash
# Pulls the shared pipeline from app-pipeline. This site has its own tests and build, so
# only the workflow is copied.
# Run from the repo root: bash scripts/sync-from-pipeline.sh [branch-or-tag]   (default main)
set -euo pipefail
ref="${1:-main}"
tmp="$(mktemp -d)"
git clone --quiet --depth 1 --branch "$ref" https://github.com/developedbydmac/app-pipeline.git "$tmp/p"
cp "$tmp/p/.github/workflows/static-app.yml" .github/workflows/pipeline.yml
rm -rf "$tmp"
echo "Synced the pipeline from app-pipeline $ref. Run: npm run build && npm test"
