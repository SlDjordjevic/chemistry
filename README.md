# ⚗️ Chemistry — Periodni Sistem & Kombinovanje Jedinjenja

Web aplikacija za interaktivno istraživanje periodnog sistema i step-by-step kombinovanje hemijskih jedinjenja.

## Stack

| Sloj      | Tehnologija                                  |
|-----------|----------------------------------------------|
| Backend   | FastAPI + psycopg2 (native SQL) + Python 3.10+|
| Baza      | PostgreSQL 14+ (JSONB GIN indeks)            |
| Frontend  | React 18 + Vite + React Router               |

## Kratak opis komponenti

### 1) Baza podataka (`db/` + `data/`)
- **Engine:** PostgreSQL 14+
- **Schema:** `db/schema.sql` (tabele `elements`, `compounds`, `compound_images`)
- **Indeksi:** `db/indexes.sql` (ukljucujuci JSONB/GiN za brze upite nad `composition`)
- **Seed podaci:** `db/seed.py` + `data/elements.json` i `data/compounds.json`
- **Svrha:** centralni izvor podataka o elementima i jedinjenjima koje koriste API i frontend.

### 2) Backend API (`backend/`)
- **Framework:** FastAPI (`backend/main.py`)
- **DB pristup:** `psycopg2` preko `backend/app/db/connection.py`
- **Slojevi:**
  - `backend/app/routes/` - HTTP rute (`/elements`, `/compounds`, `/reactions`)
  - `backend/app/repositories/` - native SQL upiti
  - `backend/app/schemas/` - Pydantic modeli
- **Svrha:** poslovna logika za pretragu i kombinovanje jedinjenja, i izlaganje podataka frontend-u.

### 3) Frontend aplikacija (`frontend/`)
- **Framework:** React + Vite
- **Routing:** React Router (`src/App.jsx`)
- **API klijent:** `src/utils/api.js` (koristi `VITE_API_URL`)
- **Glavne stranice:**
  - `PeriodicTablePage.jsx` - periodni sistem
  - `CompoundSearchPage.jsx` - pretraga jedinjenja
  - `CompoundDetailPage.jsx` - detalji jedinjenja
- **Svrha:** korisnicki interfejs za istrazivanje elemenata i pravljenje jedinjenja kroz wizard.

## Deploy komponenti (serveri)

### Frontend server
- U projektu postoji `frontend/vercel.json`, sto pokazuje da je frontend pripremljen za **Vercel** (SPA rewrite na `index.html`).
- Produkcioni build se generise komandom `npm run build` u `frontend/`.

### Backend server
- Backend je FastAPI aplikacija i pokrece se preko `uvicorn` (`uvicorn main:app --reload --port 8000`).
- U repozitorijumu trenutno nema posebnog deploy-manifesta za backend (npr. `Dockerfile`, `render.yaml`, `Procfile`), pa backend moze da se hostuje na standardnim Python serverima (VM, PaaS, container) uz isti entrypoint.

### Database server
- Aplikacija koristi PostgreSQL.
- U konfiguraciji je predvidjen eksterni PostgreSQL endpoint (Neon), pa baza moze da bude odvojena kao managed DB servis.

---

## Pokretanje

### 1. Baza podataka

```bash
# Kreirajte bazu
psql -U postgres -c "CREATE DATABASE chemistry;"

# Primenite šemu i indekse
psql -U postgres -d chemistry -f db/schema.sql
psql -U postgres -d chemistry -f db/indexes.sql
```

### 2. Backend — seed podataka i start

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt

# Seed — inicijalno punjenje podataka (jednom)
cd ..
python db/seed.py

