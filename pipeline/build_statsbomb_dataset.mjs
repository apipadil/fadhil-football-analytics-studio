/**
 * Reproducible ETL Pipeline — Hudl StatsBomb Open Data (UEFA Euro 2024)
 * Source: https://github.com/statsbomb/open-data (Competition 55 · Season 282)
 * License: StatsBomb Public Data License (non-commercial portfolio/research with attribution)
 *
 * Usage: node pipeline/build_statsbomb_dataset.mjs
 * Output: src/data/statsbombEuro2024.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/statsbombEuro2024.json');
const EVENTS_DIR = path.resolve(__dirname, '../public/data/events');
const BASE_URL = 'https://raw.githubusercontent.com/statsbomb/open-data/master/data';
const COMP_ID = 55; // UEFA Euro
const SEASON_ID = 282; // 2024

// Published Karun Singh 12x8 Expected Threat (xT) baseline surface (rows: y=0..7, cols: x=0..11)
const XT_GRID = [
  [0.00638303, 0.00779616, 0.00844854, 0.00977659, 0.01126267, 0.01248344, 0.01473596, 0.0174506, 0.02122129, 0.02756312, 0.03485072, 0.03792593],
  [0.00750072, 0.00878589, 0.00942382, 0.0105949, 0.01214719, 0.0138454, 0.01611813, 0.01870347, 0.02401521, 0.02953272, 0.04066992, 0.04647721],
  [0.0088799, 0.00977745, 0.01001304, 0.01110462, 0.01269174, 0.01429128, 0.01685596, 0.01935132, 0.0241224, 0.02855202, 0.05491138, 0.06442595],
  [0.00941056, 0.01082722, 0.01016549, 0.01132376, 0.01262646, 0.01484598, 0.01689528, 0.0199707, 0.02385149, 0.03511326, 0.10805102, 0.25745362],
  [0.00941056, 0.01082722, 0.01016549, 0.01132376, 0.01262646, 0.01484598, 0.01689528, 0.0199707, 0.02385149, 0.03511326, 0.10805102, 0.25745362],
  [0.0088799, 0.00977745, 0.01001304, 0.01110462, 0.01269174, 0.01429128, 0.01685596, 0.01935132, 0.0241224, 0.02855202, 0.05491138, 0.06442595],
  [0.00750072, 0.00878589, 0.00942382, 0.0105949, 0.01214719, 0.0138454, 0.01611813, 0.01870347, 0.02401521, 0.02953272, 0.04066992, 0.04647721],
  [0.00638303, 0.00779616, 0.00844854, 0.00977659, 0.01126267, 0.01248344, 0.01473596, 0.0174506, 0.02122129, 0.02756312, 0.03485072, 0.03792593]
];

function getXT(x, y) {
  const col = Math.max(0, Math.min(11, Math.floor((x / 120) * 12)));
  const row = Math.max(0, Math.min(7, Math.floor((y / 80) * 8)));
  return XT_GRID[row][col];
}

function distToGoal(x, y) {
  return Math.hypot(120 - x, 40 - y);
}

function inOppBox(x, y) {
  return x >= 102 && y >= 18 && y <= 62;
}

function isProgressive(x1, y1, x2, y2) {
  if (x2 <= x1) return false;
  if (inOppBox(x2, y2) && !inOppBox(x1, y1)) return true;
  const d1 = distToGoal(x1, y1);
  const d2 = distToGoal(x2, y2);
  return d1 - d2 >= Math.max(10, d1 * 0.25);
}

function mapPositionGroup(posName = '') {
  const p = posName.toLowerCase();
  if (p.includes('goalkeeper')) return 'GK';
  if (p.includes('center back')) return 'CB';
  if (p.includes('back') || p.includes('wing back')) return 'FB';
  if (p.includes('defensive midfield') || p.includes('center midfield')) return 'CM';
  if (p.includes('wing') || p.includes('attacking midfield') || p.includes('left midfield') || p.includes('right midfield')) return 'W';
  if (p.includes('forward') || p.includes('striker')) return 'ST';
  return 'CM';
}

function normX(x) {
  return Number(((x / 120) * 100).toFixed(1));
}
function normY(y) {
  return Number(((y / 80) * 68).toFixed(1));
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => next()));
  return results;
}

// Target recognizable UEFA Euro 2024 showcase players across all 5 outfield positions (2 per role)
const FEATURED_PATTERNS = [
  { key: 'CB', match: /Aymeric Laporte/i },
  { key: 'CB', match: /William Saliba/i },
  { key: 'FB', match: /Marc Cucurella/i },
  { key: 'FB', match: /Jules Kound/i },
  { key: 'CM', match: /Rodrigo Hern.ndez Cascante/i },
  { key: 'CM', match: /Fabi.n Ruiz/i },
  { key: 'W', match: /Lamine Yamal/i },
  { key: 'W', match: /Bukayo Saka/i },
  { key: 'ST', match: /Cody Math.s Gakpo|Cody Gakpo/i },
  { key: 'ST', match: /Harry Kane/i }
];

async function main() {
  console.log('Fetching UEFA Euro 2024 match index from Hudl StatsBomb Open Data...');
  const matches = await fetchJson(`${BASE_URL}/matches/${COMP_ID}/${SEASON_ID}.json`);
  console.log(`Found ${matches.length} official UEFA Euro 2024 matches. Downloading event streams...`);

  const players = new Map();

  function getOrCreatePlayer(id, name, team) {
    if (!players.has(id)) {
      players.set(id, {
        id,
        name,
        team,
        matches: new Set(),
        minutes: 0,
        posCounts: {},
        events: 0,
        passesAttempted: 0,
        passesCompleted: 0,
        underPressurePasses: 0,
        underPressureCompleted: 0,
        progPasses: 0,
        progCarries: 0,
        xTPass: 0,
        xTCarry: 0,
        npShots: 0,
        npXG: 0,
        goals: 0,
        xA: 0,
        keyPasses: 0,
        boxEntries: 0,
        pressures: 0,
        counterpresses: 0,
        tacklesWon: 0,
        interceptions: 0,
        recoveries: 0,
        dribblesAttempted: 0,
        dribblesCompleted: 0,
        aerialsWon: 0,
        xSum: 0,
        ySum: 0,
        locCount: 0,
        heatmap: Array.from({ length: 4 }, () => Array(6).fill(0)),
        topCarries: [],
        topPasses: [],
        pressCoords: [],
        shots: []
      });
    }
    return players.get(id);
  }

  let totalEventsProcessed = 0;

  await runPool(matches, 8, async (m) => {
    const evts = await fetchJson(`${BASE_URL}/events/${m.match_id}.json`);
    totalEventsProcessed += evts.length;

    const opponentOf = (teamName) =>
      teamName === m.home_team.home_team_name ? m.away_team.away_team_name : m.home_team.home_team_name;

    // Match end minute
    let matchEndMin = 90;
    for (const e of evts) {
      if (e.period <= 4 && typeof e.minute === 'number' && e.minute > matchEndMin) {
        matchEndMin = e.minute;
      }
    }

    // Track on-pitch intervals per player in this match
    const onPitch = new Map(); // playerId -> { name, team, startMin, endMin }
    const shotXgById = new Map();

    for (const e of evts) {
      if (e.type?.name === 'Shot' && e.id) {
        shotXgById.set(e.id, Number(e.shot?.statsbomb_xg || 0));
      }
    }

    for (const e of evts) {
      const teamName = e.team?.name || '';
      if (e.type?.name === 'Starting XI' && Array.isArray(e.tactics?.lineup)) {
        for (const l of e.tactics.lineup) {
          onPitch.set(l.player.id, { name: l.player.name, team: teamName, startMin: 0, endMin: matchEndMin });
          const rec = getOrCreatePlayer(l.player.id, l.player.name, teamName);
          rec.matches.add(m.match_id);
          const posName = l.position?.name || 'Midfield';
          rec.posCounts[posName] = (rec.posCounts[posName] || 0) + 10;
        }
      } else if (e.type?.name === 'Substitution' && e.player?.id) {
        const subMin = Number(e.minute || 0);
        if (onPitch.has(e.player.id)) {
          onPitch.get(e.player.id).endMin = subMin;
        }
        const rep = e.substitution?.replacement;
        if (rep?.id) {
          onPitch.set(rep.id, { name: rep.name, team: teamName, startMin: subMin, endMin: matchEndMin });
          const rec = getOrCreatePlayer(rep.id, rep.name, teamName);
          rec.matches.add(m.match_id);
        }
      } else if (
        (e.foul_committed?.card?.name?.includes('Red') || e.bad_behaviour?.card?.name?.includes('Red')) &&
        e.player?.id &&
        onPitch.has(e.player.id)
      ) {
        onPitch.get(e.player.id).endMin = Number(e.minute || matchEndMin);
      }

      if (!e.player?.id) continue;
      const p = getOrCreatePlayer(e.player.id, e.player.name, teamName);
      p.events += 1;
      if (e.position?.name) {
        p.posCounts[e.position.name] = (p.posCounts[e.position.name] || 0) + 1;
      }

      if (Array.isArray(e.location) && e.location.length >= 2) {
        const [lx, ly] = e.location;
        p.xSum += lx;
        p.ySum += ly;
        p.locCount += 1;
        const c = Math.max(0, Math.min(5, Math.floor((lx / 120) * 6)));
        const r = Math.max(0, Math.min(3, Math.floor((ly / 80) * 4)));
        p.heatmap[r][c] += 1;
      }

      const tName = e.type?.name;
      const opp = opponentOf(teamName);

      if (tName === 'Pass' && e.location && e.pass?.end_location) {
        const [x1, y1] = e.location;
        const [x2, y2] = e.pass.end_location;
        const completed = !e.pass.outcome;
        p.passesAttempted += 1;
        if (e.under_pressure) p.underPressurePasses += 1;
        if (completed) {
          p.passesCompleted += 1;
          if (e.under_pressure) p.underPressureCompleted += 1;
          const xtDelta = Math.max(0, getXT(x2, y2) - getXT(x1, y1));
          p.xTPass += xtDelta;
          if (isProgressive(x1, y1, x2, y2)) {
            p.progPasses += 1;
            p.topPasses.push({
              x1: normX(x1),
              y1: normY(y1),
              x2: normX(x2),
              y2: normY(y2),
              xt: Number(xtDelta.toFixed(3)),
              label: `vs ${opp.slice(0, 3).toUpperCase()} ${e.minute}'`
            });
          }
          if (inOppBox(x2, y2) && !inOppBox(x1, y1)) p.boxEntries += 1;
          if (e.pass.assisted_shot_id) {
            p.keyPasses += 1;
            p.xA += shotXgById.get(e.pass.assisted_shot_id) || 0;
          }
        }
      } else if (tName === 'Carry' && e.location && e.carry?.end_location) {
        const [x1, y1] = e.location;
        const [x2, y2] = e.carry.end_location;
        const xtDelta = Math.max(0, getXT(x2, y2) - getXT(x1, y1));
        p.xTCarry += xtDelta;
        if (isProgressive(x1, y1, x2, y2)) {
          p.progCarries += 1;
          p.topCarries.push({
            x1: normX(x1),
            y1: normY(y1),
            x2: normX(x2),
            y2: normY(y2),
            xt: Number(xtDelta.toFixed(3)),
            label: `vs ${opp.slice(0, 3).toUpperCase()} ${e.minute}'`
          });
        }
        if (inOppBox(x2, y2) && !inOppBox(x1, y1)) p.boxEntries += 1;
      } else if (tName === 'Shot' && e.location && e.shot) {
        const isPen = e.shot.type?.name === 'Penalty';
        const xg = Number(e.shot.statsbomb_xg || 0);
        const outcome = e.shot.outcome?.name || 'Shot';
        if (!isPen) {
          p.npShots += 1;
          p.npXG += xg;
          if (outcome === 'Goal') p.goals += 1;
          p.shots.push({
            x: normX(e.location[0]),
            y: normY(e.location[1]),
            xg: Number(xg.toFixed(2)),
            outcome,
            label: `${outcome === 'Goal' ? 'GOAL' : outcome} (${xg.toFixed(2)} xG · ${opp.slice(0, 3).toUpperCase()} ${e.minute}')`
          });
        }
      } else if (tName === 'Pressure' && e.location) {
        p.pressures += 1;
        if (e.counterpress) p.counterpresses += 1;
        p.pressCoords.push([normX(e.location[0]), normY(e.location[1])]);
      } else if (tName === 'Duel' && e.duel) {
        const out = e.duel.outcome?.name || '';
        if (e.duel.type?.name === 'Tackle' && (out === 'Won' || out === 'Success In Play' || out === 'Success Out')) {
          p.tacklesWon += 1;
        }
        if (e.duel.type?.name === 'Aerial Lost') {
          // tracked if needed
        }
      } else if (tName === 'Interception') {
        const out = e.interception?.outcome?.name || '';
        if (out !== 'Lost In Play' && out !== 'Lost Out') p.interceptions += 1;
      } else if (tName === 'Ball Recovery') {
        p.recoveries += 1;
      } else if (tName === 'Dribble') {
        p.dribblesAttempted += 1;
        if (e.dribble?.outcome?.name === 'Complete') p.dribblesCompleted += 1;
      } else if (tName === 'Clearance' && e.clearance?.aerial_won) {
        p.aerialsWon += 1;
      }
    }

    for (const [pid, info] of onPitch.entries()) {
      const p = players.get(pid);
      if (p) p.minutes += Math.max(1, info.endMin - info.startMin);
    }
  });

  // Finalize per-90 stats for all outfield players with >= 270 minutes
  const qualified = [];
  for (const p of players.values()) {
    const primaryPosName =
      Object.entries(p.posCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Center Midfield';
    const posGroup = mapPositionGroup(primaryPosName);
    if (posGroup === 'GK' || p.minutes < 270) continue;

    const per90 = (v) => Number(((v / p.minutes) * 90).toFixed(2));
    const passPct = p.passesAttempted > 0 ? Number(((p.passesCompleted / p.passesAttempted) * 100).toFixed(1)) : 0;
    const pressResistPct =
      p.underPressurePasses >= 10
        ? Number(((p.underPressureCompleted / p.underPressurePasses) * 100).toFixed(1))
        : passPct;
    const dribblePct =
      p.dribblesAttempted >= 3
        ? Number(((p.dribblesCompleted / p.dribblesAttempted) * 100).toFixed(1))
        : 0;

    qualified.push({
      id: p.id,
      name: p.name,
      team: p.team,
      primaryPosName,
      position: posGroup,
      matches: p.matches.size,
      minutes: p.minutes,
      avgX: p.locCount ? normX(p.xSum / p.locCount) : 50,
      avgY: p.locCount ? normY(p.ySum / p.locCount) : 34,
      metrics: {
        xTPer90: Number((((p.xTPass + p.xTCarry) / p.minutes) * 90).toFixed(3)),
        progPassesPer90: per90(p.progPasses),
        progCarriesPer90: per90(p.progCarries),
        boxEntriesPer90: per90(p.boxEntries),
        npXGPer90: per90(p.npXG),
        xAPer90: per90(p.xA),
        keyPassesPer90: per90(p.keyPasses),
        pressuresPer90: per90(p.pressures),
        counterpressPer90: per90(p.counterpresses),
        defActionsPer90: per90(p.tacklesWon + p.interceptions + p.recoveries),
        dribblesWonPer90: per90(p.dribblesCompleted),
        passPct,
        pressResistPct,
        dribblePct
      },
      totals: {
        goals: p.goals,
        npXG: Number(p.npXG.toFixed(2)),
        xA: Number(p.xA.toFixed(2)),
        progPasses: p.progPasses,
        progCarries: p.progCarries,
        pressures: p.pressures
      },
      rawPitch: {
        heatmap: p.heatmap,
        topCarries: p.topCarries.sort((a, b) => b.xt - a.xt).slice(0, 7),
        topPasses: p.topPasses.sort((a, b) => b.xt - a.xt).slice(0, 7),
        pressCoords: p.pressCoords,
        shots: p.shots.sort((a, b) => b.xg - a.xg).slice(0, 10)
      }
    });
  }

  // Compute empirical tournament positional percentiles (0..99)
  const byPos = {};
  for (const q of qualified) {
    if (!byPos[q.position]) byPos[q.position] = [];
    byPos[q.position].push(q);
  }

  function percentile(posGroup, metricKey, val) {
    const arr = (byPos[posGroup] || []).map((x) => x.metrics[metricKey]).sort((a, b) => a - b);
    if (!arr.length) return 50;
    const below = arr.filter((v) => v <= val).length;
    return Math.max(5, Math.min(99, Math.round((below / arr.length) * 100)));
  }

  function clusterPressZones(coords) {
    // 6x4 coarse grid clustering of real pressure locations -> top 4 zones
    const bins = new Map();
    for (const [x, y] of coords) {
      const cx = Math.min(5, Math.floor((x / 100) * 6));
      const cy = Math.min(3, Math.floor((y / 68) * 4));
      const key = `${cx}-${cy}`;
      if (!bins.has(key)) bins.set(key, { sx: 0, sy: 0, n: 0 });
      const b = bins.get(key);
      b.sx += x;
      b.sy += y;
      b.n += 1;
    }
    return Array.from(bins.values())
      .sort((a, b) => b.n - a.n)
      .slice(0, 4)
      .map((b) => ({
        x: Number((b.sx / b.n).toFixed(1)),
        y: Number((b.sy / b.n).toFixed(1)),
        count: b.n,
        r: Number(Math.max(5, Math.min(11, 4 + Math.sqrt(b.n) * 1.4)).toFixed(2)),
        label: `${b.n} Pressures`
      }));
  }

  function normalizeHeatmap(grid) {
    const maxVal = Math.max(1, ...grid.flat());
    return grid.map((row) => row.map((v) => Number((v / maxVal).toFixed(2))));
  }

  // Pick featured players across all 5 positions
  const featured = [];
  const usedIds = new Set();
  for (const fp of FEATURED_PATTERNS) {
    const found = qualified.find((q) => !usedIds.has(q.id) && fp.match.test(q.name));
    if (found) {
      usedIds.add(found.id);
      featured.push(found);
    }
  }

  // Ensure at least 2 players per position group if any pattern missed
  for (const pos of ['CB', 'FB', 'CM', 'W', 'ST']) {
    const count = featured.filter((f) => f.position === pos).length;
    if (count < 2) {
      const extras = (byPos[pos] || [])
        .filter((q) => !usedIds.has(q.id))
        .sort((a, b) => b.minutes - a.minutes)
        .slice(0, 2 - count);
      for (const ex of extras) {
        usedIds.add(ex.id);
        featured.push(ex);
      }
    }
  }

  // Position-specific tactical radar axes (tailored to each role's real tactical demands!)
  const RADAR_AXES_BY_POS = {
    CB: [
      { key: 'progPassesPer90', label: 'Prog. Passes' },
      { key: 'passPct', label: 'Pass Acc %' },
      { key: 'pressResistPct', label: 'Press Resist.' },
      { key: 'progCarriesPer90', label: 'Step-In Carries' },
      { key: 'defActionsPer90', label: 'Def. Actions' },
      { key: 'xTPer90', label: 'Build-Up xT' }
    ],
    FB: [
      { key: 'xTPer90', label: 'Expected Threat' },
      { key: 'progCarriesPer90', label: 'Prog. Carries' },
      { key: 'progPassesPer90', label: 'Prog. Passes' },
      { key: 'boxEntriesPer90', label: 'Box Entries' },
      { key: 'defActionsPer90', label: 'Def. Actions' },
      { key: 'pressuresPer90', label: 'Press Volume' }
    ],
    CM: [
      { key: 'progPassesPer90', label: 'Prog. Passes' },
      { key: 'pressResistPct', label: 'Press Resist.' },
      { key: 'xTPer90', label: 'Expected Threat' },
      { key: 'defActionsPer90', label: 'Recov.+Tackles' },
      { key: 'counterpressPer90', label: 'Counter-Press' },
      { key: 'progCarriesPer90', label: 'Ball Carrying' }
    ],
    W: [
      { key: 'xTPer90', label: 'Expected Threat' },
      { key: 'progCarriesPer90', label: 'Prog. Carries' },
      { key: 'boxEntriesPer90', label: 'Box Entries' },
      { key: 'xAPer90', label: 'Expected Ast.' },
      { key: 'npXGPer90', label: 'npXG / 90' },
      { key: 'dribblesWonPer90', label: '1v1 Dribbles' }
    ],
    ST: [
      { key: 'npXGPer90', label: 'npXG / 90' },
      { key: 'boxEntriesPer90', label: 'Box Entries' },
      { key: 'xAPer90', label: 'Link-Up xA' },
      { key: 'xTPer90', label: 'Final-3rd xT' },
      { key: 'pressuresPer90', label: 'High Pressing' },
      { key: 'progCarriesPer90', label: 'Channel Carries' }
    ]
  };

  const formattedFeatured = featured.map((p) => {
    const axes = RADAR_AXES_BY_POS[p.position] || RADAR_AXES_BY_POS.CM;
    const radar = axes.map((a) => ({
      metric: a.label,
      key: a.key,
      percentile: percentile(p.position, a.key, p.metrics[a.key]),
      posMedian: 50,
      rawValue: p.metrics[a.key]
    }));

    return {
      id: `SB-${p.id}`,
      statsbombPlayerId: p.id,
      name: p.name,
      team: p.team,
      position: p.position,
      exactRole: p.primaryPosName,
      matches: p.matches,
      minutes: p.minutes,
      avgPos: { x: p.avgX, y: p.avgY },
      metrics: p.metrics,
      totals: p.totals,
      radar,
      peerPoolSize: (byPos[p.position] || []).length
    };
  });

  // Position pool averages (real empirical Euro 2024 averages per position!)
  const positionAverages = {};
  for (const [pos, arr] of Object.entries(byPos)) {
    const avg = (k) => Number((arr.reduce((s, x) => s + x.metrics[k], 0) / arr.length).toFixed(2));
    positionAverages[pos] = {
      sampleSizePlayers: arr.length,
      minMinutesFilter: 270,
      xTPer90: Number((arr.reduce((s, x) => s + x.metrics.xTPer90, 0) / arr.length).toFixed(3)),
      progPassesPer90: avg('progPassesPer90'),
      progCarriesPer90: avg('progCarriesPer90'),
      boxEntriesPer90: avg('boxEntriesPer90'),
      npXGPer90: avg('npXGPer90'),
      xAPer90: avg('xAPer90'),
      pressuresPer90: avg('pressuresPer90'),
      defActionsPer90: avg('defActionsPer90'),
      passPct: avg('passPct')
    };
  }

  // Compact screener index for all qualified outfield players (>= 270 min)
  const METRIC_KEYS = [
    'xTPer90',
    'progPassesPer90',
    'progCarriesPer90',
    'boxEntriesPer90',
    'npXGPer90',
    'xAPer90',
    'keyPassesPer90',
    'pressuresPer90',
    'counterpressPer90',
    'defActionsPer90',
    'dribblesWonPer90',
    'passPct',
    'pressResistPct',
    'dribblePct'
  ];

  const screenerPlayers = [...qualified]
    .sort((a, b) => b.minutes - a.minutes || b.metrics.xTPer90 - a.metrics.xTPer90)
    .map((p) => {
      const percentiles = {};
      for (const mk of METRIC_KEYS) {
        percentiles[mk] = percentile(p.position, mk, p.metrics[mk]);
      }
      return {
        id: `SB-${p.id}`,
        statsbombPlayerId: p.id,
        name: p.name,
        team: p.team,
        position: p.position,
        exactRole: p.primaryPosName,
        matches: p.matches,
        minutes: p.minutes,
        metrics: p.metrics,
        totals: p.totals,
        percentiles,
        peerPoolSize: (byPos[p.position] || []).length,
        featured: usedIds.has(p.id)
      };
    });

  // Export per-player Event Pitch JSON files on demand for ALL qualified outfield players
  fs.mkdirSync(EVENTS_DIR, { recursive: true });
  for (const existing of fs.readdirSync(EVENTS_DIR)) {
    if (existing.endsWith('.json')) {
      fs.unlinkSync(path.join(EVENTS_DIR, existing));
    }
  }
  let totalEventBytes = 0;
  for (const p of qualified) {
    const playerId = `SB-${p.id}`;
    const eventPayload = {
      id: playerId,
      avgPos: { x: p.avgX, y: p.avgY },
      pitch: {
        heatmapNorm: normalizeHeatmap(p.rawPitch.heatmap),
        heatmapRaw: p.rawPitch.heatmap,
        carries: p.rawPitch.topCarries,
        passes: p.rawPitch.topPasses,
        pressZones: clusterPressZones(p.rawPitch.pressCoords),
        shots: p.rawPitch.shots
      }
    };
    const serialized = JSON.stringify(eventPayload);
    totalEventBytes += Buffer.byteLength(serialized, 'utf-8');
    fs.writeFileSync(path.join(EVENTS_DIR, `${playerId}.json`), serialized, 'utf-8');
  }

  const output = {
    metadata: {
      source: 'Hudl StatsBomb Open Data',
      repositoryUrl: 'https://github.com/statsbomb/open-data',
      licenseNote: 'Data provided by Hudl StatsBomb Open Data (non-commercial portfolio & research use with attribution).',
      competition: 'UEFA Euro 2024',
      competitionId: COMP_ID,
      seasonId: SEASON_ID,
      matchesProcessed: matches.length,
      totalEventsProcessed,
      qualifiedOutfieldPlayers: qualified.length,
      eventPitchPlayers: qualified.length,
      minMinutesFilter: 270,
      generatedAt: new Date().toISOString()
    },
    positionAverages,
    players: formattedFeatured,
    screenerPlayers
  };

  fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`SUCCESS: Wrote ${OUT_FILE}`);
  console.log(`SUCCESS: Wrote ${qualified.length} per-player event pitch files to ${EVENTS_DIR} (${(totalEventBytes / 1024).toFixed(1)} KiB total, avg ${(totalEventBytes / qualified.length / 1024).toFixed(2)} KiB/player).`);
  console.log(`Processed ${matches.length} matches, ${totalEventsProcessed.toLocaleString()} events, ${qualified.length} qualified players (>=270 min).`);
  console.log('Featured players:', formattedFeatured.map((x) => `${x.name} (${x.team}, ${x.position}, ${x.minutes}m)`).join(' | '));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
