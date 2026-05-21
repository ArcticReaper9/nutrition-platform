"""
FDC bulk ingest pipeline.

Supports USDA FoodData Central JSON dumps:
- Foundation Foods
- SR Legacy
- Experimental Foods
- FNDDS (survey_fndds_food)
- Branded (run async; large volume)

Usage:
  python -m src.fdc_ingest --file /path/to/FoodData_Central_sr_legacy_food_json_2018-04.json
  python -m src.fdc_ingest --dir data/fdc
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Any

from psycopg2.extras import execute_batch

from .db import get_conn, slugify

DATA_TYPE_MAP = {
    "foundation_food": "foundation_food",
    "sr_legacy_food": "sr_legacy_food",
    "branded_food": "branded_food",
    "experimental_food": "experimental_food",
    "survey_fndds_food": "survey_fndds_food",
}

NUTRIENT_REGISTRY = {
    1008: ("208", "Energy", "kcal", "macronutrient", 2000),
    1003: ("203", "Protein", "g", "macronutrient", 50),
    1004: ("204", "Total lipid (fat)", "g", "macronutrient", 78),
    1005: ("205", "Carbohydrate, by difference", "g", "macronutrient", 275),
    1079: ("291", "Fiber, total dietary", "g", "macronutrient", 28),
    2000: ("269", "Total Sugars", "g", "macronutrient", 50),
}


def ensure_nutrients(cur) -> dict[int, str]:
    nutrient_ids: dict[int, str] = {}
    for usda_id, (num, name, unit, cat, dv) in NUTRIENT_REGISTRY.items():
        cur.execute(
            """
            INSERT INTO nutrients (usda_nutrient_id, nutrient_number, name, unit, category, daily_value, rank)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (usda_nutrient_id) DO UPDATE SET name = EXCLUDED.name
            RETURNING id
            """,
            (usda_id, num, name, unit, cat, dv, usda_id),
        )
        row = cur.fetchone()
        if row:
            nutrient_ids[usda_id] = row[0]
    return nutrient_ids


def parse_food_item(item: dict[str, Any]) -> dict[str, Any] | None:
    fdc_id = item.get("fdcId")
    if not fdc_id:
        return None
    data_type = item.get("dataType", "sr_legacy_food")
    description = item.get("description") or item.get("shortDescription") or ""
    if not description:
        return None
    category = None
    if item.get("foodCategory"):
        cat = item["foodCategory"]
        category = cat.get("description") if isinstance(cat, dict) else str(cat)
    brand = item.get("brandOwner")
    nutrients: dict[int, float] = {}
    for fn in item.get("foodNutrients") or []:
        nid = fn.get("nutrient", {}).get("id") or fn.get("nutrientId")
        amount = fn.get("amount")
        if nid and amount is not None:
            nutrients[int(nid)] = float(amount)
    return {
        "fdc_id": int(fdc_id),
        "description": description,
        "data_type": DATA_TYPE_MAP.get(data_type, data_type),
        "category": category,
        "brand": brand,
        "nutrients": nutrients,
    }


def ingest_file(path: Path, limit: int | None = None) -> int:
    conn = get_conn()
    cur = conn.cursor()
    nutrient_ids = ensure_nutrients(cur)
    count = 0

    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)

    items = data.get("FoundationFoods") or data.get("SRLegacyFoods") or data.get("BrandedFoods")
    if items is None and isinstance(data, list):
        items = data
    if items is None:
        items = data.get("Foods") or [data] if data.get("fdcId") else []

    for item in items:
        if limit and count >= limit:
            break
        parsed = parse_food_item(item)
        if not parsed:
            continue
        slug = f"{slugify(parsed['description'])}-fdc-{parsed['fdc_id']}"
        fdc_url = f"https://fdc.nal.usda.gov/fdc-app.html#/food-details/{parsed['fdc_id']}/nutrients"
        cur.execute(
            """
            INSERT INTO foods (
              slug, canonical_name, food_category, brand_owner, primary_source,
              fdc_id, fdc_url, fdc_data_type, data_types, source_records
            ) VALUES (%s,%s,%s,%s,'fdc',%s,%s,%s::fdc_data_type,%s,%s)
            ON CONFLICT (slug) DO UPDATE SET canonical_name = EXCLUDED.canonical_name
            RETURNING id
            """,
            (
                slug,
                parsed["description"],
                parsed["category"],
                parsed["brand"],
                parsed["fdc_id"],
                fdc_url,
                parsed["data_type"],
                json.dumps([parsed["data_type"]]),
                json.dumps(
                    [
                        {
                            "source": "fdc",
                            "externalId": str(parsed["fdc_id"]),
                            "dataType": parsed["data_type"],
                        }
                    ]
                ),
            ),
        )
        food_row = cur.fetchone()
        if not food_row:
            continue
        food_id = food_row[0]
        obs_batch = []
        for usda_id, amount in parsed["nutrients"].items():
            if usda_id not in nutrient_ids:
                continue
            obs_batch.append((food_id, nutrient_ids[usda_id], amount, "g", 100, "g", "calculated"))
        if obs_batch:
            execute_batch(
                cur,
                """
                INSERT INTO nutrient_observations (food_id, nutrient_id, amount, unit, per_amount, per_unit, confidence)
                VALUES (%s,%s,%s,%s,%s,%s,'calculated'::confidence_level)
                ON CONFLICT (food_id, nutrient_id) DO UPDATE SET amount = EXCLUDED.amount
                """,
                obs_batch,
            )
        count += 1
        if count % 500 == 0:
            conn.commit()
            print(f"  ingested {count} foods from {path.name}")

    conn.commit()
    cur.close()
    conn.close()
    return count


def main():
    parser = argparse.ArgumentParser(description="Ingest FDC JSON dumps")
    parser.add_argument("--file", type=Path, help="Single JSON file")
    parser.add_argument("--dir", type=Path, help="Directory of JSON files")
    parser.add_argument("--limit", type=int, default=None)
    parser.add_argument("--branded", action="store_true", help="Include branded (large)")
    args = parser.parse_args()

    files: list[Path] = []
    if args.file:
        files.append(args.file)
    if args.dir:
        for p in sorted(args.dir.glob("*.json")):
            if "branded" in p.name.lower() and not args.branded:
                print(f"Skipping branded file (use --branded): {p.name}")
                continue
            files.append(p)

    if not files:
        sample = Path(__file__).parent.parent / "data" / "sample_sr_legacy.json"
        if sample.exists():
            files = [sample]
        else:
            print("No input files. Place FDC JSON in data/fdc/ or pass --file.")
            print("Download: https://fdc.nal.usda.gov/download-datasets")
            sys.exit(0)

    total = 0
    for f in files:
        print(f"Ingesting {f}...")
        total += ingest_file(f, args.limit)
    print(f"Done. Total foods processed: {total}")


if __name__ == "__main__":
    main()
