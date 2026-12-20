"""
Reproducible Python ETL Pipeline — UEFA Euro 2024 Goalkeepers (Hudl StatsBomb Open Data)
Source: https://github.com/statsbomb/open-data (Competition 55 · Season 282 · 51 Matches)

Strict Statistical Isolation:
- Extracts ALL UEFA Euro 2024 Goalkeepers (100% real event data, excluding period 5 penalty shootouts).
- Computes Goalkeeper-only metrics and Goalkeeper-only empirical percentiles/ranks so outfield
  players (n=166) are NEVER biased by goalkeeper distributions.
- Writes `goalkeepers` & `gkAverages` into `src/data/statsbombEuro2024.json` without modifying
  the existing 166 `screenerPlayers` or `positionAverages`.
- Exports per-GK on-demand Event Pitch JSON files to `public/data/events/SB-<id>.json`.

Usage:
    python pipeline/build_statsbomb_gk_dataset.py
"""

from __future__ import annotations

import json
import math
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
SB_JSON_PATH = ROOT_DIR / "src" / "data" / "statsbombEuro2024.json"
EVENTS_DIR = ROOT_DIR / "public" / "data" / "events"

BASE_URL = "https://raw.githubusercontent.com/statsbomb/open-data/master/data"
COMP_ID = 55
SEASON_ID = 282

# Standard StatsBomb long-pass length threshold (yards)
LONG_PASS_YARDS = 30.0

GK_METRIC_KEYS = [
    "savePct",
    "xgPrevented",
    "xgPreventedPer90",
    "savesPer90",
    "claimsPunchesPer90",
    "sweeperActionsPer90",
    "recoveriesPer90",
    "passPct",
    "longPassPct",
    "passesPer90",
]

# Metrics where higher is better vs lower is better (all GK_METRIC_KEYS above are higher = better)
GK_RADAR_AXES = [
    {"key": "savePct", "label": "Save %"},
    {"key": "xgPreventedPer90", "label": "xG Prevented/90"},
    {"key": "claimsPunchesPer90", "label": "Claims & Punches"},
    {"key": "sweeperActionsPer90", "label": "Sweeper Actions"},
    {"key": "passPct", "label": "Pass Acc %"},
    {"key": "longPassPct", "label": "Long Pass %"},
]


def fetch_json(url: str) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": "fadhil-football-analytics-studio/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def norm_x(x: float) -> float:
    return round((x / 120.0) * 100.0, 1)


def norm_y(y: float) -> float:
    return round((y / 80.0) * 68.0, 1)


def is_outside_own_box(x: float, y: float) -> bool:
    """StatsBomb 120x80 coords: own penalty area is x <= 18 and 18 <= y <= 62."""
    return x > 18.0 or y < 18.0 or y > 62.0


def normalize_heatmap(grid: list[list[int]]) -> list[list[float]]:
    max_val = max(1, *(v for row in grid for v in row))
    return [[round(v / max_val, 2) for v in row] for row in grid]


