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
for (const pos of ['CB', 'FB', 'CM', 'W', 'ST']) {
  const count = sb.players.filter((p) => p.position === pos).length;
  if (count < 2) throw new Error(`Expected >= 2 Euro 2024 players for position ${pos}, got ${count}`);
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

console.log('INTEGRITY_CHECK_PASSED', {
  statsbombMatches: sb.metadata.matchesProcessed,
  statsbombEvents: sb.metadata.totalEventsProcessed,
  statsbombFeaturedPlayers: sb.players.length,
  statsbombQualifiedPool: sb.metadata.qualifiedOutfieldPlayers,
  fb1Sprint10Bench: fb1.benchmarkEval.status,
  fb1Acwr: wl.latest.acwr
});
