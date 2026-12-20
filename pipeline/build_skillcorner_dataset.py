"""
Reproducible ETL Pipeline — SkillCorner Open Data (Australia A-League Men 2024/25)
Source: https://github.com/SkillCorner/opendata (data/aggregates/)
Attribution: Broadcast optical tracking aggregates provided by SkillCorner Open Data.

Usage:
    python pipeline/build_skillcorner_dataset.py

Output:
    public/data/skillcorner/aleague_2024_2025.json
"""

from __future__ import annotations

import csv
import io
import json
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT_DIR / "public" / "data" / "skillcorner" / "aleague_2024_2025.json"

BASE_URL = "https://raw.githubusercontent.com/SkillCorner/opendata/master/data/aggregates"
PHYSICAL_CSV = "aus1league_physicalaggregates_20242025.csv"
OBR_CSV = "aus1league_obraggregates_20242025.csv"

POS_MAP = {
    "Central Defender": "CB",
    "Full Back": "FB",
    "Midfield": "CM",
    "Wide Attacker": "W",
    "Center Forward": "ST",
}


def fetch_csv_rows(filename: str) -> list[dict[str, str]]:
    url = f"{BASE_URL}/{filename}"
    req = urllib.request.Request(url, headers={"User-Agent": "fadhil-football-analytics-studio/1.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        text = resp.read().decode("utf-8-sig")
    return list(csv.DictReader(io.StringIO(text)))


def to_float(val: Any, digits: int = 2) -> float | None:
    if val is None:
        return None
    s = str(val).strip()
    if not s or s.lower() in {"nan", "none", "null"}:
        return None
    try:
        return round(float(s), digits)
    except ValueError:
        return None


def to_int(val: Any) -> int:
    f = to_float(val, 0)
    return int(round(f)) if f is not None else 0


def main() -> None:
    print("Downloading SkillCorner Open Data A-League 2024/25 CSV aggregates...")
    phys_rows = fetch_csv_rows(PHYSICAL_CSV)
    obr_rows = fetch_csv_rows(OBR_CSV)
    print(f"Fetched {len(phys_rows)} physical rows and {len(obr_rows)} off-ball run rows.")

    # Index Off-Ball Runs by (player_id, team_id, position_group)
    obr_index: dict[tuple[str, str, str], dict[str, str]] = {}
    for row in obr_rows:
        pos_group = (row.get("position_group") or "").strip()
        if pos_group not in POS_MAP:
            continue
        key = (
            (row.get("player_id") or "").strip(),
            (row.get("team_id") or "").strip(),
            pos_group,
        )
        obr_index[key] = row

    players: list[dict[str, Any]] = []
    seen_ids: set[str] = set()

    for row in phys_rows:
        pos_group = (row.get("position_group") or "").strip()
        pos_code = POS_MAP.get(pos_group)
        if not pos_code:
            continue

        matches = to_int(row.get("count_match"))
        if matches < 1:
            continue

        player_id = (row.get("player_id") or "").strip()
        team_id = (row.get("team_id") or "").strip()
        name = (row.get("player_name") or "").strip()
        short_name = (row.get("player_short_name") or name).strip()
        team = (row.get("team_name") or "").strip()
        if not player_id or not name:
            continue

        uid = f"SC-{player_id}-{team_id}-{pos_code}"
        if uid in seen_ids:
            continue
        seen_ids.add(uid)

        obr = obr_index.get((player_id, team_id, pos_group))

        physical = {
            "psv99": to_float(row.get("psv99"), 2),
            "psv99Top5": to_float(row.get("psv99_top5"), 2),
            "totalDistM": to_float(row.get("total_distance_full_all"), 0),
            "metersPerMin": to_float(row.get("total_metersperminute_full_all"), 1),
            "hsrDistM": to_float(row.get("hsr_distance_full_all"), 0),
            "hsrCount": to_float(row.get("hsr_count_full_all"), 1),
            "sprintDistM": to_float(row.get("sprint_distance_full_all"), 0),
            "sprintCount": to_float(row.get("sprint_count_full_all"), 1),
            "hiDistM": to_float(row.get("hi_distance_full_all"), 0),
            "highAccel": to_float(row.get("highaccel_count_full_all"), 1),
            "highDecel": to_float(row.get("highdecel_count_full_all"), 1),
            "timeToSprintTop3": to_float(row.get("timetosprint_top3"), 2),
            "hsrTipM": to_float(row.get("hsr_distance_full_tip"), 0),
            "hsrOtipM": to_float(row.get("hsr_distance_full_otip"), 0),
            "sprintTipM": to_float(row.get("sprint_distance_full_tip"), 0),
            "sprintOtipM": to_float(row.get("sprint_distance_full_otip"), 0),
        }

        # Require core physical tracking values
        if physical["psv99"] is None or physical["totalDistM"] is None:
            continue

        off_ball = None
        if obr is not None:
            off_ball = {
                "matches": to_int(obr.get("performance_included_count")),
                "totalRuns": to_int(obr.get("offballrun_count_total")),
                "runsP30Tip": to_float(obr.get("offballrun_count_p30tip"), 2),
                "dangerousP30Tip": to_float(obr.get("offballrun_count_dangerous_p30tip"), 2),
                "aboveHsrP30Tip": to_float(obr.get("offballrun_count_abovehsr_p30tip"), 2),
                "receivedP30Tip": to_float(obr.get("offballrun_count_received_p30tip"), 2),
                "shot10sP30Tip": to_float(obr.get("offballrun_count_shotwithin10s_p30tip"), 2),
                "behindP30Tip": to_float(obr.get("behindrun_count_p30tip"), 2),
                "crossReceiverP30Tip": to_float(obr.get("crossreceiverrun_count_p30tip"), 2),
                "halfSpaceP30Tip": to_float(obr.get("pullinghalfspacerun_count_p30tip"), 2),
                "wideP30Tip": to_float(obr.get("pullingwiderun_count_p30tip"), 2),
                "overlapP30Tip": to_float(obr.get("overlaprun_count_p30tip"), 2),
                "underlapP30Tip": to_float(obr.get("underlaprun_count_p30tip"), 2),
                "supportP30Tip": to_float(obr.get("supportrun_count_p30tip"), 2),
                "comingShortP30Tip": to_float(obr.get("comingshortrun_count_p30tip"), 2),
            }

        players.append(
            {
                "id": uid,
                "playerId": int(player_id) if player_id.isdigit() else player_id,
                "name": name,
                "shortName": short_name,
                "team": team,
                "position": pos_code,
                "exactRole": pos_group,
                "matches": matches,
                "avgMinutes": to_float(row.get("minutes_full_all"), 1) or 90.0,
                "physical": physical,
                "offBall": off_ball,
            }
        )

    # Sort deterministically by matches desc, then psv99 desc
    players.sort(key=lambda p: (-(p["matches"]), -(p["physical"]["psv99"] or 0.0), p["name"]))

    # Compute positional averages for clean benchmarking
    pos_groups: dict[str, list[dict[str, Any]]] = {}
    for p in players:
        pos_groups.setdefault(p["position"], []).append(p)

    def avg_metric(arr: list[dict[str, Any]], section: str, key: str, digits: int = 1) -> float | None:
        vals = [
            x[section][key]
            for x in arr
            if x.get(section) and isinstance(x[section].get(key), (int, float))
        ]
        if not vals:
            return None
        return round(sum(vals) / len(vals), digits)

    position_averages: dict[str, dict[str, Any]] = {}
    for pos_code, arr in sorted(pos_groups.items()):
        position_averages[pos_code] = {
            "count": len(arr),
            "psv99": avg_metric(arr, "physical", "psv99", 2),
            "totalDistM": avg_metric(arr, "physical", "totalDistM", 0),
            "metersPerMin": avg_metric(arr, "physical", "metersPerMin", 1),
            "hsrDistM": avg_metric(arr, "physical", "hsrDistM", 0),
            "sprintDistM": avg_metric(arr, "physical", "sprintDistM", 0),
            "hiDistM": avg_metric(arr, "physical", "hiDistM", 0),
            "highAccel": avg_metric(arr, "physical", "highAccel", 1),
            "highDecel": avg_metric(arr, "physical", "highDecel", 1),
            "runsP30Tip": avg_metric(arr, "offBall", "runsP30Tip", 2),
            "dangerousP30Tip": avg_metric(arr, "offBall", "dangerousP30Tip", 2),
        }

    teams = sorted({p["team"] for p in players})
    obr_matched = sum(1 for p in players if p["offBall"] is not None)

    payload = {
        "metadata": {
            "source": "SkillCorner Open Data",
            "competition": "Australia A-League Men",
            "season": "2024/2025",
            "repositoryUrl": "https://github.com/SkillCorner/opendata",
            "licenseNote": (
                "Broadcast optical tracking aggregates (Physical & Off-Ball Runs) provided by "
                "SkillCorner Open Data. Non-commercial research & portfolio use with attribution."
            ),
            "physicalUnitNote": "Physical metrics are per-full-match averages (PSV99 in km/h, distances in meters).",
            "offBallUnitNote": "Off-Ball Run metrics are normalized per 30 minutes Team In Possession (P30 TIP).",
            "playerProfiles": len(players),
            "obrMatchedProfiles": obr_matched,
            "teamsCount": len(teams),
            "generatedAt": datetime.now(timezone.utc).isoformat(),
        },
        "positionAverages": position_averages,
        "players": players,
    }

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(payload, separators=(",", ":"), ensure_ascii=False)
    OUT_FILE.write_text(serialized, encoding="utf-8")
    size_kb = len(serialized.encode("utf-8")) / 1024
    print(
        f"SUCCESS: Wrote {OUT_FILE} ({size_kb:.1f} KiB) — "
        f"{len(players)} player-role profiles ({obr_matched} with Off-Ball Runs) across {len(teams)} teams."
    )


if __name__ == "__main__":
    main()
