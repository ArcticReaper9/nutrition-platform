# NutriSpectrum

Comprehensive nutrition intelligence platform — full-spectrum food composition with USDA FoodData Central, FooDB compounds, research exports, and AI assistant.

## Stack

- **Web**: Next.js 15, React 19, Tailwind, TanStack Query/Table, Zustand
- **DB**: PostgreSQL 16 + pgvector (Drizzle ORM)
- **Search**: Meilisearch
- **Cache**: Redis
- **ETL**: Python workers (FDC bulk ingest, FooDB, search indexing)

## Quick start

```bash
# Infrastructure
docker compose up -d

# Install & setup
cp .env.example .env
pnpm install
pnpm db:push
pnpm db:seed

# Optional: ingest sample FDC + FooDB + index search
cd apps/worker && pip install -r requirements.txt
python -m src.fdc_ingest --file data/sample_sr_legacy.json
python -m src.foodb_ingest
python -m src.meilisearch_index

# Dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## FDC bulk data

Download JSON from [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets) and place in `data/fdc/`:

```bash
python -m src.fdc_ingest --dir ../../data/fdc
python -m src.fdc_ingest --dir ../../data/fdc --branded  # large, optional
```

## Features (Phase 1)

- Food search with facets (category, data type, compounds, potassium)
- Food detail: customizable panels, serving calculator, density modes
- Research Mode: raw tables, CSV/JSON/TSV export, FDC citations
- Compare workspace (2–8 foods, diff highlighting)
- AI Nutrition Assistant (RAG + tools; requires OPENAI_API_KEY)
- Medical Mode UI stub (full rules in Phase 2)

## Phase 2 roadmap

See [docs/PHASE2.md](docs/PHASE2.md).

## License & attribution

- USDA FoodData Central: CC0 — cite [fdc.nal.usda.gov](https://fdc.nal.usda.gov/)
- FooDB: attribute [foodb.ca](https://foodb.ca/)
