# UEFA Euro 2024 166-Player Screener, Code-Splitting & GitHub Pages Deploy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:test-driven-development and superpowers:verification-before-completion to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand Fadhil Football Lab's real Hudl StatsBomb UEFA Euro 2024 scouting layer to all 166 qualified players (`>= 270 min`), split the Vite production bundle so every JS chunk is under 500 kB, and add a GitHub Pages deployment workflow compatible with repository subpaths.

**Architecture:** The ETL script (`pipeline/build_statsbomb_dataset.mjs`) emits a lightweight `screenerPlayers` array (166 players with per-90 KPIs and positional percentiles) alongside the 11 full-pitch `players` inside `src/data/statsbombEuro2024.json`. Pure filtering/sorting/comparison logic lives in `src/services/screenerUtils.js` (unit-tested in `pipeline/verify_integrity.mjs`), rendered by `src/components/TournamentScreener.jsx` inside `PlayerScoutingStudio.jsx`, while `vite.config.js` and `src/App.jsx` enforce chunk isolation (`manualChunks` + `React.lazy`) and subpath-safe builds for `.github/workflows/deploy.yml`.

**Tech Stack:** React 19, Vite 6, Tailwind CSS v4, Recharts, Lucide React, Node.js ESM ETL & verification scripts, GitHub Actions Pages.

**Spec:** Approved Option A from 2026-12-19 session brainstorming (real public UEFA Euro 2024 StatsBomb Open Data only; zero private athlete PII; no automatic `git push`).

## Global Constraints

- Data provenance: Use ONLY public Hudl StatsBomb Open Data (`UEFA Euro 2024`, competition `55`, season `282`, `>= 270 min`); never touch or include private athlete records.
- Bundle budget: Every built `.js` chunk in `dist/assets/` MUST be strictly `< 500 kB` (512,000 bytes).
- GitHub Pages compatibility: Build must work both at root (`/`) for local `studio-server.mjs` and under subpath (`/<repo-name>/`) via `VITE_BASE_PATH`.
- Git safety: Commit locally on `main` after full verification; NEVER run `git push`.

## Review Focus

- Empty filter state in `TournamentScreener` (e.g., high `xT/90` + `CB` filter yielding 0 matches) must display a clean empty state with a 1-click Reset Filters button rather than crashing.
- Comparing a non-featured screener player (one of the 155 players without pitch coordinates) against a featured player must work cleanly in the Head-to-Head Radar and KPI Ledger without assuming `player.pitch` exists on the comparison side.
- Subpath asset links in `index.html` (`app-icon.svg`, `manifest.webmanifest`) must resolve cleanly under `/<repo-name>/` on GitHub Pages without broken relative/absolute paths.
- Duplicate or missing numeric values in screener filter inputs (cleared input / `NaN`) must safely coerce to `0` instead of filtering out all 166 players.
- Re-running `npm run build` after `VITE_BASE_PATH` check must leave local `dist/` ready for `http://127.0.0.1:5174/`.

---

## Task 1: Export `screenerPlayers` (166 UEFA Euro 2024 Players) + Integrity Test (TDD)

**Files:**
- Modify: `pipeline/verify_integrity.mjs`
- Modify: `pipeline/build_statsbomb_dataset.mjs`
- Regenerate: `src/data/statsbombEuro2024.json`

- [ ] **Step 1 (RED):** Add assertions to `pipeline/verify_integrity.mjs` requiring `sb.screenerPlayers` to be an array of `166` qualified Euro 2024 players (`minutes >= 270`), covering all 5 positions (`CB`, `FB`, `CM`, `W`, `ST`), with `metrics` (`xTPer90`, `npXGPer90`, `pressResistPct`, `progPassesPer90`, `progCarriesPer90`, `xAPer90`, `defActionsPer90`), `percentiles`, and `featured` boolean.
- [ ] **Step 2 (Verify RED):** Run `npm run verify` and confirm it fails because `screenerPlayers` does not exist yet.
- [ ] **Step 3 (GREEN):** Update `pipeline/build_statsbomb_dataset.mjs` to compute and emit `screenerPlayers` for all 166 qualified players (`>= 270 min`) sorted by `minutes` desc, then run `npm run etl:statsbomb` to regenerate `src/data/statsbombEuro2024.json`.
- [ ] **Step 4 (Verify GREEN):** Run `npm run verify` and confirm exit code `0` with `screenerPlayers: 166`.

