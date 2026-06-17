-- Chemistry Web App - Database Schema
-- Run: psql -U postgres -c "CREATE DATABASE chemistry;" then psql -U postgres -d chemistry -f schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ENUM types
CREATE TYPE confidence_level_enum AS ENUM ('confirmed', 'theoretical');
CREATE TYPE state_enum AS ENUM ('solid', 'liquid', 'gas', 'plasma', 'unknown');
CREATE TYPE occurrence_enum AS ENUM ('primordial', 'synthetic', 'decay');

-- Elements table
CREATE TABLE IF NOT EXISTS elements (
    id                     SERIAL PRIMARY KEY,
    atomic_number          INTEGER UNIQUE NOT NULL,
    symbol                 VARCHAR(3) UNIQUE NOT NULL,
    name                   VARCHAR(100) NOT NULL,
    name_sr                VARCHAR(100) NOT NULL,
    atomic_weight          DOUBLE PRECISION,
    "group"                INTEGER,         -- 1-18, NULL for lanthanides/actinides
    period                 INTEGER NOT NULL, -- 1-7
    category               VARCHAR(50) NOT NULL,
    protons                INTEGER NOT NULL,
    electrons              INTEGER NOT NULL,
    neutrons               INTEGER,          -- most common isotope
    electron_shells        INTEGER[] NOT NULL,
    electron_configuration VARCHAR(100),
    valence_electrons      INTEGER,
    oxidation_states       TEXT[],
    electronegativity      DOUBLE PRECISION,
    atomic_radius_pm       INTEGER,
    melting_point_k        DOUBLE PRECISION,
    boiling_point_k        DOUBLE PRECISION,
    density_g_cm3          DOUBLE PRECISION,
    state_at_stp           state_enum NOT NULL DEFAULT 'solid',
    occurrence             occurrence_enum NOT NULL DEFAULT 'primordial',
    description            TEXT,
    properties             JSONB DEFAULT '{}',
    wikipedia_url          TEXT,
    color_hex              VARCHAR(7) NOT NULL DEFAULT '#cccccc',
    grid_row               INTEGER NOT NULL,
    grid_col               INTEGER NOT NULL,
    created_at             TIMESTAMPTZ DEFAULT NOW()
);

-- Compounds table
CREATE TABLE IF NOT EXISTS compounds (
    id                SERIAL PRIMARY KEY,
    formula           VARCHAR(200) UNIQUE NOT NULL,
    name              VARCHAR(300) NOT NULL,
    name_sr           VARCHAR(300),
    composition       JSONB NOT NULL,   -- {"H": 2, "O": 1}
    description       TEXT,
    uses              TEXT,
    structure_description TEXT,
    state_at_stp      state_enum DEFAULT 'solid',
    color             VARCHAR(100),
    melting_point_k   DOUBLE PRECISION,
    boiling_point_k   DOUBLE PRECISION,
    molar_mass        DOUBLE PRECISION,
    school_level      VARCHAR(30) NOT NULL DEFAULT 'Visi nivoi', -- Osnovni | Srednji | Visi nivoi
    confidence_level  confidence_level_enum NOT NULL DEFAULT 'confirmed',
    confidence_source VARCHAR(200),
    wikipedia_url     TEXT,
    image_url         TEXT,
    tags              TEXT[] DEFAULT '{}',
    created_at        TIMESTAMPTZ DEFAULT NOW()
);

-- Compound images (multiple images per compound)
CREATE TABLE IF NOT EXISTS compound_images (
    id          SERIAL PRIMARY KEY,
    compound_id INTEGER NOT NULL REFERENCES compounds(id) ON DELETE CASCADE,
    url         TEXT NOT NULL,
    caption     VARCHAR(500),
    image_type  VARCHAR(50) DEFAULT 'structure', -- structure, photo, 3d
    created_at  TIMESTAMPTZ DEFAULT NOW()
);
