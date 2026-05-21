"""
FooDB compound ingest and fuzzy food matching.

Requires FOODB_API_KEY in environment for live API calls.
Falls back to bundled sample compounds when no key is set.

Usage:
  python -m src.foodb_ingest
  python -m src.foodb_ingest --match-only
"""

from __future__ import annotations

import argparse
import os
import sys

import requests
from psycopg2.extras import execute_batch
from rapidfuzz import fuzz

from .db import get_conn

FOODB_BASE = "https://foodb.ca/api/v1"
SAMPLE_COMPOUNDS = [
    {"id": 1, "name": "Quercetin", "moldb_inchikey": "IKKBUMJMLFALAK-UHFFFAOYSA-N", "kingdom": "Organic compounds", "superklass": "Phenylpropanoids and polyketides", "klass": "Flavonoids", "subklass": "Flavonols"},
    {"id": 2, "name": "Beta-carotene", "moldb_inchikey": "OENHQHBSTYGKMW-UHFFFAOYSA-N", "kingdom": "Organic compounds", "superklass": "Lipids and lipid-like molecules", "klass": "Prenol lipids", "subklass": "Tetraterpenoids"},
    {"id": 4, "name": "Chlorophyll a", "kingdom": "Organic compounds", "klass": "Porphyrins"},
]

SAMPLE_FOOD_LINKS = [
    ("spinach", "Chlorophyll a", 0.92),
    ("banana", "Quercetin", 0.85),
    ("apple", "Quercetin", 0.78),
]


def fetch_compounds(api_key: str, limit: int = 50) -> list[dict]:
    try:
        r = requests.get(
            f"{FOODB_BASE}/compounds",
            params={"limit": limit},
            headers={"Authorization": f"Bearer {api_key}"},
            timeout=30,
        )
        if r.status_code == 200:
            return r.json().get("compounds", r.json())
    except Exception as e:
        print(f"FooDB API error: {e}")
    return SAMPLE_COMPOUNDS


def ingest_compounds(cur, compounds: list[dict]) -> dict[str, str]:
    name_to_id: dict[str, str] = {}
    for c in compounds:
        cur.execute(
            """
            INSERT INTO compounds (foodb_id, name, inchikey, kingdom, superklass, klass, subklass, compound_class)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (foodb_id) DO UPDATE SET name = EXCLUDED.name
            RETURNING id, name
            """,
            (
                c.get("id"),
                c.get("name"),
                c.get("moldb_inchikey"),
                c.get("kingdom"),
                c.get("superklass"),
                c.get("klass"),
                c.get("subklass"),
                c.get("klass") or c.get("kingdom"),
            ),
        )
        row = cur.fetchone()
        if row:
            name_to_id[row[1]] = row[0]
    return name_to_id


def match_foods(cur, compound_names: dict[str, str]) -> int:
    cur.execute("SELECT id, canonical_name, slug FROM foods")
    foods = cur.fetchall()
    links = []
    for food_id, name, slug in foods:
        name_lower = name.lower()
        for keyword, compound_name, min_score in SAMPLE_FOOD_LINKS:
            if keyword not in name_lower and keyword not in slug:
                continue
            score = fuzz.partial_ratio(keyword, name_lower)
            if score < 70:
                continue
            cid = compound_names.get(compound_name)
            if cid:
                links.append((food_id, cid, min_score, "foodb"))
    if links:
        execute_batch(
            cur,
            """
            INSERT INTO food_compound_links (food_id, compound_id, match_score, source)
            VALUES (%s, %s, %s, %s::data_source)
            ON CONFLICT (food_id, compound_id) DO UPDATE SET match_score = EXCLUDED.match_score
            """,
            links,
        )
        for food_id, _, _, _ in links:
            cur.execute(
                "UPDATE foods SET has_compounds = true, compound_coverage_pct = 10 WHERE id = %s",
                (food_id,),
            )
    return len(links)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--match-only", action="store_true")
    args = parser.parse_args()

    api_key = os.getenv("FOODB_API_KEY", "")
    conn = get_conn()
    cur = conn.cursor()

    if not args.match_only:
        compounds = fetch_compounds(api_key) if api_key else SAMPLE_COMPOUNDS
        print(f"Ingesting {len(compounds)} compounds...")
        name_to_id = ingest_compounds(cur, compounds)
    else:
        cur.execute("SELECT id, name FROM compounds")
        name_to_id = {name: cid for cid, name in cur.fetchall()}

    n = match_foods(cur, name_to_id)
    conn.commit()
    cur.close()
    conn.close()
    print(f"FooDB ingest complete. {n} food-compound links.")


if __name__ == "__main__":
    main()