---

## Task 2: Vite Code-Splitting (`React.lazy` + `manualChunks`) Under 500 kB (TDD)

**Files:**
- Create: `pipeline/verify_chunks.mjs`
- Modify: `package.json`
- Modify: `vite.config.js`
- Modify: `src/App.jsx`
- Modify: `index.html`

- [ ] **Step 1 (RED):** Create `pipeline/verify_chunks.mjs` checking that every `.js` bundle in `dist/assets/` is `< 500 kB` (512,000 bytes), add `"verify:chunks": "node pipeline/verify_chunks.mjs"` to `package.json`, run it on current `dist/`, and confirm it FAILS (`index-*.js` > 500 kB).
- [ ] **Step 2 (GREEN):** Configure `vite.config.js` with `base: process.env.VITE_BASE_PATH || './'` and `build.rollupOptions.output.manualChunks` (`vendor-react`, `vendor-recharts`, `vendor-icons`, `data-statsbomb`), convert section views in `src/App.jsx` to `React.lazy` with a clean `<Suspense>` fallback, and make `index.html` icon/manifest paths relative (`./app-icon.svg`, `./manifest.webmanifest`).
- [ ] **Step 3 (Verify GREEN):** Run `npm run build` followed by `npm run verify:chunks` and confirm exit code `0` with every JS chunk strictly `< 500 kB`.

---

## Task 3: Build `TournamentScreener.jsx` + `screenerUtils.js` & Integrate 1-Click Send to Comparison (TDD)

**Files:**
- Create: `src/services/screenerUtils.js`
- Modify: `pipeline/verify_integrity.mjs`
- Create: `src/components/TournamentScreener.jsx`
- Modify: `src/components/PlayerScoutingStudio.jsx`

- [ ] **Step 1 (RED):** Add unit tests in `pipeline/verify_integrity.mjs` for `filterAndSortScreener` (position filter, team filter, min minutes, min `xT/90`, min `npXG/90`, min `pressResistPct`, search query, sort direction, empty-result handling, safe `NaN` coercion) and `resolveComparisonPlayer` (works for both featured and non-featured screener players). Run `npm run verify` and confirm RED failure.
- [ ] **Step 2 (GREEN):** Implement `src/services/screenerUtils.js` cleanly with zero side effects. Run `npm run verify` and confirm GREEN pass.
- [ ] **Step 3 (UI Build):** Create `src/components/TournamentScreener.jsx` featuring position pills, team selector, search box, numeric threshold filters (`minMinutes`, `minXT`, `minNpXG`, `minPressResist`), sortable columns, reset button, and 1-click **"Send to Comparison"** action (plus **"Inspect Pitch"** badge for featured players).
- [ ] **Step 4 (Integrate):** Wire `TournamentScreener` into `src/components/PlayerScoutingStudio.jsx` so clicking **"Compare"** on any of the 166 Euro 2024 players immediately updates the Head-to-Head Radar and KPI Comparison Ledger and scrolls smoothly to the comparison panel.

---

## Task 4: GitHub Pages Deploy Workflow & End-to-End Verification

**Files:**
- Create: `.github/workflows/deploy.yml`
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1:** Create `.github/workflows/deploy.yml` using official `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`, building with `VITE_BASE_PATH: /${{ github.event.repository.name }}/` after running `npm run verify` and `npm run verify:chunks`.
- [ ] **Step 2:** Add `npm run verify:chunks` to `.github/workflows/ci.yml` so PRs enforce the 500 kB chunk budget automatically.
- [ ] **Step 3 (Verify Subpath Build):** Run `VITE_BASE_PATH=/fadhil-football-analytics-studio/ npm run build`, verify `dist/index.html` references `/fadhil-football-analytics-studio/assets/...`, and run `npm run verify:chunks`.
- [ ] **Step 4 (Restore Local Build & Full Final Gate):** Run `npm run verify`, `npm run build`, and `npm run verify:chunks` fresh, inspect all outputs, commit cleanly to local `main` (NO `git push`), and report verified evidence.
