"""
Index foods from PostgreSQL into Meilisearch for fast faceted search.
"""

from __future__ import annotations

import os
import sys

import meilisearch
from dotenv import load_dotenv

from .db import get_conn

load_dotenv()

INDEX_NAME = "foods"
MEILI_HOST = os.getenv("MEILISEARCH_HOST", "http://localhost:7700")
MEILI_KEY = os.getenv("MEILISEARCH_API_KEY", "")


def build_documents(cur) -> list[dict]:
    cur.execute(
        """
        SELECT f.id, f.slug, f.canonical_name, f.food_category, f.brand_owner,
               f.fdc_id, f.fdc_data_type, f.primary_source, f.has_compounds,
               f.data_types, f.has_amino_acids, f.has_fatty_acids,
               COALESCE(MAX(CASE WHEN n.usda_nutrient_id = 1008 THEN o.amount END), 0) as energy,
               COALESCE(MAX(CASE WHEN n.usda_nutrient_id = 1003 THEN o.amount END), 0) as protein,
               COALESCE(MAX(CASE WHEN n.usda_nutrient_id = 1092 THEN o.amount END), 0) as potassium
        FROM foods f
        LEFT JOIN nutrient_observations o ON o.food_id = f.id
        LEFT JOIN nutrients n ON n.id = o.nutrient_id
        GROUP BY f.id
        """
    )
    docs = []
    for row in cur.fetchall():
        docs.append(
            {
                "id": str(row[0]),
                "slug": row[1],
                "canonicalName": row[2],
                "foodCategory": row[3],
                "brandOwner": row[4],
                "fdcId": row[5],
                "fdcDataType": row[6],
                "primarySource": row[7],
                "hasCompounds": row[8],
                "dataTypes": row[9] or [],
                "hasAminoAcids": row[10],
                "hasFattyAcids": row[11],
                "energy": row[12],
                "protein": row[13],
                "potassium": row[14],
            }
        )
    return docs


def main():
    conn = get_conn()
    cur = conn.cursor()
    docs = build_documents(cur)
    cur.close()
    conn.close()

    if not docs:
        print("No foods to index. Run db:seed or fdc_ingest first.")
        sys.exit(0)

    client = meilisearch.Client(MEILI_HOST, MEILI_KEY or None)
    try:
        client.delete_index(INDEX_NAME)
    except Exception:
        pass
    client.create_index(INDEX_NAME, {"primaryKey": "id"})
    index = client.index(INDEX_NAME)
    index.update_filterable_attributes(
        [
            "foodCategory",
            "fdcDataType",
            "primarySource",
            "hasCompounds",
            "hasAminoAcids",
            "hasFattyAcids",
            "dataTypes",
        ]
    )
    index.update_sortable_attributes(["energy", "protein", "potassium", "canonicalName"])
    index.update_searchable_attributes(["canonicalName", "foodCategory", "brandOwner", "slug"])
    task = index.add_documents(docs)
    print(f"Indexed {len(docs)} foods. Task: {task.task_uid}")


if __name__ == "__main__":
    main()
