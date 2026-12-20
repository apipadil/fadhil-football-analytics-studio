import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseTestingCSV,
  computeSeriesStats,
  computePlayerBenchmarkCard,
  computeWorkloadMetrics,
  simulateNextMicrocycle,
  classifyAcwr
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
import {
  ROLE_PRESETS,
  getSampleConfidence,
  computeRoleFitScore,
  isRoleEligible,
  findSimilarPlayers,
  generateScoutingVerdict
} from '../src/utils/scoutingIntelligence.js';
import {
  FORMATIONS,
  FORMATION_KEYS,
  buildUnifiedStudioPlayers,
  buildDefaultFormationLineup,
  buildStudioPlayerProfile,
  synthesizeBenchmarkTestsForPlayer,
  synthesizeBenchmarkWorkloadForPlayer
} from '../src/services/playerLabSynthesis.js';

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

// 4. Verify longitudinal stats (no repeated-measures inflation), MDC95, gapless ACWR & simulator peak
const fb1 = computeSeriesStats(
  INITIAL_FOOTBALL_TESTS.filter((r) => r.athlete_id === 'FB-01'),
  INITIAL_FOOTBALL_TESTS,
  '10 m Sprint',
  's',
  'FB',
  'pro'
);
if (fb1.cohortN !== FOOTBALL_SQUAD.length) {
  throw new Error(`Expected deduplicated cohortN=${FOOTBALL_SQUAD.length}, got ${fb1.cohortN}`);
}
if (typeof fb1.mdc95 !== 'number' || fb1.mdc95 <= 0) {
  throw new Error(`Expected positive mdc95 for 10 m Sprint, got ${fb1.mdc95}`);
}

const wl = computeWorkloadMetrics(FOOTBALL_WORKLOAD['FB-01']);
if (!wl.last7Peak || wl.last7Peak.acwr < wl.latest.acwr) {
  throw new Error(`Expected last7Peak ACWR >= latest rest-day ACWR, got ${JSON.stringify(wl.last7Peak)}`);
}
const acwrChecks = [
  [0.67, 'low'],
  [0.80, 'optimal'],
  [1.30, 'optimal'],
  [1.35, 'elevated'],
  [1.50, 'elevated'],
  [1.55, 'spike']
];
for (const [val, expectedBand] of acwrChecks) {
  const res = classifyAcwr(val);
  if (res.band !== expectedBand) {
    throw new Error(`classifyAcwr(${val}) expected ${expectedBand}, got ${res.band}`);
  }
}
const simCongested = simulateNextMicrocycle(FOOTBALL_WORKLOAD['FB-01'], [780, 80, 420, 180, 820, 70, 0]);
if (!Number.isFinite(simCongested.peakAcwr) || simCongested.peakAcwr < simCongested.acwr) {
  throw new Error(`simulateNextMicrocycle peakAcwr invalid: ${JSON.stringify(simCongested)}`);
}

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
if (!Array.isArray(resolvedComp.radar) || resolvedComp.radar.length !== 6) {
  throw new Error(`Expected 6 generated radar axes for non-featured player ${nonFeatured.name}, got ${resolvedComp.radar?.length}`);
}

// 5b. Verify all 166 on-demand Event Pitch JSON files exist and match schema
const eventsDir = path.resolve(__dirname, '../public/data/events');
for (const sp of sb.screenerPlayers) {
  const evtFile = path.join(eventsDir, `${sp.id}.json`);
  if (!fs.existsSync(evtFile)) {
    throw new Error(`Missing per-player Event Pitch JSON: ${evtFile}`);
  }
  const evt = JSON.parse(fs.readFileSync(evtFile, 'utf-8'));
  if (
    evt.id !== sp.id ||
    typeof evt.avgPos?.x !== 'number' ||
    typeof evt.avgPos?.y !== 'number' ||
    !Array.isArray(evt.pitch?.heatmapNorm) ||
    evt.pitch.heatmapNorm.length !== 4 ||
    !Array.isArray(evt.pitch?.heatmapRaw) ||
    evt.pitch.heatmapRaw.length !== 4 ||
    !Array.isArray(evt.pitch?.carries) ||
    !Array.isArray(evt.pitch?.passes) ||
    !Array.isArray(evt.pitch?.pressZones) ||
    !Array.isArray(evt.pitch?.shots)
  ) {
    throw new Error(`Malformed Event Pitch JSON for ${sp.name} (${sp.id})`);
  }
}

// 6. Verify deterministic Scouting Intelligence engine (Task 1 TDD)
const c270 = getSampleConfidence(270);
const c359 = getSampleConfidence(359);
const c360 = getSampleConfidence(360);
const c494 = getSampleConfidence(494);
const c495 = getSampleConfidence(495);
const cNaN = getSampleConfidence(Number.NaN);
if (c270.level !== 'Low' || c270.nineties !== 3.0) {
  throw new Error(`Expected Low/3.0 for 270m, got ${JSON.stringify(c270)}`);
}
if (c359.level !== 'Low' || c360.level !== 'Medium' || c494.level !== 'Medium' || c495.level !== 'High') {
  throw new Error(`Sample confidence boundary mismatch: ${JSON.stringify({ c359, c360, c494, c495 })}`);
}
if (c495.nineties !== 5.5 || cNaN.level !== 'Low' || cNaN.nineties !== 0) {
  throw new Error(`Sample confidence nineties/NaN guard failed: ${JSON.stringify({ c495, cNaN })}`);
}

