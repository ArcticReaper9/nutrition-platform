#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

echo "Starting infrastructure..."
docker compose up -d

echo "Waiting for Postgres..."
sleep 5

if command -v pnpm &>/dev/null; then
  PKG=pnpm
elif command -v corepack &>/dev/null; then
  corepack enable && corepack prepare pnpm@9.15.0 --activate
  PKG=pnpm
else
  echo "Install Node 20+ and pnpm: https://pnpm.io/installation"
  exit 1
fi

$PKG install
cp -n .env.example .env 2>/dev/null || true
$PKG db:push
$PKG db:seed

if command -v python3 &>/dev/null; then
  pip3 install -r apps/worker/requirements.txt -q
  (cd apps/worker && python3 -m src.fdc_ingest --file data/sample_sr_legacy.json)
  (cd apps/worker && python3 -m src.foodb_ingest)
  (cd apps/worker && python3 -m src.meilisearch_index) || true
fi

echo "Done. Run: pnpm dev"
