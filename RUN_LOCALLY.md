# Run NutriSpectrum locally

Your Mac needs **~3 GB free disk** for `node_modules`. If install fails with "no space left on device", free space first (Empty Trash, remove large Downloads).

## Quick demo (no Docker / no Postgres)

```bash
cd /Users/adi/Projects/nutrition-platform

# Node 20+ required: https://nodejs.org/
corepack enable && corepack prepare pnpm@9.15.0 --activate

pnpm install
cd apps/web && DEMO_MODE=true pnpm dev
```

Open **http://localhost:3000** — 5 sample foods (banana, spinach, chicken, salmon, apple).

## Full stack (Postgres + Redis + Meilisearch)

```bash
docker compose up -d
cp .env.example .env
pnpm db:push && pnpm db:seed

cd apps/worker && pip install -r requirements.txt
python -m src.fdc_ingest --file data/sample_sr_legacy.json
python -m src.foodb_ingest
python -m src.meilisearch_index

# Turn off demo mode in apps/web/.env.local: DEMO_MODE=false
pnpm dev
```

## Deploy

Connect repo to [Vercel](https://vercel.com): root `apps/web`, add env vars from `.env.example`.
