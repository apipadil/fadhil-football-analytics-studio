# Scouting Decision Intelligence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade Fadhil Football Analytics from raw Euro 2024 metrics into deterministic scouting decision intelligence (Sample Confidence, Role Fit Presets, Similar Players with trade-offs, Coach-Ready Scouting Verdict + Copy Summary, and Print-Ready A4 Scouting Brief).

**Architecture:** Build a pure, zero-dependency deterministic engine in `src/utils/scoutingIntelligence.js` verified via TDD in `pipeline/verify_integrity.mjs`, then integrate it across `TournamentScreener.jsx`, `PlayerScoutingStudio.jsx`, `DossierView.jsx`, `TestingLab.jsx`, `MatchdayLoadLab.jsx`, and `@media print` rules in `src/index.css` without altering the StatsBomb ETL or dataset.

**Tech Stack:** React 19, Vite 6, Tailwind CSS 4, Recharts, `lucide-react`, Node ESM verification scripts (`pipeline/verify_integrity.mjs`, `pipeline/verify_chunks.mjs`).

**Spec:** User request in conversation (`Task 1–5`, Decision Intelligence upgrade on `C:\0-Project\fadhil-performance-studio`).

## Global Constraints

- Preserve 100% editorial matte flat styling (`CLICHE_HITS: 0`): zero `bg-gradient`, `radial-gradient`, `blur-3xl`, `shadow-[`, `backdrop-blur`, `Sparkles`, `Atelier`, `tracking-[0.`, `animate-fade`, `animate-soft`, `rounded-3xl`, and zero emoji.
- Use `1px` hairline borders, single primary accent (`#2DA46F` dark / `#1A6B4A` light) + Player B comparison accent (`#5E90D8` dark / `#2B62B0` light), and `tabular-nums` on all numeric values.
- Use ONLY existing public UEFA Euro 2024 Hudl StatsBomb Open Data (`src/data/statsbombEuro2024.json`, 166 players). Do NOT modify `pipeline/build_statsbomb_dataset.mjs` or `src/data/statsbombEuro2024.json`, and do NOT introduce private athlete data.
- Keep all built JS chunks `< 500 KiB` (`npm run verify:chunks`).
- Do NOT run `git push`; stop at a clean local commit on `main`.

## Review Focus

- Featured players (`sb.players`) lack a top-level `.percentiles` map (they carry `.radar` instead, while `sb.screenerPlayers` carries all 14 `.percentiles`): `scoutingIntelligence.js` must transparently extract percentiles from `.percentiles` or `.radar` without returning `NaN`.
- Boundary minutes (`270`, `359`, `360`, `494`, `495`, and invalid/negative/NaN inputs) must map cleanly to `Low` / `Medium` / `High` confidence and exact `90s` (`minutes / 90` rounded to 1 decimal).
- `findSimilarPlayers` must never return the target player itself, must handle empty pools or partial percentiles safely, and must produce deterministic tie-breaking and meaningful shared strength + trade-off explanations.
- Role Fit preset sorting in `TournamentScreener.jsx` must compose cleanly with existing search, team, position, and slider filters and reset cleanly to `All Roles`.
- `Copy Summary` clipboard action must gracefully fallback when `navigator.clipboard` is unavailable in restricted contexts and show temporary `Copied` feedback without throwing.

---

### Task 1: Deterministic Scouting Intelligence Engine (TDD)

**Files:**
- Create: `src/utils/scoutingIntelligence.js`
- Test: `pipeline/verify_integrity.mjs`

**Interfaces:**
- Produces:
  - `ROLE_PRESETS`: Array of 5 preset objects `{ id, label, shortLabel, positions, description, weights }` (`ball_playing_cb`, `press_resistant_6`, `box_to_box_progressor`, `inverted_winger`, `transition_striker`).
  - `getSampleConfidence(minutes)` -> `{ level: 'Low' | 'Medium' | 'High', shortLabel: 'Low' | 'Med' | 'High', minutes: number, nineties: number, note: string }`
  - `computeRoleFitScore(player, rolePresetOrId)` -> `number | null` (`0..100` integer)
  - `inferDefaultRolePreset(player)` -> preset object from `ROLE_PRESETS`
  - `findSimilarPlayers(target, players, limit = 3)` -> Array of `{ player, similarityPct, sharedStrength, biggestDifference }`
  - `generateScoutingVerdict(player, rolePreset = null)` -> `{ rolePreset, roleFitScore, sampleConfidence, strengths: string[], watchOut: string, tacticalFit: string, summaryText: string }`

- [ ] **Step 1: Write failing unit tests in `pipeline/verify_integrity.mjs`** covering `getSampleConfidence` boundaries (`270`, `359`, `360`, `494`, `495`, `NaN`), `ROLE_PRESETS` (5 presets with weights summing to 1.0), `computeRoleFitScore` (`0..100` finite, works on both `screenerPlayers` and featured `players`), `findSimilarPlayers` (excludes self, sorted descending, 0–100%, shared strength + biggest difference populated), and `generateScoutingVerdict` (non-empty `strengths`, `watchOut`, `tacticalFit`, `summaryText`).
- [ ] **Step 2: Run `npm run verify` to confirm RED** (fails because `src/utils/scoutingIntelligence.js` does not exist yet).
- [ ] **Step 3: Implement `src/utils/scoutingIntelligence.js`** cleanly with zero external dependencies.
- [ ] **Step 4: Run `npm run verify` to confirm GREEN**.

