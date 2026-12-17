# Fadhil Football Lab — Performance & Scouting Intelligence

[![CI Build & Integrity](https://github.com/clayonzev/fadhil-football-analytics-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/clayonzev/fadhil-football-analytics-studio/actions/workflows/ci.yml)
![Data Source: Hudl StatsBomb Open Data](https://img.shields.io/badge/Event%20Data-Hudl%20StatsBomb%20Euro%202024-10B981)
![Stack: React 19 + Vite + Recharts](https://img.shields.io/badge/Stack-React%2019%20%C2%B7%20Vite%20%C2%B7%20Recharts-D4AF6A)
![License: MIT](https://img.shields.io/badge/License-MIT-blue)

An end-to-end **Football Performance Analytics & Player Scouting Platform** built by **Fadhil Afif** (*S.Pd Sport Physical Coaching, UPI GPA 3.90 · IISMA Exchange, University of Twente*). Designed to bridge applied strength & conditioning, Matchday microcycle load monitoring, and real public event-data scouting with strict scientific guardrails.

---

## Data Provenance & Scientific Architecture

This repository enforces a **strict two-layer data provenance boundary** (no fabricated medical metrics are ever attributed to real players):

| Layer | Data Source | Scope | Reproducibility |
| :--- | :--- | :--- | :--- |
| **1. Real Match Event & Scouting Layer** | **[Hudl StatsBomb Open Data](https://github.com/statsbomb/open-data)** (`competition_id=55`, `season_id=282`) | **UEFA Euro 2024** — all **51 matches**, **187,924 events**, **166 qualified outfield players** (`≥ 270 min`), 11 featured international profiles across `CB`, `FB`, `CM`, `W`, `ST`. | Run `npm run etl:statsbomb` (`pipeline/build_statsbomb_dataset.mjs`) |
| **2. Positional Physical Benchmarks & S&C Lab** | Peer-reviewed sport-science literature (FIFA Training Centre, Di Salvo 2007, Rampinini 2007, Bradley 2009, Bangsbo 2008, Buchheit 2010, Haugen 2014, Opar 2015, Timmins 2016, Nimphius 2016, Comfort 2019, Turner 2019) | Position-specific **Core (2× weight)** vs **Supporting (1× weight)** physical test components, Pro vs U19/U21 Academy corridors, paired with a de-identified Club S&C template cohort + strict local UTF-8 CSV uploader. | Run `npm run verify` (`pipeline/verify_integrity.mjs`) |

---

## Core Modules

1. **Squad Hub (Interactive 4-3-3 Formation Pitch)** — Click any outfield position node (`CB`, `FB/WB`, `CM`, `W`, `ST`) to inspect Role-Fit Index, Senior Pro vs U19/U21 Academy status, and FIFA Training Centre positional GPS demands.
2. **Real UEFA Euro 2024 Player Scouting & Comparison Lab** — Powered directly by `src/data/statsbombEuro2024.json`:
   - 4-layer `105×68m` scouting pitch (*Real Touch Heatmap*, *Real Top-xT Progressive Carries & Passes*, *Real Pressure Clusters*, *Real Non-Penalty `statsbomb_xg` Shot Map*).
   - Empirical Euro 2024 positional percentiles (computed across all 166 qualified players `≥ 270 min`).
   - Head-to-head player comparison (e.g., Lamine Yamal vs Bukayo Saka, Rodri vs Fabián Ruiz, Aymeric Laporte vs William Saliba, Marc Cucurella vs Jules Koundé, Harry Kane vs Cody Gakpo) + Physical-to-Tactical Demand Bridge + 1-click Markdown Scouting Report export.
3. **Position-Specific S&C Testing & Benchmark Lab** — 8-test football battery (`10 m Sprint`, `30 m Sprint`, `505 COD` + auto-computed **COD Deficit**, `CMJ`, `IMTP Peak Force`, `Yo-Yo IR1`, `30-15 IFT`, `NordBord Eccentric Hamstring`) prioritized by position (`Core` vs `Supporting` + supporting physiological determinants), shaded positional benchmark corridors, `±TE/SWC` noise envelopes, zero unit-pooling, and strict 5-column UTF-8 CSV ingestion (`date,athlete_id,test,value,unit`).
4. **Matchday Microcycle (`MD-4 → MD+2`) & NordBord Screening Lab** — EWMA Acute (7d) vs Chronic (28d) ACWR, Monotony & Strain, interactive 7-day Matchday Microcycle Simulator, NordBord bilateral eccentric hamstring strength & asymmetry calculator, football ROM screen, and non-diagnostic stop/referral guardrails.
5. **Analyst Dossier & Official Reference Library** — Full candidate CV, normative reference matrix, and clickable primary literature citations.

---

## Position-Specific Physical Components Matrix (Senior Pro Reference)

| Position | Core Test Components (2× Weight) | Supporting Determinants | FIFA Match Dist / HSR (>20 km/h) |
| :--- | :--- | :--- | :--- |
| **CB** | `CMJ (40–46 cm)`, `IMTP (42–49 N/kg)`, `10 m (1.70–1.78 s)`, `505 COD (2.24–2.34 s)` | Penultimate foot braking, aerial takeoff impulse, NordBord recovery resilience | `9.8–10.5 km` / `450–680 m` |
| **FB / WB** | `30 m (3.80–4.00 s)`, `30-15 IFT (20.0–21.5 km/h)`, `Yo-Yo IR1 (2100–2450 m)`, `NordBord (350–450 N)`, `10 m (1.60–1.70 s)` | Anaerobic Speed Reserve (ASR), late-swing eccentric protection, ankle WBLT | `11.2–12.5 km` / `780–1080 m` |
| **CM / DM** | `Yo-Yo IR1 (2200–2600 m)`, `30-15 IFT (20.0–21.5 km/h)`, `505 COD (2.16–2.26 s)`, `10 m (1.68–1.75 s)` | Lactate clearance / MAS, 360° thoracic scanning, central duel IMTP braking | `11.5–13.0 km` / `680–950 m` |
| **W** | `10 m (1.60–1.70 s)`, `30 m (3.80–4.00 s)`, `505 COD (2.10–2.20 s)`, `NordBord (350–445 N)` | Horizontal Force-Velocity profile, COD Deficit (`505 − 10 m`), unilateral ankle symmetry | `11.6–13.1 km` / `860–1180 m` |
| **ST** | `10 m (1.62–1.72 s)`, `CMJ (42–48 cm)`, `IMTP (41–48 N/kg)`, `30 m (3.85–4.05 s)` | Back-to-goal hold-up force, pre-shot deceleration, run-in-behind eccentric protection | `9.5–11.0 km` / `620–880 m` |

---

## Local Setup & Reproducibility

```bash
git clone https://github.com/clayonzev/fadhil-football-analytics-studio.git
cd fadhil-football-analytics-studio
npm install

# (Optional) Re-fetch & re-aggregate all 51 UEFA Euro 2024 matches from Hudl StatsBomb Open Data
npm run etl:statsbomb

# Verify dataset integrity, positional benchmark math, and strict CSV guards
npm run verify

# Build & launch local studio server on http://127.0.0.1:5174/
npm run build
npm start
```

---

## Attribution & Contact

- **Match Event Data:** Data provided by **Hudl StatsBomb Open Data** ([github.com/statsbomb/open-data](https://github.com/statsbomb/open-data)) under the StatsBomb Public Data License.
- **Author:** Fadhil Afif · [LinkedIn](https://linkedin.com/in/fadhil-afif) · `afif7145@gmail.com`
