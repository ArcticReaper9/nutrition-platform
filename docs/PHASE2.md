# Phase 2 Roadmap

## Medical Mode

Condition profiles with rule engine over nutrients and derived scores:

| Profile | Key nutrients / scores |
|---------|------------------------|
| Cardiovascular | Na, saturated fat, trans fat, K, fiber |
| Diabetes | Total carbs, sugars, fiber, GI/GL (when licensed) |
| CKD | K, P, Na, protein |
| Gout | Purines |
| Anemia | Iron, vitamin C, B12, folate |
| IBS | FODMAP tier |
| PCOS | GI, inflammatory index, glycemic load |
| Cancer support | Antioxidants, processed meat markers (informational) |

Implementation: JSON rule sets in `packages/shared/src/medical-rules.ts`, traffic-light UI, printable summaries with disclaimer.

## Glycemic data

- **Source**: Sydney University GI database (license required for redistribution), AJCN 2021 international tables
- **Import**: CSV pipeline → `derived_scores` table
- **Fields**: GI, GL, insulin index, serving size used in testing

## Regional food databases

| Region | Source | Integration |
|--------|--------|-------------|
| India | IFCT 2017, INDB | PDF/CSV extract, recipe entities (idli, dosa, millets) |
| Middle East | EuroFIR (Iran, Iraq, Kuwait) | FoodEXplorer export |
| Europe | EuroFIR national FCDBs | Harmonized component mapping |
| East Asia | Country FCDBs via EuroFIR/Japanese FCDB | Crosswalk to canonical foods |

## Open Food Facts

- Barcode lookup API
- Allergen tags, NOVA classification
- Branded product matching to FDC where possible

## Derived scores pipeline

- Inflammatory index (weighted fatty acids + antioxidants)
- Nutrient density (ANDI-style or custom)
- FODMAP, histamine, purines (literature-curated)
- Satiety index (where data exists)

## Nutrient interactions

- Curated graph: iron ↔ calcium, vitamin C ↔ iron, etc.
- NIH ODS fact sheet links
- Evidence grades (A/B/C)

## Infrastructure

- Public REST API with API keys
- Auth (Clerk) for saved layouts, meals, recipes
- i18n: Hindi, Arabic, Chinese for regional foods
