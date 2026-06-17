#!/usr/bin/env python3
"""
Seed script: loads elements.json and compounds.json into PostgreSQL.
Run after applying schema.sql and indexes.sql:
    psql -U postgres -c "CREATE DATABASE chemistry;"
    psql -U postgres -d chemistry -f db/schema.sql
    psql -U postgres -d chemistry -f db/indexes.sql
    python db/seed.py
"""
import os
import json
import sys
from pathlib import Path

import psycopg2
from psycopg2.extras import execute_values, Json
from dotenv import load_dotenv

# Load .env from project root
ROOT = Path(__file__).parent.parent
load_dotenv(ROOT / ".env")

DB_CONFIG = dict(
    dbname=os.getenv("DB_NAME", "chemistry"),
    user=os.getenv("DB_USER", "postgres"),
    password=os.getenv("DB_PASSWORD", "postgres"),
    host=os.getenv("DB_SERVER", "localhost"),
    port=int(os.getenv("DB_PORT", 5432)),
)

DATA_DIR = ROOT / "data"


def get_conn():
    return psycopg2.connect(**DB_CONFIG)


def seed_elements(conn):
    elements = json.loads((DATA_DIR / "elements.json").read_text(encoding="utf-8"))
    cur = conn.cursor()

    # Truncate to allow re-seeding
    cur.execute("TRUNCATE elements RESTART IDENTITY CASCADE;")

    rows = []
    for el in elements:
        rows.append((
            el["atomic_number"],
            el["symbol"],
            el["name"],
            el["name_sr"],
            el.get("atomic_weight"),
            el.get("group"),
            el["period"],
            el["category"],
            el["protons"],
            el["electrons"],
            el.get("neutrons"),
            el["electron_shells"],
            el.get("electron_configuration"),
            el.get("valence_electrons"),
            el.get("oxidation_states"),
            el.get("electronegativity"),
            el.get("atomic_radius_pm"),
            el.get("melting_point_k"),
            el.get("boiling_point_k"),
            el.get("density_g_cm3"),
            el["state_at_stp"],
            el["occurrence"],
            el.get("description"),
            Json(el.get("properties", {})),
            el.get("wikipedia_url"),
            el["color_hex"],
            el["grid_row"],
            el["grid_col"],
        ))

    execute_values(cur, """
        INSERT INTO elements (
            atomic_number, symbol, name, name_sr,
            atomic_weight, "group", period, category,
            protons, electrons, neutrons,
            electron_shells, electron_configuration, valence_electrons,
            oxidation_states, electronegativity, atomic_radius_pm,
            melting_point_k, boiling_point_k, density_g_cm3,
            state_at_stp, occurrence, description, properties,
            wikipedia_url, color_hex, grid_row, grid_col
        ) VALUES %s
    """, rows)

    conn.commit()
    print(f"  ✓ Seeded {len(rows)} elements")


def _load_json_array(path: Path) -> list:
    if not path.exists():
        return []
    return json.loads(path.read_text(encoding="utf-8"))


def _load_compounds_dataset() -> list:
    """Load unified compounds dataset from a single source file."""
    return _load_json_array(DATA_DIR / "compounds.json")


def seed_compounds(conn):
    compounds = _load_compounds_dataset()
    cur = conn.cursor()

    cur.execute("TRUNCATE compound_images RESTART IDENTITY;")
    cur.execute("TRUNCATE compounds RESTART IDENTITY CASCADE;")

    compound_rows = []
    for c in compounds:
        school_level = c.get("school_level")
        if not school_level:
            # Legacy records used boolean "school". Keep them at Srednji, default all others to Visi nivoi.
            school_level = "Srednji" if c.get("school") is True else "Visi nivoi"

        compound_rows.append((
            c["formula"],
            c["name"],
            c.get("name_sr"),
            Json(c["composition"]),
            c.get("description"),
            c.get("uses"),
            c.get("structure_description"),
            c.get("state_at_stp", "solid"),
            c.get("color"),
            c.get("melting_point_k"),
            c.get("boiling_point_k"),
            c.get("molar_mass"),
            school_level,
            c["confidence_level"],
            c.get("confidence_source"),
            c.get("wikipedia_url"),
            c.get("image_url"),
            c.get("tags", []),
        ))

    ids = execute_values(cur, """
        INSERT INTO compounds (
            formula, name, name_sr, composition,
            description, uses, structure_description,
            state_at_stp, color, melting_point_k, boiling_point_k, molar_mass,
            school_level,
            confidence_level, confidence_source,
            wikipedia_url, image_url, tags
        ) VALUES %s
        RETURNING id
    """, compound_rows, fetch=True)

    # Seed images for compounds that have image_url set
    image_rows = []
    for (compound_id,), c in zip(ids, compounds):
        if c.get("image_url"):
            image_rows.append((compound_id, c["image_url"], c.get("name"), "structure"))

    if image_rows:
        execute_values(cur, """
            INSERT INTO compound_images (compound_id, url, caption, image_type)
            VALUES %s
        """, image_rows)

    conn.commit()
    print(f"  ✓ Seeded {len(compound_rows)} compounds")
    print(f"  ✓ Seeded {len(image_rows)} compound images")


def main():
    print("Connecting to database...")
    try:
        conn = get_conn()
    except Exception as e:
        print(f"ERROR: Cannot connect to database: {e}")
        sys.exit(1)

    print("Seeding elements...")
    seed_elements(conn)

    print("Seeding compounds...")
    seed_compounds(conn)

    conn.close()
    print("\nDone! Database seeded successfully.")


if __name__ == "__main__":
    main()
