# FASE Lab — Football Analytics & Sports Science

*Fadhil · Analytics · Science · Edge* (formerly Fadhil Football Analytics Studio)

**Live Demo:** https://apipadil.github.io/fadhil-football-analytics-studio/

[![CI Build & Verify](https://github.com/apipadil/fadhil-football-analytics-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/apipadil/fadhil-football-analytics-studio/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/apipadil/fadhil-football-analytics-studio/actions/workflows/deploy.yml/badge.svg)](https://github.com/apipadil/fadhil-football-analytics-studio/actions/workflows/deploy.yml)
![Data: Hudl StatsBomb Open Data](https://img.shields.io/badge/Data-Hudl%20StatsBomb%20Euro%202024-2DA46F)
![Stack: React 19 + Vite + Recharts](https://img.shields.io/badge/Stack-React%2019%20%C2%B7%20Vite%206%20%C2%B7%20Recharts-374151)

Football performance analytics and recruitment scouting application built by **Fadhil Afif, S.Or.** (*Bachelor of Sport / B.Sp. in Sport Physical Coaching, UPI GPA 3.90/4.00 · IISMA Exchange Scholar, University of Twente*). Converts public UEFA Euro 2024 event streams and peer-reviewed physical testing norms into decision-ready scouting briefs, role rankings, and load monitoring workflows.

---

## Core Capabilities

### 1. UEFA Euro 2024 166-Outfield + 29-Goalkeeper Screener & On-Demand Event Pitch
- Built directly from **Hudl StatsBomb Open Data** (`competition_id=55`, `season_id=282`): **51 matches**, **187,924 events**, all **166 qualified outfield players (`>= 270 minutes`)**, and all **29 Euro 2024 Goalkeepers** (`21 >= 270 min`) with strictly isolated GK-vs-GK rankings (`Save %`, `Saves/SoT`, `xG Faced`, `xG Prevented`, `Claims/Punches`, `Sweeper Actions`, `Pass %`, `Long Pass %`).
- Filter by position (`GK`, `CB`, `FB`, `CM`, `W`, `ST`), nation (`24 teams`), minutes, `xT/90`, `npXG/90`, and under-pressure pass retention (`Press Res %`), with 1-click loading of **any of the 195 players** into Head-to-Head Comparison and 4-layer `105×68m` Event Pitch inspection (dedicated GK layers: Distribution, GK Actions, Sweeper, Touch Map — lazy-fetched per player from `public/data/events/<id>.json` with in-memory caching).

### 2. Decision Intelligence Layer (`src/utils/scoutingIntelligence.js`)
- **17 Tactical Role Fit Presets (`0–100` score across all 6 positions):** 14 outfield presets (`CB`, `FB`, `CM`, `W`, `ST`) plus 3 dedicated Goalkeeper presets (`Shot-Stopper GK`, `Sweeper-Keeper`, `Ball-Playing GK`) — explicit metric weights benchmarked empirically against each role-eligible Euro 2024 cohort (with 1-click toggle between eligible positions and out-of-position full-pool evaluation).
- **Sample Confidence Badge (`Low / Medium / High`):** Transparent tournament sample grading (`270–359 min`: Low, `360–494 min`: Medium, `>= 495 min`: High) paired with exact `90s` played (`minutes / 90`).
- **Top 3 Similar Players (1-click `Compare`):** Standardized per-90 z-distance across tactically compatible positions (`Same Position` or `Adjacent Roles`), displaying real per-90 shared strengths, largest stylistic trade-off, and instant transfer into `Player B`.
- **Cross-Position Comparison & Deterministic Scouting Verdict:** Re-ranks Player B empirically against Player A's positional cohort for apples-to-apples cross-position comparisons; generates truthful exact cohort-ranked (`Rank #X of N`) `Key Strengths`, `Watch-Out & Risk`, and `Tactical Fit`, plus 1-click plain-text copy and `.md` export.
- **1-Page A4 Printable Scouting Brief:** Clean `@media print` A4 portrait stylesheet hiding sidebar navigation and interactive controls for PDF export from both **Player Scouting** and **Analyst Profile**.

---

## Interface Previews

### Decision Intelligence & UEFA Euro 2024 Role Fit Screener
![Scouting Verdict, Top 3 Similar Players, and Role Fit Screener](docs/screenshots/scouting-screener.png)

### 1-Page A4 Scouting Brief & Positional Reference Matrix
![1-Page A4 Scouting Brief and Positional Normative Matrix](docs/screenshots/a4-scouting-brief.png)

---

## Data Transparency & 100% Real-Data Policy

This application enforces a strict **100% Real-Data Policy (Zero Dummy / Zero Simulated / Zero Fallback Benchmark Values)** — every figure rendered in the UI comes strictly from verified public open datasets or local athlete files imported by the user.

| Application Tabs | Data Classification | Source & Scope |
| :--- | :--- | :--- |
| **Player Scouting, Squad Overview & A4 Brief** (`PlayerScoutingStudio`, `TournamentScreener`, `OverviewView`, `DossierView`) | **Real Public Event Data** | **Hudl StatsBomb Open Data** — UEFA Euro 2024 (`51 matches`, `187,924 events`, `166 qualified outfield players >= 270 min` + `29 Goalkeepers` with isolated GK rankings), on-demand per-player Event Pitch JSONs (`195 files` in `public/data/events/<id>.json`), and dynamic 11-player 5-formation switcher (`4-3-3`, `4-2-3-1`, `3-5-2`, `3-4-3`, `4-4-2` incl. `GK` slot), reproducible via `npm run etl:statsbomb` & `npm run etl:statsbomb:gk`. |
| **Physical & Off-Ball (SkillCorner)** (`SkillCornerLab`) | **Real Public Tracking Data** | **SkillCorner Open Data** — Australia A-League Men 2024/25 (`406 player-role profiles`, `385 with Off-Ball Runs`, `13 clubs`), lazy-loaded from `public/data/skillcorner/aleague_2024_2025.json` (`PSV99`, `HSR`, `Sprint Distance`, `Total Distance`, `Off-Ball Runs/30m TIP`), reproducible via `npm run etl:skillcorner`. |
| **Coach Lab (CSV Import)** (`CoachLab`) | **100% Client-Side Real Athlete Data** | Dedicated coaching utility at the bottom of navigation for **NordBord hamstring screening & Physical Testing**. Features drag-and-drop `.csv`/`.json` upload (100% local in browser), blank **Download CSV Template** (`player_name,date,left_hamstring_n,right_hamstring_n,asymmetry_pct,cmj_cm`), automatic L/R asymmetry math, squad averages, and clinical **`>15%` asymmetry alert flags**—zero dummy or placeholder numbers before upload. |

---

## Architecture, Performance & Verification

- **Frontend Stack:** React 19, Vite 6, Tailwind CSS 4, Recharts, `lucide-react`.
- **Code-Splitting & Chunk Budget:** Route-level `React.lazy` (including `SkillCornerLab` and deferred modals/drawer) plus `manualChunks` (`vite.config.js`) keeping every production JS chunk `< 500 KiB` (15 chunks, entry `91.85 KiB`, largest `418.27 KiB`), with SkillCorner tracking JSON and 166 per-player Event Pitch JSONs lazy-fetched on demand and cached in memory.
- **Automated Integrity & Unit Tests (`npm run verify`):** Validates StatsBomb dataset schema (`51 matches`, `166 screenerPlayers`), deduplicated cohort `SWC`/`MDC95` math, gapless EWMA ACWR risk bands and peak-microcycle simulation, strict CSV duplicate/unit guards, screener filtering/sorting, role-eligible cohort scoring, cross-position similarity guards, and truthful plain-English cohort-ranked verdicts.
- **CI/CD Pipeline:** Every push to `main` runs `ci.yml` (integrity tests + production build + chunk budget gate) and deploys automatically to GitHub Pages via `deploy.yml`.

---

## Local Setup & Commands

```bash
git clone https://github.com/apipadil/fadhil-football-analytics-studio.git
cd fadhil-football-analytics-studio
npm install

# Run integrity, screener, and scouting intelligence tests
npm run verify

# Build production bundle and verify JS chunk budget (< 500 KiB)
npm run build
npm run verify:chunks

# Launch local studio server at http://127.0.0.1:5174/
npm start

# (Optional) Re-aggregate all 51 UEFA Euro 2024 matches from Hudl StatsBomb Open Data
npm run etl:statsbomb
```

---

## Related Open-Source Portfolio

- **[Performance-Lab](https://github.com/apipadil/performance-lab):** Local-first Python & Streamlit physical testing platform applying reliability statistics (`SEM`, `MDC95`, `SWC`, empirical `TE/ICC`, `Hedges' gz`, `Spearman's ρ`) with automated PDF/DOCX/PPTX/XLSX athlete reports and 161 pytest checks under GitHub Actions CI.
- **[Mobility Assessment Automation](https://github.com/apipadil/mobility-assessment-automation):** Schema-validated Google Apps Script (ES6) clinical mobility screening ETL with idempotent duplicate prevention and bilateral before/after delta tracking.
- **[Amsterdam PM10 Air Quality Spatial Analysis](https://github.com/apipadil/amsterdam-air-quality-gis):** University of Twente (Faculty of ITC) spatial environmental health analysis using QGIS interpolation and Python WHO/EEA threshold benchmarking.

---

## Attribution & Contact

- **Public Event Data:** Provided by **Hudl StatsBomb Open Data** ([github.com/statsbomb/open-data](https://github.com/statsbomb/open-data)) under the StatsBomb Public Data License.
- **Author:** Fadhil Afif, S.Or. (B.Sp.) · [LinkedIn](https://linkedin.com/in/fadhil-afif) · `afif7145@gmail.com`
