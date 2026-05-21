import os
import psycopg2
from psycopg2.extras import execute_batch
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://nutrition:nutrition@localhost:5432/nutrition"
)


def get_conn():
    return psycopg2.connect(DATABASE_URL)


def slugify(name: str) -> str:
    import re

    s = name.lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")[:200]