const expectedRoleLabels = [
  'Ball-Playing CB',
  'Press-Resistant #6',
  'Box-to-Box Progressor',
  'Inverted Winger',
  'Transition Striker'
];
if (!Array.isArray(ROLE_PRESETS) || ROLE_PRESETS.length !== 5) {
  throw new Error(`Expected 5 ROLE_PRESETS, got ${ROLE_PRESETS?.length}`);
}
for (const label of expectedRoleLabels) {
  const preset = ROLE_PRESETS.find((r) => r.label === label);
  if (!preset) throw new Error(`Missing required ROLE_PRESET: ${label}`);
  const weightSum = Object.values(preset.weights).reduce((a, b) => a + b, 0);
  if (Math.abs(weightSum - 1) > 0.001) {
    throw new Error(`ROLE_PRESET ${label} weights must sum to 1.0, got ${weightSum}`);
  }
}

for (const preset of ROLE_PRESETS) {
  for (const sp of sb.screenerPlayers) {
    const score = computeRoleFitScore(sp, preset, sb.screenerPlayers);
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 0 || score > 100) {
      throw new Error(`Invalid Role Fit score ${score} for ${sp.name} in ${preset.label}`);
    }
  }
}
const featuredFallbackScore = computeRoleFitScore(sb.players[0], ROLE_PRESETS[0]);
if (typeof featuredFallbackScore !== 'number' || !Number.isFinite(featuredFallbackScore)) {
  throw new Error(`computeRoleFitScore failed on featured radar-only player: ${featuredFallbackScore}`);
}

const invertedWinger = ROLE_PRESETS.find((r) => r.label === 'Inverted Winger');
const rankedIW = [...sb.screenerPlayers]
  .map((p) => ({ player: p, score: computeRoleFitScore(p, invertedWinger, sb.screenerPlayers) }))
  .sort((a, b) => b.score - a.score);
if (!isRoleEligible(rankedIW[0].player, invertedWinger)) {
  throw new Error(
    `Expected an eligible Winger at #1 for Inverted Winger, got ${rankedIW[0].player.name} (${rankedIW[0].player.position}, ${rankedIW[0].score}/100)`
  );
}

const yamal = sb.screenerPlayers.find((p) => p.name.includes('Lamine Yamal')) || sb.screenerPlayers[0];
const similar = findSimilarPlayers(yamal, sb.screenerPlayers, 3);
if (similar.length !== 3) {
  throw new Error(`Expected 3 similar players, got ${similar.length}`);
}
if (similar.some((s) => s.player.position === 'CB')) {
  throw new Error(`Cross-position fallacy: CB found in Lamine Yamal's top 3 similar players: ${similar.map((s) => `${s.player.name} (${s.player.position})`).join(', ')}`);
}
const similarSamePos = findSimilarPlayers(yamal, sb.screenerPlayers, 3, { scope: 'same' });
if (similarSamePos.length !== 3 || similarSamePos.some((s) => s.player.position !== yamal.position)) {
  throw new Error('findSimilarPlayers with scope="same" returned a non-matching position.');
}
for (let i = 0; i < similar.length; i += 1) {
  const s = similar[i];
  if (!s.player || s.player.id === yamal.id) {
    throw new Error('findSimilarPlayers returned target player or invalid candidate.');
  }
  if (s.similarityPct < 0 || s.similarityPct > 100 || !Number.isFinite(s.similarityPct)) {
    throw new Error(`Invalid similarityPct: ${s.similarityPct}`);
  }
  if (i > 0 && s.similarityPct > similar[i - 1].similarityPct) {
    throw new Error('findSimilarPlayers results are not sorted descending.');
  }
  if (!s.sharedStrength?.text || !s.biggestDifference?.text) {
    throw new Error(`Missing sharedStrength/biggestDifference text on ${s.player.name}`);
  }
}
if (findSimilarPlayers(yamal, [], 3).length !== 0) {
  throw new Error('Expected empty similar players array for empty pool.');
}