---

### Task 2: Role Fit Presets & Sample Confidence in `TournamentScreener.jsx`

**Files:**
- Modify: `src/components/TournamentScreener.jsx`

**Interfaces:**
- Consumes: `ROLE_PRESETS`, `computeRoleFitScore`, `getSampleConfidence` from `../utils/scoutingIntelligence.js`.

- [ ] **Step 1:** Add a single-line Role Fit preset strip (`All Roles` + 5 `ROLE_PRESETS`) inside the controls bar; selecting a preset computes each player's `Role Fit Score (0–100)`, highlights the active preset, shows a `Role Fit` numeric column (`tabular-nums`), and sorts descending by `roleFitScore` in 1 click.
- [ ] **Step 2:** Display compact Sample Confidence metadata (`Low / Med / High · X.X×90`) directly under/beside minutes in the `Min` column using restrained hairline/muted typography.
- [ ] **Step 3:** Ensure `Reset` restores `All Roles` alongside existing filters.

---

### Task 3: Decision Intelligence Panel & Provenance Labels in `PlayerScoutingStudio.jsx`, `TestingLab.jsx`, `MatchdayLoadLab.jsx`

**Files:**
- Modify: `src/components/PlayerScoutingStudio.jsx`
- Modify: `src/components/TestingLab.jsx`
- Modify: `src/components/MatchdayLoadLab.jsx`

**Interfaces:**
- Consumes: `ROLE_PRESETS`, `getSampleConfidence`, `findSimilarPlayers`, `generateScoutingVerdict` from `../utils/scoutingIntelligence.js`.

- [ ] **Step 1:** Enrich `primary` with its full 14-metric `.percentiles` from `screenerPlayers` (matching `id`) and add a matte hairline **Scouting Verdict** panel showing Sample Confidence, Role Fit score, `Strengths`, `Watch-out`, `Tactical Fit`, and a 1-click **Copy Summary** button with temporary `Copied` state and clipboard fallback.
- [ ] **Step 2:** Add a **Top 3 Similar Players** 3-column divided strip below the Verdict showing `% Match` (`tabular-nums`), shared strength, primary stylistic trade-off, and a 1-click `Compare` button wired directly to `handleSendToComparison(sim.player.id)`.
- [ ] **Step 3:** Add concise, honest provenance tags in page headers: `UEFA Euro 2024 · Hudl StatsBomb Open Data` on Scouting Lab and `Template / Illustrative Benchmark` on Testing Lab & Matchday Load Lab.
- [ ] **Step 4:** Add a clean `Print A4 Brief` (`window.print()`) trigger in `PlayerScoutingStudio.jsx` header alongside `Export Report (.md)`.

---

### Task 4: Print-Ready 1-Page A4 Scouting Brief (`DossierView.jsx` & `src/index.css`)

**Files:**
- Modify: `src/components/DossierView.jsx`
- Modify: `src/index.css`

**Interfaces:**
- Consumes: `statsbombEuro2024.json`, `generateScoutingVerdict`, `findSimilarPlayers` in `DossierView.jsx`.

- [ ] **Step 1:** Add a compact, print-ready **Euro 2024 Scouting Brief Preview** section inside `DossierView.jsx` (player selector in screen mode hidden on print, showing Role Fit, Sample Confidence, Verdict, key per-90 ledger, and Top 3 Similar Players) paired with the prominent **Print / Export PDF** (`window.print()`) button.
- [ ] **Step 2:** Upgrade `@media print` in `src/index.css` with `@page { size: A4 portrait; margin: 11mm; }`, crisp high-contrast ink colors, hidden sidebar/nav/buttons/inputs (`.no-print`), `break-inside: avoid` on brief sections, and tight vertical rhythm so the active dossier/scouting brief fits cleanly onto a sharp 1-page A4 export.

---

### Task 5: Full Verification & Local Commit

**Files:**
- Verify all modified files + built chunks + live desktop/mobile UI.

- [ ] **Step 1:** Run `npm run verify`, `npm run build`, `npm run verify:chunks`, and anti-cliché regex check (`CLICHE_HITS: 0`).
- [ ] **Step 2:** Verify Desktop (`1440×900`) and Mobile (`390×844`) live at `http://127.0.0.1:5174/` via browser audit: 0 console errors, 0px page horizontal overflow, `Role Fit` preset sorting, `Similar Players -> Compare`, `Copy Summary` (`Copied` feedback), and `Dossier` print-brief layout.
- [ ] **Step 3:** Commit locally on `main` (NO `git push`) and report complete summary + verification evidence.