# Start API servera
cd backend
uvicorn main:app --reload --port 8000
```

API dokumentacija: http://localhost:8000/docs

### 2.5 API smoke test (quick verification)

```bash
cd C:\Coding\testing\chemistry
backend\venv\Scripts\python scripts\api_smoke_test.py
```

Ako je sve ispravno, dobićete `SMOKE TEST PASSED`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

---

## Arhitektura

```
chemistry/
├── .env                         ← DB konfiguracija
├── db/
│   ├── schema.sql               ← Tabele: elements, compounds, compound_images
│   ├── indexes.sql              ← GIN + B-tree indeksi
│   └── seed.py                  ← Seed script
├── data/
│   ├── elements.json            ← 118 elemenata sa svim podacima
│   ├── compounds.json           ← Jedinstvena baza jedinjenja (sa school metadata)
│   ├── compounds_school.json    ← Legacy izvor (opciono, za import skriptu)
│   ├── compounds_priority_zero.json ← Dopuna za elemente sa 0 jedinjenja
│   └── element_coverage_exceptions.json ← Izuzeci za target pokrivenosti
├── backend/
│   ├── main.py                  ← FastAPI app
│   └── app/
│       ├── db/connection.py     ← psycopg2 konekcija
│       ├── repositories/        ← Native SQL upiti
│       │   ├── element_repo.py
│       │   ├── compound_repo.py
│       │   └── reaction_repo.py ← JSONB @> upiti za wizard
│       ├── routes/              ← FastAPI rute
│       └── schemas/             ← Pydantic modeli
└── frontend/
    └── src/
        ├── pages/
        │   ├── PeriodicTablePage.jsx   ← Periodni sistem (CSS Grid)
        │   ├── CompoundDetailPage.jsx  ← Detalji jedinjenja
        │   └── CompoundSearchPage.jsx  ← Pretraga + filteri
        └── components/
            ├── ElementCard.jsx
            ├── ElementDetailPanel.jsx  ← Sidebar sa podacima o elementu
            └── CombineWizard/          ← Step-by-step tok kombinovanja
```

## Wizard tok

1. **Kliknite na element** u periodnom sistemu → otvara se panel sa svim podacima
2. **Kliknite "Napravi jedinjenje"** → otvara se wizard
3. **Korak 1**: Unesite broj atoma odabranog elementa (npr. H → 4)
4. **Korak 2**: Periodni sistem sa označenim kompatibilnim elementima. Kliknite element (npr. C)
5. **Korak 3**: Lista mogućih broja atoma C, sa pregledom jedinjenja:
   - `1` → `CH₄` (Metan) ✓ Kompletno
   - `2` → `C₂H₄` (Etilen) ✓ Kompletno
6. **Rezultat**: Detalji jedinjenja, opis, slika, primena, Wikipedia link

## SQL — ključni upit (reaction_repo.py)

```sql
-- Za datu parcijalnu kompoziciju {"H":4} i element "C",
-- vrati sve moguće atom-count-ove sa preview jedinjenjima:
SELECT
    (composition->>'C')::int  AS atom_count,
    id, formula, name, name_sr, confidence_level, molar_mass,
    (SELECT count(*) FROM jsonb_object_keys(composition)) =
    (SELECT count(*) FROM jsonb_object_keys('{"H":4}'::jsonb)) + 1
    AS is_complete
FROM compounds
WHERE composition @> '{"H":4}'::jsonb   -- GIN indexed!
  AND composition ? 'C'
ORDER BY atom_count, formula;
```

## Jedinjenja — format baze

```json
{
  "formula": "H2O",
  "name_sr": "Voda",
  "composition": {"H": 2, "O": 1},
  "confidence_level": "confirmed",
  "confidence_source": "experimental",
  "description": "...",
  "uses": "...",
  "wikipedia_url": "https://en.wikipedia.org/wiki/Water"
}
```

## Napomena o dataset-u jedinjenja

Primarni fajl koji aplikacija koristi je:
- `data/compounds.json`

Svako jedinjenje može imati dodatno polje:
- `school_level` (`Osnovni` | `Srednji` | `Visi nivoi`, podrazumevano `Visi nivoi`)

Ako želite automatsko objedinjavanje/širenje iz legacy izvora:

```bash
cd C:\Coding\testing\chemistry
backend\venv\Scripts\python scripts\unify_and_expand_compounds.py
backend\venv\Scripts\python db\seed.py
```

Ako već imate postojeću bazu, primenite i migraciju za školska polja:

```bash
cd C:\Coding\testing\chemistry
psql -U postgres -d chemistry -f db/migrate_add_school_columns.sql
```

## Skolska pokrivenost jedinjenja (min 5 po elementu)

Definisan je cilj: **minimum 5 najpoznatijih jedinjenja po elementu**, gde je to realno.

Override izuzeci (plemeniti gasovi, radioaktivni/superteški elementi) se nalaze u:
- `data/element_coverage_exceptions.json`

Izveštaj pokrivenosti i backlog se generiše komand om:

```bash
cd C:\Coding\testing\chemistry
backend\venv\Scripts\python scripts\school_coverage_report.py
```

Rezultat:
- sažetak u terminalu
- detaljan backlog u `data/school_coverage_backlog.json`
