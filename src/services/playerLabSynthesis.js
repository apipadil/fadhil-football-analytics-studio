import {
  FOOTBALL_WORKLOAD,
  FOOTBALL_MOBILITY_SCREEN,
  POSITION_BENCHMARKS
} from '../data/footballData.js';

/**
 * Dynamic tactical formations for Squad Overview pitch map (10 outfield slots each).
 * Coordinates use standardized 100 x 68 pitch space (attack -> right).
 */
export const FORMATIONS = {
  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    style: 'High-Press Wing Play',
    slots: [
      { slotId: 'LB', label: 'LB', posGroup: 'FB', x: 26, y: 12 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 20, y: 27 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 20, y: 41 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', x: 26, y: 56 },
      { slotId: 'DM', label: 'DM', posGroup: 'CM', x: 43, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 56, y: 20 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 56, y: 48 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', x: 77, y: 13 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', x: 84, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', x: 77, y: 55 }
    ]
  },
  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    style: 'Double Pivot Control',
    slots: [
      { slotId: 'LB', label: 'LB', posGroup: 'FB', x: 25, y: 12 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 19, y: 27 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 19, y: 41 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', x: 25, y: 56 },
      { slotId: 'LDM', label: 'LDM', posGroup: 'CM', x: 44, y: 25 },
      { slotId: 'RDM', label: 'RDM', posGroup: 'CM', x: 44, y: 43 },
      { slotId: 'LAM', label: 'LAM', posGroup: 'W', x: 67, y: 14 },
      { slotId: 'CAM', label: 'CAM', posGroup: 'W', x: 66, y: 34 },
      { slotId: 'RAM', label: 'RAM', posGroup: 'W', x: 67, y: 54 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', x: 85, y: 34 }
    ]
  },
  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    style: 'Wing-Back Width & Twin 9s',
    slots: [
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 20, y: 17 },
      { slotId: 'CCB', label: 'CCB', posGroup: 'CB', x: 17, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 20, y: 51 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', x: 46, y: 10 },
      { slotId: 'DM', label: 'DM', posGroup: 'CM', x: 42, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 58, y: 22 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 58, y: 46 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', x: 46, y: 58 },
      { slotId: 'LST', label: 'LST', posGroup: 'ST', x: 82, y: 25 },
      { slotId: 'RST', label: 'RST', posGroup: 'ST', x: 82, y: 43 }
    ]
  },
  '3-4-3': {
    id: '3-4-3',
    label: '3-4-3',
    style: 'Box Midfield & Front Three',
    slots: [
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 20, y: 17 },
      { slotId: 'CCB', label: 'CCB', posGroup: 'CB', x: 17, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 20, y: 51 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', x: 48, y: 11 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 48, y: 27 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 48, y: 41 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', x: 48, y: 57 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', x: 77, y: 15 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', x: 84, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', x: 77, y: 53 }
    ]
  },
  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    style: 'Compact Mid-Block & Direct Pairs',
    slots: [
      { slotId: 'LB', label: 'LB', posGroup: 'FB', x: 24, y: 12 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 19, y: 27 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 19, y: 41 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', x: 24, y: 56 },
      { slotId: 'LM', label: 'LM', posGroup: 'W', x: 54, y: 12 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 50, y: 27 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 50, y: 41 },
      { slotId: 'RM', label: 'RM', posGroup: 'W', x: 54, y: 56 },
      { slotId: 'LST', label: 'LST', posGroup: 'ST', x: 81, y: 25 },
      { slotId: 'RST', label: 'RST', posGroup: 'ST', x: 81, y: 43 }
    ]
  }
};

export const FORMATION_KEYS = Object.keys(FORMATIONS);

function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function seededUnit(seedStr, salt = 0) {
  const h = hashString(`${seedStr}:${salt}`);
  return (h % 1000) / 1000;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function roundTo(val, digits = 2) {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

/**
 * Extracts a clean, recognizable football shirt/display name from full StatsBomb names
 * (e.g., "Lamine Yamal Nasraoui Ebana" -> "Yamal", "Kylian Mbappé Lottin" -> "Mbappé",
 * "Virgil van Dijk" -> "van Dijk", "William Saliba" -> "Saliba").
 */
export function formatFootballShortName(fullName = '') {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] || '';
  if (parts.length === 2) return parts[1];
  const second = parts[1].toLowerCase();
  if (['van', 'de', 'da', 'di', 'del', 'la', 'le', 'dos'].includes(second)) {
    return parts.slice(1, 3).join(' ');
  }
  return parts[1];
}

const DEMO_DATES = ['2026-07-10', '2026-09-05', '2026-10-25', '2026-12-10'];

/**
 * Generates deterministic, position-calibrated illustrative testing series
 * for a player who has no uploaded/logged private club force-plate data.
 */
export function synthesizeBenchmarkTestsForPlayer(player) {
  const pos = player?.position || 'CM';
  const spec = POSITION_BENCHMARKS[pos] || POSITION_BENCHMARKS.CM;
  const id = player?.id || 'UNKNOWN';
  const rows = [];

  const testEntries = Object.entries(spec.tests || {});
  testEntries.forEach(([testKey, cfg], idx) => {
    const [test, unit] = testKey.split('|');
    const [low, high] = cfg.pro || [1, 2];
    const span = Math.max(0.01, high - low);
    const u = seededUnit(id, idx + 11);
    const lowerIsBetter = unit === 's';
    // Anchor cleanly inside Senior Pro corridor (faster times toward low, higher scores toward high)
    const targetLatest = lowerIsBetter
      ? low + span * (0.12 + u * 0.48)
      : low + span * (0.4 + u * 0.52);
    const digits = unit === 's' ? 2 : unit === 'km/h' ? 1 : unit === 'cm' ? 1 : 0;

    DEMO_DATES.forEach((date, dIdx) => {
      const progress = (dIdx - 3) * 0.012; // gentle seasonal progression
      const jitter = dIdx === 3 ? 0 : (seededUnit(id, idx * 31 + dIdx) - 0.5) * span * 0.1;
      const val = lowerIsBetter
        ? targetLatest * (1 - progress) + jitter
        : targetLatest * (1 + progress) + jitter;
      rows.push({
        date,
        athlete_id: id,
        test,
        value: roundTo(val, digits),
        unit,
        _synthetic: true
      });
    });
  });

  return rows;
}

/**
 * Generates deterministic illustrative 21-day MD-4->MD+2 workload microcycle
 * for a player without private club GPS/RPE logs.
 */
export function synthesizeBenchmarkWorkloadForPlayer(player) {
  const id = player?.id || 'UNKNOWN';
  const baseTemplate =
    player?.position === 'W' || player?.position === 'ST'
      ? FOOTBALL_WORKLOAD['W-07']
      : FOOTBALL_WORKLOAD['FB-01'];

  // Scale slightly by Euro 2024 pressing demand when available
  const pressRatio =
    typeof player?.metrics?.pressuresPer90 === 'number'
      ? clamp(player.metrics.pressuresPer90 / 15, 0.86, 1.14)
      : 1.0;

  return baseTemplate.map((d, idx) => {
    const jitter = 0.96 + seededUnit(id, 100 + idx) * 0.08;
    const scale = d.duration === 0 ? 1 : pressRatio * jitter;
    return {
      ...d,
      rpe: d.rpe === 0 ? 0 : roundTo(clamp(d.rpe * scale, 1.5, 9.5), 1),
      hsrM: d.hsrM === 0 ? 0 : Math.round(d.hsrM * scale),
      wellness: roundTo(clamp(d.wellness + (seededUnit(id, 200 + idx) - 0.5) * 0.5, 2.8, 4.9), 1)
    };
  });
}

/**
 * Generates deterministic illustrative bilateral ROM/mobility screening
 * for a player without private clinical logs.
 */
export function synthesizeBenchmarkMobilityForPlayer(player) {
  const id = player?.id || 'UNKNOWN';
  const base = FOOTBALL_MOBILITY_SCREEN['FB-01'];
  return base.map((m, idx) => {
    if (!m.bilateral) {
      const delta = roundTo((seededUnit(id, 300 + idx) - 0.5) * 4, 1);
      return {
        ...m,
        cur: roundTo((m.cur || 0) + delta, 1)
      };
    }
    const shiftL = roundTo((seededUnit(id, 310 + idx) - 0.5) * 3, 1);
    const shiftR = roundTo((seededUnit(id, 320 + idx) - 0.5) * 3, 1);
    return {
      ...m,
      curL: roundTo(m.curL + shiftL, 1),
      curR: roundTo(m.curR + shiftR, 1)
    };
  });
}

/**
 * Builds a complete S&C + Scouting studio profile for ANY player
 * (Club template athlete, any of the 166 Euro 2024 players, or CSV athlete),
 * applying any client-side saved overrides cleanly.
 */
export function buildStudioPlayerProfile(rawPlayer, footballSquad = [], customOverride = null, hasRealTestRows = false) {
  if (!rawPlayer) return footballSquad[0];

  const existingSquad = footballSquad.find((p) => p.id === rawPlayer.id);
  if (existingSquad) {
    return {
      ...existingSquad,
      name: existingSquad.codeName || existingSquad.id,
      shortLabel: existingSquad.id,
      team: 'Club S&C Template',
      nordbord: customOverride?.nordbord || existingSquad.nordbord,
      matchGPS: customOverride?.matchGPS || existingSquad.matchGPS,
      isSimulatedBenchmark: !customOverride,
      dataOrigin: customOverride ? 'Client Edited (Local)' : 'Template Cohort',
      badge: customOverride ? 'Edited' : 'Template',
      badgeTone: customOverride ? 'default' : 'demo'
    };
  }

  const pos = rawPlayer.position || 'CM';
  const spec = POSITION_BENCHMARKS[pos] || POSITION_BENCHMARKS.CM;
  const id = rawPlayer.id;

  const u1 = seededUnit(id, 1);
  const u2 = seededUnit(id, 2);
  const u3 = seededUnit(id, 3);

  const mid = ([a, b], t) => a + (b - a) * t;
  const baseLeftN = Math.round(375 + u1 * 75);
  const asymFactor = 0.93 + u2 * 0.11;
  const baseRightN = Math.round(baseLeftN * asymFactor);

  const defaultNordbord = {
    leftN: baseLeftN,
    rightN: baseRightN,
    baselineLeftN: baseLeftN - 10,
    baselineRightN: baseRightN - 6
  };

  const defaultMatchGPS = {
    totalDistanceKm: roundTo(mid(spec.matchGPS.totalDistanceKm, 0.25 + u1 * 0.55), 1),
    hsrM: Math.round(mid(spec.matchGPS.hsrM, 0.25 + u2 * 0.55)),
    sprintM: Math.round(mid(spec.matchGPS.sprintM, 0.25 + u3 * 0.55))
  };

  const shortName = rawPlayer.name ? formatFootballShortName(rawPlayer.name) : id;

  const isEdited = Boolean(customOverride || hasRealTestRows);

  return {
    id,
    name: rawPlayer.name || id,
    shortLabel: shortName,
    codeName: `${rawPlayer.name || id} (${rawPlayer.team || 'Euro 2024'})`,
    team: rawPlayer.team || 'UEFA Euro 2024',
    position: pos,
    exactRole: rawPlayer.exactRole || spec.label,
    minutes: rawPlayer.minutes,
    matches: rawPlayer.matches,
    metrics: rawPlayer.metrics,
    totals: rawPlayer.totals,
    percentiles: rawPlayer.percentiles,
    age: 'Euro 24',
    heightCm: '—',
    massKg: Math.round(72 + u3 * 10),
    foot: '—',
    tier: 'UEFA Euro 2024 · Hudl StatsBomb',
    readinessFlag: isEdited ? 'Client Profile Active' : 'Benchmark / Demo',
    summary: rawPlayer.metrics
      ? `${rawPlayer.name} (${rawPlayer.team}) logged ${rawPlayer.minutes} min across ${rawPlayer.matches} Euro 2024 matches (${rawPlayer.metrics.xTPer90.toFixed(3)} xT/90, ${rawPlayer.metrics.pressuresPer90.toFixed(1)} pressures/90). Physical lab & NordBord panels below use position-calibrated FIFA/PubMed benchmarks until real club test observations are logged.`
      : `Custom uploaded athlete profile (${id}) benchmarked against Senior Pro ${spec.label} norms.`,
    scoutVerdict: `${spec.label} — ${spec.archetype}`,
    nordbord: customOverride?.nordbord || defaultNordbord,
    matchGPS: customOverride?.matchGPS || defaultMatchGPS,
    isSimulatedBenchmark: !isEdited,
    dataOrigin: isEdited ? 'Client Logged (Local)' : 'Benchmark / Demo',
    badge: isEdited ? 'Local' : 'Benchmark / Demo',
    badgeTone: isEdited ? 'default' : 'demo'
  };
}

/**
 * Builds the unified player catalog across the 166 Euro 2024 players,
 * 6 club S&C template records, and any custom CSV athlete IDs.
 */
export function buildUnifiedStudioPlayers(footballSquad = [], euroPlayers = [], testResults = [], customProfiles = {}) {
  const seen = new Set();
  const catalog = [];

  const loggedIds = new Set(
    testResults.filter((r) => !r._synthetic).map((r) => r.athlete_id)
  );
  const templateIds = new Set(footballSquad.map((p) => p.id));

  // 1. All 166 UEFA Euro 2024 players (primary searchable pool)
  for (const ep of euroPlayers) {
    if (!ep?.id || seen.has(ep.id)) continue;
    seen.add(ep.id);
    const hasCustom = Boolean(customProfiles[ep.id] || loggedIds.has(ep.id));
    catalog.push({
      id: ep.id,
      name: ep.name,
      shortName: formatFootballShortName(ep.name),
      team: ep.team,
      position: ep.position,
      exactRole: ep.exactRole,
      minutes: ep.minutes,
      matches: ep.matches,
      metrics: ep.metrics,
      totals: ep.totals,
      percentiles: ep.percentiles,
      metaText: `${ep.minutes}m`,
      badge: hasCustom ? 'Local' : 'Benchmark / Demo',
      badgeTone: hasCustom ? 'default' : 'demo',
      sourceType: 'euro2024'
    });
  }

  // 2. Club S&C Template athletes (n=6)
  for (const sp of footballSquad) {
    if (!sp?.id || seen.has(sp.id)) continue;
    seen.add(sp.id);
    catalog.push({
      id: sp.id,
      name: sp.codeName || sp.id,
      shortName: sp.id,
      team: 'Club S&C Template',
      position: sp.position,
      exactRole: sp.exactRole,
      metaText: 'Template Lab',
      badge: 'Template',
      badgeTone: 'demo',
      sourceType: 'template'
    });
  }

  // 3. Any custom CSV athlete IDs not already present
  for (const id of loggedIds) {
    if (seen.has(id) || templateIds.has(id)) continue;
    seen.add(id);
    catalog.push({
      id,
      name: `${id} (CSV Athlete)`,
      shortName: id,
      team: 'Uploaded CSV',
      position: 'CM',
      exactRole: 'Uploaded Football Athlete',
      metaText: 'CSV',
      badge: 'CSV',
      badgeTone: 'default',
      sourceType: 'csv'
    });
  }

  return catalog;
}

/**
 * Auto-populates all 10 tactical slots for a given formation from the Euro 2024 pool
 * (prioritizing top minutes/xT players matching each slot's position group).
 */
export function buildDefaultFormationLineup(formationKey, allPlayers = []) {
  const form = FORMATIONS[formationKey] || FORMATIONS['4-3-3'];
  const euroPool = allPlayers.filter((p) => p.sourceType === 'euro2024');
  const pool = euroPool.length >= 10 ? euroPool : allPlayers;

  const used = new Set();
  const lineup = {};

  // Recognizable Euro 2024 stars preferred when matching slot group
  const PREFERRED_BY_GROUP = {
    CB: [/Saliba/i, /Laporte/i, /Virgil van Dijk/i, /Rüdiger|Rudiger/i],
    FB: [/Cucurella/i, /Kound/i, /Carvajal/i, /Walker/i],
    CM: [/Rodrigo Hern/i, /Fabi.n Ruiz/i, /Kroos/i, /Bellingham/i, /Rice/i],
    W: [/Lamine Yamal/i, /Mbapp/i, /Saka/i, /Wirtz/i, /Nicholas Williams/i],
    ST: [/Kane/i, /Morata/i, /Gakpo/i, /Ronaldo/i]
  };

  for (const slot of form.slots) {
    const prefs = PREFERRED_BY_GROUP[slot.posGroup] || [];
    let chosen = null;
    for (const rx of prefs) {
      const hit = pool.find((p) => !used.has(p.id) && p.position === slot.posGroup && rx.test(p.name));
      if (hit) {
        chosen = hit;
        break;
      }
    }
    if (!chosen) {
      chosen =
        pool.find((p) => !used.has(p.id) && p.position === slot.posGroup) ||
        pool.find((p) => !used.has(p.id)) ||
        pool[0];
    }
    if (chosen) {
      used.add(chosen.id);
      lineup[slot.slotId] = chosen.id;
    }
  }

  return lineup;
}
