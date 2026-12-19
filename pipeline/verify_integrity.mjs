import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseTestingCSV,
  computeSeriesStats,
  computePlayerBenchmarkCard,
  computeWorkloadMetrics
} from '../src/services/footballAnalytics.js';
import {
  FOOTBALL_SQUAD,
  INITIAL_FOOTBALL_TESTS,
  FOOTBALL_WORKLOAD,
  POSITION_BENCHMARKS
} from '../src/data/footballData.js';
import {
  filterAndSortScreener,
  resolveComparisonPlayer
} from '../src/services/screenerUtils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sbPath = path.resolve(__dirname, '../src/data/statsbombEuro2024.json');
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf-8'));

// 1. Verify real Hudl StatsBomb Open Data integrity
if (sb.metadata.matchesProcessed !== 51 || sb.metadata.totalEventsProcessed < 180000) {
  throw new Error(`Unexpected StatsBomb dataset metadata: ${JSON.stringify(sb.metadata)}`);
}
if (!Array.isArray(sb.players) || sb.players.length < 10) {
  throw new Error('Expected at least 10 featured UEFA Euro 2024 players.');
}
if (!Array.isArray(sb.screenerPlayers) || sb.screenerPlayers.length !== sb.metadata.qualifiedOutfieldPlayers) {
  throw new Error(
    `Expected screenerPlayers array with ${sb.metadata.qualifiedOutfieldPlayers} qualified players, got ${sb.screenerPlayers?.length}`
  );
}
const requiredScreenerMetrics = [
  'xTPer90',
  'npXGPer90',
  'pressResistPct',
  'progPassesPer90',
  'progCarriesPer90',
  'xAPer90',
  'defActionsPer90',
  'passPct',
  'pressuresPer90'
];
for (const sp of sb.screenerPlayers) {
  if (!sp.id || !sp.name || !sp.team || !sp.position || typeof sp.featured !== 'boolean') {
    throw new Error(`Malformed screenerPlayer metadata: ${JSON.stringify(sp)}`);
  }
  if (sp.minutes < 270) {
    throw new Error(`Screener player ${sp.name} has minutes < 270: ${sp.minutes}`);
  }
  for (const mk of requiredScreenerMetrics) {
    if (typeof sp.metrics?.[mk] !== 'number' || !Number.isFinite(sp.metrics[mk])) {
      throw new Error(`Invalid screener metric ${mk} on ${sp.name}`);
    }
  }
  if (!sp.percentiles || typeof sp.percentiles.xTPer90 !== 'number') {
    throw new Error(`Missing positional percentiles on screenerPlayer ${sp.name}`);
  }
}
for (const pos of ['CB', 'FB', 'CM', 'W', 'ST']) {
  const count = sb.players.filter((p) => p.position === pos).length;
  if (count < 2) throw new Error(`Expected >= 2 Euro 2024 players for position ${pos}, got ${count}`);
  const screenerCount = sb.screenerPlayers.filter((p) => p.position === pos).length;
  if (screenerCount < 10) throw new Error(`Expected >= 10 screenerPlayers for ${pos}, got ${screenerCount}`);
  if (!POSITION_BENCHMARKS[pos]?.supportingComponents?.length) {
    throw new Error(`Missing supportingComponents for position ${pos}`);
  }
}

// 2. Verify positional benchmark prioritization (Core vs Supporting) & COD Deficit
for (const player of FOOTBALL_SQUAD) {
  const card = computePlayerBenchmarkCard(player, INITIAL_FOOTBALL_TESTS, 'pro');
  if (card.items.length !== 8) throw new Error(`${player.id}: expected 8 battery tests`);
  if (!card.items.some((i) => i.priority === 'Core')) throw new Error(`${player.id}: missing Core test priority`);
  if (card.codDeficit === null) throw new Error(`${player.id}: missing COD Deficit`);
}

// 3. Verify strict CSV parser & duplicate guard
const csvOk = parseTestingCSV('date,athlete_id,test,value,unit\n2026-12-11,FB-01,10 m Sprint,1.68,s');
if (csvOk.length !== 1) throw new Error('CSV parser failed on valid row');
let rejectedDup = false;
try {
  parseTestingCSV('date,athlete_id,test,value,unit\n2026-12-11,FB-01,10 m Sprint,1.68,s\n2026-12-11,FB-01,10 m Sprint,1.67,s');
} catch {
  rejectedDup = true;
}
if (!rejectedDup) throw new Error('CSV parser failed to reject duplicate observation');

// 4. Verify longitudinal stats & EWMA ACWR
const fb1 = computeSeriesStats(
  INITIAL_FOOTBALL_TESTS.filter((r) => r.athlete_id === 'FB-01'),
  INITIAL_FOOTBALL_TESTS,
  '10 m Sprint',
  's',
  'FB',
  'pro'
);
const wl = computeWorkloadMetrics(FOOTBALL_WORKLOAD['FB-01']);

// 5. Verify TournamentScreener filtering, sorting, NaN safety & non-featured comparison resolver
const wingers = filterAndSortScreener(sb.screenerPlayers, {
  position: 'W',
  team: 'Spain',
  minMinutes: 300,
  minXT: 0.2,
  minNpXG: 0,
  minPressResist: 60,
  query: '',
  sortKey: 'xTPer90',
  sortDir: 'desc'
});
if (wingers.length < 1 || wingers.some((p) => p.position !== 'W' || p.team !== 'Spain' || p.minutes < 300)) {
  throw new Error('Screener position/team/minutes filter failed.');
}
for (let i = 1; i < wingers.length; i += 1) {
  if (wingers[i].metrics.xTPer90 > wingers[i - 1].metrics.xTPer90) {
    throw new Error('Screener descending sort failed.');
  }
}
const emptyRes = filterAndSortScreener(sb.screenerPlayers, {
  position: 'CB',
  minXT: 9.9,
  minNpXG: Number.NaN,
  minPressResist: undefined
});
if (emptyRes.length !== 0) {
  throw new Error('Expected empty array for impossible xT threshold.');
}
const nanSafe = filterAndSortScreener(sb.screenerPlayers, {
  position: 'ALL',
  minMinutes: Number.NaN,
  minXT: '',
  minNpXG: null,
  minPressResist: undefined
});
if (nanSafe.length !== sb.screenerPlayers.length) {
  throw new Error(`Expected NaN-safe defaults to return all ${sb.screenerPlayers.length}, got ${nanSafe.length}`);
}
const nonFeatured = sb.screenerPlayers.find((p) => !p.featured);
const resolvedComp = resolveComparisonPlayer(nonFeatured.id, sb.players, sb.screenerPlayers);
if (!resolvedComp || resolvedComp.id !== nonFeatured.id || !resolvedComp.percentiles) {
  throw new Error('resolveComparisonPlayer failed for non-featured Euro 2024 player.');
}

console.log('INTEGRITY_CHECK_PASSED', {
  statsbombMatches: sb.metadata.matchesProcessed,
  statsbombEvents: sb.metadata.totalEventsProcessed,
  statsbombFeaturedPlayers: sb.players.length,
  statsbombQualifiedPool: sb.metadata.qualifiedOutfieldPlayers,
  screenerPlayers: sb.screenerPlayers.length,
  spainWingersMatched: wingers.length,
  nonFeaturedResolved: resolvedComp.name,
  fb1Sprint10Bench: fb1.benchmarkEval.status,
  fb1Acwr: wl.latest.acwr
});