const verdict = generateScoutingVerdict(yamal, invertedWinger, sb.screenerPlayers);
if (
  !Array.isArray(verdict.strengths) ||
  verdict.strengths.length < 1 ||
  !verdict.watchOut ||
  !verdict.tacticalFit ||
  !verdict.summaryText ||
  !verdict.summaryText.includes(yamal.name) ||
  !verdict.summaryText.includes('StatsBomb')
) {
  throw new Error(`Invalid generateScoutingVerdict output: ${JSON.stringify(verdict)}`);
}
// Verify zero "%ile" jargon and zero false "trails median" / "below median" claims across all 166 players
for (const sp of sb.screenerPlayers) {
  const v = generateScoutingVerdict(sp, null, sb.screenerPlayers);
  const allCopy = [...v.strengths, v.watchOut, v.tacticalFit, v.summaryText].join(' ');
  if (/%ile|percentile/i.test(allCopy)) {
    throw new Error(`Found "%ile" jargon in verdict for ${sp.name}: "${allCopy}"`);
  }
  const rankMatches = [...allCopy.matchAll(/Rank #(\d+) of (\d+)/g)];
  if (rankMatches.length === 0) {
    throw new Error(`Expected exact "Rank #X of N" label in verdict for ${sp.name}: "${allCopy}"`);
  }
  for (const [, rStr, nStr] of rankMatches) {
    const r = Number(rStr);
    const n = Number(nStr);
    if (r < 1 || r > n) {
      throw new Error(`Out-of-bounds rank #${r} of ${n} on ${sp.name}`);
    }
  }
  if (/trails .*median|below .*median/i.test(v.watchOut)) {
    const m = v.watchOut.match(/Rank #(\d+) of (\d+)/);
    if (m && Number(m[1]) < Math.floor(Number(m[2]) / 2)) {
      throw new Error(`False median claim on ${sp.name}: "${v.watchOut}"`);
    }
  }
}

// 7. Verify SkillCorner Open Data A-League 2024/25 JSON integrity
const scPath = path.resolve(__dirname, '../public/data/skillcorner/aleague_2024_2025.json');
if (!fs.existsSync(scPath)) {
  throw new Error(`Missing SkillCorner dataset JSON: ${scPath}`);
}
const sc = JSON.parse(fs.readFileSync(scPath, 'utf-8'));
if (!Array.isArray(sc.players) || sc.players.length < 300) {
  throw new Error(`Expected >= 300 SkillCorner player profiles, got ${sc.players?.length}`);
}
if (!sc.metadata?.source?.includes('SkillCorner') || !sc.metadata?.repositoryUrl?.includes('SkillCorner/opendata')) {
  throw new Error('Missing SkillCorner attribution metadata');
}
for (const sp of sc.players.slice(0, 25)) {
  if (typeof sp.physical?.psv99 !== 'number' || typeof sp.physical?.totalDistM !== 'number') {
    throw new Error(`Malformed SkillCorner physical metrics on ${sp.name}`);
  }
}

// 8. Verify 5 dynamic formations + unified 172-player lab synthesis
const requiredFormations = ['4-3-3', '4-2-3-1', '3-5-2', '3-4-3', '4-4-2'];
for (const fk of requiredFormations) {
  if (!FORMATION_KEYS.includes(fk) || FORMATIONS[fk]?.slots?.length !== 10) {
    throw new Error(`Formation ${fk} missing or does not have 10 outfield slots`);
  }
}
const unifiedCatalog = buildUnifiedStudioPlayers(FOOTBALL_SQUAD, sb.screenerPlayers, INITIAL_FOOTBALL_TESTS);
if (unifiedCatalog.length < sb.screenerPlayers.length + FOOTBALL_SQUAD.length) {
  throw new Error(`Expected >= 172 unified players, got ${unifiedCatalog.length}`);
}
for (const fk of requiredFormations) {
  const lineup = buildDefaultFormationLineup(fk, unifiedCatalog);
  if (Object.keys(lineup).length !== 10) {
    throw new Error(`Lineup for ${fk} failed to fill 10 slots`);
  }
}
const synthProfile = buildStudioPlayerProfile(yamal, FOOTBALL_SQUAD, null, false);
const synthTests = synthesizeBenchmarkTestsForPlayer(synthProfile);
const synthWl = computeWorkloadMetrics(synthesizeBenchmarkWorkloadForPlayer(synthProfile));
if (!synthProfile.isSimulatedBenchmark || synthTests.length < 24 || !synthWl.latest?.acwr) {
  throw new Error('Benchmark/Demo player synthesis check failed');
}

console.log('INTEGRITY_CHECK_PASSED', {
  statsbombMatches: sb.metadata.matchesProcessed,
  statsbombEvents: sb.metadata.totalEventsProcessed,
  statsbombFeaturedPlayers: sb.players.length,
  statsbombQualifiedPool: sb.metadata.qualifiedOutfieldPlayers,
  screenerPlayers: sb.screenerPlayers.length,
  skillcornerProfiles: sc.players.length,
  unifiedStudioPlayers: unifiedCatalog.length,
  formationsVerified: requiredFormations.length,
  spainWingersMatched: wingers.length,
  nonFeaturedResolved: resolvedComp.name,
  rolePresets: ROLE_PRESETS.length,
  topInvertedWinger: `${rankedIW[0].player.name} (${rankedIW[0].player.position}, ${rankedIW[0].score}/100)`,
  yamalTopSimilar: similar.map((s) => `${s.player.name} (${s.player.position}, ${s.similarityPct}%)`),
  yamalRoleFit: verdict.roleFitScore,
  yamalWatchOut: verdict.watchOut,
  fb1CohortN: fb1.cohortN,
  fb1Mdc95: fb1.mdc95,
  fb1PeakAcwr: `${wl.last7Peak.acwr} (${wl.last7Peak.mdTag})`,
  fb1EndAcwr: `${wl.latest.acwr} (${wl.latest.mdTag})`
});