def main() -> None:
    if not SB_JSON_PATH.exists():
        raise FileNotFoundError(f"Expected existing dataset at {SB_JSON_PATH}")

    print("Fetching UEFA Euro 2024 match list from Hudl StatsBomb Open Data...")
    matches = fetch_json(f"{BASE_URL}/matches/{COMP_ID}/{SEASON_ID}.json")
    print(f"Downloading {len(matches)} official match event streams for Goalkeeper extraction...")

    def load_match(m: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        evts = fetch_json(f"{BASE_URL}/events/{m['match_id']}.json")
        return m, evts

    with ThreadPoolExecutor(max_workers=8) as pool:
        match_streams = list(pool.map(load_match, matches))

    gks: dict[int, dict[str, Any]] = {}

    def get_or_create_gk(pid: int, name: str, team: str) -> dict[str, Any]:
        if pid not in gks:
            gks[pid] = {
                "id": pid,
                "name": name,
                "team": team,
                "matches": set(),
                "minutes": 0,
                "saves": 0,
                "shotsOnTargetFaced": 0,
                "goalsConceded": 0,
                "xgFaced": 0.0,
                "claimsPunches": 0,
                "sweeperActions": 0,
                "recoveries": 0,
                "passesAttempted": 0,
                "passesCompleted": 0,
                "longPassesAttempted": 0,
                "longPassesCompleted": 0,
                "xSum": 0.0,
                "ySum": 0.0,
                "locCount": 0,
                "heatmap": [[0] * 6 for _ in range(4)],
                "gkActions": [],
                "sweeperEvents": [],
                "passEvents": [],
            }
        return gks[pid]

    for m, evts in match_streams:
        home_team = m["home_team"]["home_team_name"]
        away_team = m["away_team"]["away_team_name"]
        opp_of = lambda t: away_team if t == home_team else home_team

        # Determine regulation/extra-time end minute (exclude period 5 penalty shootout)
        match_end_min = 90
        for e in evts:
            if (e.get("period") or 1) <= 4 and isinstance(e.get("minute"), (int, float)):
                if e["minute"] > match_end_min:
                    match_end_min = int(e["minute"])

        # Track active GK per team and on-pitch intervals for GKs
        on_pitch_gk: dict[int, dict[str, Any]] = {}
        active_gk_by_team: dict[str, int] = {}

        # Index Shot events by id (period <= 4 only)
        shots_by_id: dict[str, dict[str, Any]] = {}
        for e in evts:
            if (e.get("period") or 1) > 4:
                continue
            if e.get("type", {}).get("name") == "Shot" and e.get("id"):
                shots_by_id[e["id"]] = e

        counted_shot_ids: set[str] = set()

        for e in evts:
            period = e.get("period") or 1
            if period > 4:
                # Strictly exclude post-match penalty shootouts from in-play GK statistics
                continue

            team_name = e.get("team", {}).get("name", "")
            t_name = e.get("type", {}).get("name", "")
            minute = int(e.get("minute") or 0)

            if t_name == "Starting XI":
                for l in e.get("tactics", {}).get("lineup", []):
                    pos_name = l.get("position", {}).get("name", "")
                    if "Goalkeeper" in pos_name:
                        pid = l["player"]["id"]
                        pname = l["player"]["name"]
                        on_pitch_gk[pid] = {"name": pname, "team": team_name, "start": 0, "end": match_end_min}
                        active_gk_by_team[team_name] = pid
                        rec = get_or_create_gk(pid, pname, team_name)
                        rec["matches"].add(m["match_id"])
                continue

            if t_name == "Substitution" and e.get("player", {}).get("id"):
                out_id = e["player"]["id"]
                if out_id in on_pitch_gk:
                    on_pitch_gk[out_id]["end"] = minute
                    rep = e.get("substitution", {}).get("replacement")
                    if rep and rep.get("id"):
                        in_id = rep["id"]
                        in_name = rep["name"]
                        on_pitch_gk[in_id] = {"name": in_name, "team": team_name, "start": minute, "end": match_end_min}
                        active_gk_by_team[team_name] = in_id
                        rec = get_or_create_gk(in_id, in_name, team_name)
                        rec["matches"].add(m["match_id"])
                continue

            # Track all opposing shots faced (pre-shot xG Faced) and on-target shots (Saves / Goals Conceded)
            if t_name == "Shot":
                shot = e.get("shot", {})
                outcome = shot.get("outcome", {}).get("name", "")
                defending_team = opp_of(team_name)
                gk_id = active_gk_by_team.get(defending_team)
                if gk_id and gk_id in gks and e.get("id") not in counted_shot_ids:
                    counted_shot_ids.add(e["id"])
                    gk_rec = gks[gk_id]
                    xg = float(shot.get("statsbomb_xg") or 0.0)
                    gk_rec["xgFaced"] += xg
                    if outcome in {"Goal", "Saved", "Saved to Post"}:
                        gk_rec["shotsOnTargetFaced"] += 1
                        if outcome == "Goal":
                            gk_rec["goalsConceded"] += 1
                        else:
                            gk_rec["saves"] += 1
                continue

            pid = e.get("player", {}).get("id")
            if not pid or pid not in on_pitch_gk:
                continue

            gk = gks[pid]
            opp_short = opp_of(team_name)[:3].upper()
            loc = e.get("location")
            has_loc = isinstance(loc, list) and len(loc) >= 2

            if has_loc:
                lx, ly = float(loc[0]), float(loc[1])
                gk["xSum"] += lx
                gk["ySum"] += ly
                gk["locCount"] += 1
                c = max(0, min(5, int((lx / 120.0) * 6)))
                r = max(0, min(3, int((ly / 80.0) * 4)))
                gk["heatmap"][r][c] += 1

            if t_name == "Goal Keeper":
                gk_info = e.get("goalkeeper", {})
                gk_type = gk_info.get("type", {}).get("name", "")
                gk_outcome = gk_info.get("outcome", {}).get("name", "")

                if gk_type in {"Punch", "Collected"}:
                    if gk_type == "Punch" or gk_outcome in {"Claim", "Success", "Collected Twice", "In Play Safe"}:
                        gk["claimsPunches"] += 1
                    if gk_type == "Collected":
                        gk["recoveries"] += 1
                    if has_loc:
                        gk["gkActions"].append(
                            {
                                "x": norm_x(loc[0]),
                                "y": norm_y(loc[1]),
                                "kind": "claim" if gk_type == "Collected" else "punch",
                                "label": f"{gk_type} vs {opp_short} {minute}'",
                            }
                        )
                elif gk_type == "Keeper Sweeper":
                    gk["sweeperActions"] += 1
                    if has_loc:
                        gk["sweeperEvents"].append(
                            {
                                "x": norm_x(loc[0]),
                                "y": norm_y(loc[1]),
                                "type": "Keeper Sweeper",
                                "label": f"Sweeper ({gk_outcome or 'Action'}) · {opp_short} {minute}'",
                            }
                        )
                elif gk_type in {"Shot Saved", "Shot Saved to Post", "Penalty Saved", "Goal Conceded"}:
                    if has_loc:
                        kind = "conceded" if gk_type == "Goal Conceded" else "save"
                        gk["gkActions"].append(
                            {
                                "x": norm_x(loc[0]),
                                "y": norm_y(loc[1]),
                                "kind": kind,
                                "label": f"{gk_type} · {opp_short} {minute}'",
                            }
                        )

            elif t_name == "Ball Recovery":
                gk["recoveries"] += 1
                if has_loc and is_outside_own_box(loc[0], loc[1]):
                    gk["sweeperActions"] += 1
                    gk["sweeperEvents"].append(
                        {
                            "x": norm_x(loc[0]),
                            "y": norm_y(loc[1]),
                            "type": "Recovery (Outside Box)",
                            "label": f"Sweeper Recovery · {opp_short} {minute}'",
                        }
                    )

            elif t_name in {"Clearance", "Interception", "Duel"} and has_loc and is_outside_own_box(loc[0], loc[1]):
                if t_name == "Duel" and e.get("duel", {}).get("type", {}).get("name") != "Tackle":
                    pass
                else:
                    gk["sweeperActions"] += 1
                    gk["sweeperEvents"].append(
                        {
                            "x": norm_x(loc[0]),
                            "y": norm_y(loc[1]),
                            "type": f"{t_name} (Outside Box)",
                            "label": f"{t_name} · {opp_short} {minute}'",
                        }
                    )

            elif t_name == "Pass" and has_loc and e.get("pass", {}).get("end_location"):
                p_info = e["pass"]
                end_loc = p_info["end_location"]
                completed = not bool(p_info.get("outcome"))
                length = float(p_info.get("length") or math.hypot(end_loc[0] - loc[0], end_loc[1] - loc[1]))
                is_long = length >= LONG_PASS_YARDS

                gk["passesAttempted"] += 1
                if completed:
                    gk["passesCompleted"] += 1
                if is_long:
                    gk["longPassesAttempted"] += 1
                    if completed:
                        gk["longPassesCompleted"] += 1

                gk["passEvents"].append(
                    {
                        "x1": norm_x(loc[0]),
                        "y1": norm_y(loc[1]),
                        "x2": norm_x(end_loc[0]),
                        "y2": norm_y(end_loc[1]),
                        "length": round(length, 1),
                        "completed": completed,
                        "isLong": is_long,
                        "label": f"{'Long' if is_long else 'Short'} Pass ({round(length)}yd) · {opp_short} {minute}'",
                    }
                )

        # Accumulate minutes played for GKs in this match
        for pid, info in on_pitch_gk.items():
            gks[pid]["minutes"] += max(1, int(info["end"] - info["start"]))

    # Finalize all Euro 2024 Goalkeepers (minutes > 0)
    raw_gks = [g for g in gks.values() if g["minutes"] > 0]
    raw_gks.sort(key=lambda g: (-g["minutes"], -g["saves"], g["name"]))

    finalized_gks: list[dict[str, Any]] = []
    for g in raw_gks:
        mins = g["minutes"]
        per90 = lambda v: round((v / mins) * 90.0, 2)
        sot = g["shotsOnTargetFaced"]
        save_pct = round((g["saves"] / sot) * 100.0, 1) if sot > 0 else 0.0
        xg_faced = round(g["xgFaced"], 2)
        xg_prev = round(g["xgFaced"] - g["goalsConceded"], 2)
        xg_prev_90 = round(((g["xgFaced"] - g["goalsConceded"]) / mins) * 90.0, 2)
        pass_pct = round((g["passesCompleted"] / g["passesAttempted"]) * 100.0, 1) if g["passesAttempted"] > 0 else 0.0
        long_pass_pct = (
            round((g["longPassesCompleted"] / g["longPassesAttempted"]) * 100.0, 1)
            if g["longPassesAttempted"] > 0
            else 0.0
        )

        metrics = {
            "saves": g["saves"],
            "shotsOnTargetFaced": sot,
            "savePct": save_pct,
            "goalsConceded": g["goalsConceded"],
            "xgFaced": xg_faced,
            "xgPrevented": xg_prev,
            "xgPreventedPer90": xg_prev_90,
            "savesPer90": per90(g["saves"]),
            "claimsPunches": g["claimsPunches"],
            "claimsPunchesPer90": per90(g["claimsPunches"]),
            "sweeperActions": g["sweeperActions"],
            "sweeperActionsPer90": per90(g["sweeperActions"]),
            "recoveries": g["recoveries"],
            "recoveriesPer90": per90(g["recoveries"]),
            "passPct": pass_pct,
            "longPassPct": long_pass_pct,
            "passesPer90": per90(g["passesAttempted"]),
        }

        totals = {
            "saves": g["saves"],
            "shotsOnTargetFaced": sot,
            "goalsConceded": g["goalsConceded"],
            "xgFaced": xg_faced,
            "xgPrevented": xg_prev,
            "claimsPunches": g["claimsPunches"],
            "sweeperActions": g["sweeperActions"],
            "recoveries": g["recoveries"],
            "passesAttempted": g["passesAttempted"],
            "passesCompleted": g["passesCompleted"],
            "longPassesAttempted": g["longPassesAttempted"],
            "longPassesCompleted": g["longPassesCompleted"],
        }

        finalized_gks.append(
            {
                "id": f"SB-{g['id']}",
                "statsbombPlayerId": g["id"],
                "name": g["name"],
                "team": g["team"],
                "position": "GK",
                "exactRole": "Goalkeeper",
                "matches": len(g["matches"]),
                "minutes": mins,
                "qualifiedMinutes": mins >= 270,
                "metrics": metrics,
                "totals": totals,
                "peerPoolSize": len(raw_gks),
                "_avgPos": {
                    "x": norm_x(g["xSum"] / g["locCount"]) if g["locCount"] else 10.0,
                    "y": norm_y(g["ySum"] / g["locCount"]) if g["locCount"] else 34.0,
                },
                "_rawPitch": g,
            }
        )

    # STRICT GK-ONLY PERCENTILES (never mixed with outfield players!)
    # Rank against qualified GKs (>= 270 min) for unbiased cohort baselines; fall back to all GKs if empty
    gk_ref_pool = [g for g in finalized_gks if g["minutes"] >= 270] or finalized_gks

    def gk_percentile(metric_key: str, val: float) -> int:
        vals = [p["metrics"][metric_key] for p in gk_ref_pool]
        below = sum(1 for v in vals if v < val)
        equal = sum(1 for v in vals if v == val)
        raw_pct = ((below + 0.5 * equal) / len(vals)) * 100.0
        return max(1, min(99, round(raw_pct)))

    EVENTS_DIR.mkdir(parents=True, exist_ok=True)
    gk_output_list: list[dict[str, Any]] = []
    total_gk_event_bytes = 0

    for g in finalized_gks:
        pcts = {mk: gk_percentile(mk, g["metrics"][mk]) for mk in GK_METRIC_KEYS}
        radar = [
            {
                "metric": ax["label"],
                "key": ax["key"],
                "percentile": pcts[ax["key"]],
                "posMedian": 50,
                "rawValue": g["metrics"][ax["key"]],
            }
            for ax in GK_RADAR_AXES
        ]

        raw_p = g["_rawPitch"]
        # Curate representative distribution passes: top 8 completed long passes + top 6 progressive/medium passes
        completed_long = sorted(
            [p for p in raw_p["passEvents"] if p["completed"] and p["isLong"]],
            key=lambda x: -x["length"],
        )[:8]
        other_passes = sorted(
            [p for p in raw_p["passEvents"] if not (p["completed"] and p["isLong"])],
            key=lambda x: (not x["completed"], -x["length"]),
        )[:8]
        curated_passes = completed_long + other_passes

        event_payload = {
            "id": g["id"],
            "isGoalkeeper": True,
            "avgPos": g["_avgPos"],
            "pitch": {
                "heatmapNorm": normalize_heatmap(raw_p["heatmap"]),
                "heatmapRaw": raw_p["heatmap"],
                "carries": [],
                "passes": curated_passes,
                "pressZones": [],
                "shots": [],
                "gkActions": raw_p["gkActions"][:24],
                "sweeperActions": raw_p["sweeperEvents"][:16],
            },
        }
        serialized = json.dumps(event_payload, separators=(",", ":"), ensure_ascii=False)
        total_gk_event_bytes += len(serialized.encode("utf-8"))
        (EVENTS_DIR / f"{g['id']}.json").write_text(serialized, encoding="utf-8")

        gk_output_list.append(
            {
                "id": g["id"],
                "statsbombPlayerId": g["statsbombPlayerId"],
                "name": g["name"],
                "team": g["team"],
                "position": "GK",
                "exactRole": "Goalkeeper",
                "matches": g["matches"],
                "minutes": g["minutes"],
                "qualifiedMinutes": g["qualifiedMinutes"],
                "metrics": g["metrics"],
                "totals": g["totals"],
                "percentiles": pcts,
                "radar": radar,
                "peerPoolSize": len(gk_ref_pool),
                "featured": False,
            }
        )

    # GK-only positional averages (strictly across qualified Euro 2024 GKs >= 270 min)
    def avg_gk(key: str, digits: int = 2) -> float:
        vals = [g["metrics"][key] for g in gk_ref_pool]
        return round(sum(vals) / len(vals), digits) if vals else 0.0

    gk_averages = {
        "sampleSizePlayers": len(gk_ref_pool),
        "totalGoalkeepers": len(gk_output_list),
        "minMinutesFilter": 270,
        "savePct": avg_gk("savePct", 1),
        "xgPrevented": avg_gk("xgPrevented", 2),
        "xgPreventedPer90": avg_gk("xgPreventedPer90", 2),
        "savesPer90": avg_gk("savesPer90", 2),
        "claimsPunchesPer90": avg_gk("claimsPunchesPer90", 2),
        "sweeperActionsPer90": avg_gk("sweeperActionsPer90", 2),
        "recoveriesPer90": avg_gk("recoveriesPer90", 2),
        "passPct": avg_gk("passPct", 1),
        "longPassPct": avg_gk("longPassPct", 1),
        "passesPer90": avg_gk("passesPer90", 2),
    }

    # Merge into statsbombEuro2024.json WITHOUT touching outfield screenerPlayers or positionAverages!
    sb_data = json.loads(SB_JSON_PATH.read_text(encoding="utf-8"))
    sb_data["metadata"]["goalkeepersProcessed"] = len(gk_output_list)
    sb_data["metadata"]["qualifiedGoalkeepers"] = len(gk_ref_pool)
    sb_data["metadata"]["gkGeneratedAt"] = datetime.now(timezone.utc).isoformat()
    sb_data["gkAverages"] = gk_averages
    sb_data["goalkeepers"] = gk_output_list

    SB_JSON_PATH.write_text(json.dumps(sb_data, indent=2, ensure_ascii=False), encoding="utf-8")

    print(
        f"SUCCESS: Exported {len(gk_output_list)} Euro 2024 Goalkeepers ({len(gk_ref_pool)} >=270 min) "
        f"into {SB_JSON_PATH} + {len(gk_output_list)} per-GK event pitch files "
        f"({total_gk_event_bytes / 1024:.1f} KiB total)."
    )
    for g in gk_output_list[:10]:
        m = g["metrics"]
        print(
            f"  {g['name']} ({g['team']}, {g['minutes']}m) | "
            f"Saves {m['saves']}/{m['shotsOnTargetFaced']} ({m['savePct']}%) | "
            f"GC {m['goalsConceded']} vs xG {m['xgFaced']} (xG Prev {m['xgPrevented']:+.2f}) | "
            f"Claims/Punch {m['claimsPunches']} | Sweeper {m['sweeperActions']} | "
            f"Pass {m['passPct']}% (Long {m['longPassPct']}%)"
        )


if __name__ == "__main__":
    main()
