# Editorial UI/UX Polish Implementation Plan (StatsBomb IQ / The Athletic / Opta Standard)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:verification-before-completion before claiming completion. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the visual design, typography, spacing, and microcopy of `C:\0-Project\fadhil-performance-studio` into a calm, matte, high-contrast football analytics product free of generic AI-dashboard clichés (glows, blobs, gradients, glassmorphism, rainbow pills, excessive micro-caps).

**Architecture:** Centralize the matte neutral + single primary accent (`#2DA46F` dark / `#1A6B4A` light) design system in `src/data/footballData.js` (`getThemeTokens`) and `src/index.css`, then systematically replace nested rounded-3xl cards, gradients, glows, `Sparkles` icons, and promotional copy across `App.jsx`, `Sidebar.jsx`, `CopilotDrawer.jsx`, `Modals.jsx`, `PlayerScoutingStudio.jsx`, `TournamentScreener.jsx`, `OverviewView.jsx`, `TestingLab.jsx`, `MatchdayLoadLab.jsx`, and `DossierView.jsx`.

**Tech Stack:** React 19, Vite 6, Tailwind CSS v4, Recharts, Lucide React.

**Spec:** User UI/UX polish directive (2026-12-19) — preserve all ETL logic, `src/data/statsbombEuro2024.json`, and `src/services/screenerUtils.js` untouched.

## Global Constraints

- Zero changes to `pipeline/build_statsbomb_dataset.mjs`, `src/data/statsbombEuro2024.json`, or `src/services/screenerUtils.js`.
- Zero gradients (`bg-gradient-*`, `radial-gradient`), zero colored box-shadows, zero `backdrop-blur`, zero decorative blobs, zero `Sparkles` icons, zero decorative animations (`animate-fade-up`, `animate-soft-pulse`).
- Enforce `tabular-nums` on every KPI metric, table numeric column, and comparison cell.
- Every JS chunk must remain `< 500 KiB` (`npm run verify:chunks`), and `npm run verify` + `npm run build` must pass.
- Commit locally on `main` without running `git push`.

## Review Focus

- Both Dark Mode (`#0C0E12` matte slate) and Light Mode (`#F7F7F4` editorial paper) must maintain high text contrast (no faint grey-on-dark or white-on-light text).
- Tables in `TournamentScreener.jsx` and `PlayerScoutingStudio.jsx` must align vertically via `tabular-nums` and scroll cleanly horizontally on 390px mobile viewports without page-level horizontal overflow.
- Pitch SVGs must remain readable with crisp contrast using the disciplined primary accent (`#2DA46F`) and comparison steel blue (`#5E90D8`) without neon glare.
- Zero clipped headers or overlapping controls in 1440×900 desktop and 390×844 mobile viewports.

---

## Task 1: Matte Palette Tokens & Typography Baseline (`footballData.js`, `index.css`)
- [ ] Replace glossy/blur/colored-shadow tokens in `getThemeTokens(darkMode)` with flat, matte neutral surfaces + 1 functional primary accent (`accentText`, `accentBg`, `accentButton`, plus backward-compatible `goldText`/`goldBg`/`goldButton` aliases mapped cleanly to the new disciplined accent so no component breaks mid-refactor).
- [ ] Strip `animate-fade-up` and `animate-soft-pulse` from `src/index.css`; enforce `tabular-nums` utility rules and crisp editorial heading tracking.

## Task 2: Shell, Navigation & Overlays (`App.jsx`, `Sidebar.jsx`, `CopilotDrawer.jsx`, `Modals.jsx`)
- [ ] Remove gradient crests, colored shadows, `backdrop-blur`, `Sparkles`, and "Ask Scout AI" phrasing; adopt hairline `1px` borders, `rounded-lg` controls, calm matte backdrops, and "Analyst Notes (Ctrl+K)".

## Task 3: Flagship Scouting & Screener Polish (`PlayerScoutingStudio.jsx`, `TournamentScreener.jsx`)
- [ ] Remove rainbow badge clutter and card-in-card nesting; use clean hairline dividers (`divide-y` / `border-t`), consistent `tabular-nums` across all columns and KPI strips, restrained `1px` tags, and disciplined 2-series chart colors (`#2DA46F` primary vs `#5E90D8` comparison).

## Task 4: Remaining Views Polish (`OverviewView.jsx`, `TestingLab.jsx`, `MatchdayLoadLab.jsx`, `DossierView.jsx`)
- [ ] Remove radial blur blob in `OverviewView.jsx`, remove "Atelier" / promotional copy, flatten card-in-card nesting, enforce `tabular-nums`, and unify chart colors with the disciplined accent palette.

## Task 5: Automated & Visual Verification + Clean Local Commit
- [ ] Run `npm run verify`, `npm run build`, and `npm run verify:chunks`.
- [ ] Run regex audit confirming zero `bg-gradient`, `radial-gradient`, `backdrop-blur`, `Sparkles`, `animate-fade-up`, `animate-soft-pulse`, or `Atelier` remain in `src/`.
- [ ] Verify Desktop (1440×900) and Mobile (390×844) rendering on `http://127.0.0.1:5174/` via live browser inspection (checking contrast, overflow, and text clipping).
- [ ] Commit locally on `main` (no `git push`).
