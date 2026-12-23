import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as footballData from '../src/data/footballData.js';
import {
  COACH_LAB_CSV_TEMPLATE_HEADER,
  parseTestingCSV,
  parseTestingJSON,
  parseNordbordCSV,
  parseNordbordJSON,
  parseCoachLabCSV,
  parseCoachLabJSON,
  computeCoachLabSummary,
  computeSeriesStats,
  computeBilateralAsymmetry
} from '../src/services/footballAnalytics.js';
import {
  filterAndSortScreener,
  resolveComparisonPlayer
} from '../src/services/screenerUtils.js';
import {
  ROLE_PRESETS,
  GK_ROLE_PRESETS,
  ALL_ROLE_PRESETS,
  getRolePresetsForPosition,
  getSampleConfidence,
  computeRoleFitScore,
  isRoleEligible,
  findSimilarPlayers,
  generateScoutingVerdict
} from '../src/utils/scoutingIntelligence.js';
import {
  FORMATIONS,
  FORMATION_KEYS,
  buildRealRoster,
  buildDefaultFormationLineup
} from '../src/services/formations.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sbPath = path.resolve(__dirname, '../src/data/statsbombEuro2024.json');
const sb = JSON.parse(fs.readFileSync(sbPath, 'utf-8'));

// 0. Enforce 100% Real-Data Policy (zero dummy/synthetic/benchmark exports)
for (const forbidden of [
  'FOOTBALL_SQUAD',
  'INITIAL_FOOTBALL_TESTS',
  'FOOTBALL_WORKLOAD',
  'FOOTBALL_MOBILITY_SCREEN',
  'POSITION_BENCHMARKS'
]) {
  if (forbidden in footballData) {
    throw new Error(`100% Real-Data Policy violation: forbidden export "${forbidden}" found in footballData.js`);
  }
}

// 1. Verify real Hudl StatsBomb Open Data integrity
if (sb.metadata.matchesProcessed !== 51 || sb.metadata.totalEventsProcessed < 180000) {
  throw new Error(`Unexpected StatsBomb dataset metadata: ${JSON.stringify(sb.metadata)}`);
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
  if (!sp.id || !sp.name || !sp.team || !sp.position) {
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
}
for (const pos of ['CB', 'FB', 'CM', 'W', 'ST']) {
  const screenerCount = sb.screenerPlayers.filter((p) => p.position === pos).length;
  if (screenerCount < 10) throw new Error(`Expected >= 10 screenerPlayers for ${pos}, got ${screenerCount}`);
}

// 2. Verify all 166 on-demand Event Pitch JSON files exist & match schema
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

// 2b. Verify all Euro 2024 Goalkeepers (100% real StatsBomb Open Data + isolated GK percentiles & Event Pitch JSONs)
if (!Array.isArray(sb.goalkeepers) || sb.goalkeepers.length < 24) {
  throw new Error(`Expected >= 24 Euro 2024 goalkeepers, got ${sb.goalkeepers?.length}`);
}
const requiredGKMetrics = [
  'saves',
  'shotsOnTargetFaced',
  'savePct',
  'goalsConceded',
  'xgFaced',
  'xgPrevented',
  'xgPreventedPer90',
  'claimsPunches',
  'claimsPunchesPer90',
  'sweeperActions',
  'sweeperActionsPer90',
  'recoveries',
  'recoveriesPer90',
  'passPct',
  'longPassPct',
  'passesPer90'
];
for (const gk of sb.goalkeepers) {
  if (gk.position !== 'GK') {
    throw new Error(`Non-GK found in goalkeepers array: ${gk.name} (${gk.position})`);
  }
  for (const mk of requiredGKMetrics) {
    if (typeof gk.metrics?.[mk] !== 'number' || !Number.isFinite(gk.metrics[mk])) {
      throw new Error(`Invalid GK metric ${mk} on ${gk.name}`);
    }
  }
  const evtFile = path.join(eventsDir, `${gk.id}.json`);
  if (!fs.existsSync(evtFile)) {
    throw new Error(`Missing per-GK Event Pitch JSON: ${evtFile}`);
  }
  const evt = JSON.parse(fs.readFileSync(evtFile, 'utf-8'));
  if (
    evt.id !== gk.id ||
    evt.isGoalkeeper !== true ||
    !Array.isArray(evt.pitch?.gkActions) ||
    !Array.isArray(evt.pitch?.sweeperActions) ||
    !Array.isArray(evt.pitch?.passes) ||
    !Array.isArray(evt.pitch?.heatmapNorm) ||
    evt.pitch.heatmapNorm.length !== 4
  ) {
    throw new Error(`Malformed GK Event Pitch JSON for ${gk.name} (${gk.id})`);
  }
}
for (const expectedName of ['Giorgi Mamardashvili', 'Unai Simón', 'Mike Maignan', 'Jordan Pickford']) {
  const found = sb.goalkeepers.find((g) => g.name.includes(expectedName));
  if (!found || found.metrics.saves < 10) {
    throw new Error(`Expected key Euro 2024 GK "${expectedName}" with real StatsBomb save data`);
  }
}
const mamardashvili = sb.goalkeepers.find((g) => g.name.includes('Giorgi Mamardashvili'));
const resolvedGK = resolveComparisonPlayer(mamardashvili.id, sb.players, sb.screenerPlayers, sb.goalkeepers);
if (!resolvedGK || resolvedGK.position !== 'GK' || resolvedGK.radar?.length !== 6) {
  throw new Error('resolveComparisonPlayer failed to build 6-axis GK radar');
}
const gkSimilar = findSimilarPlayers(mamardashvili, sb.goalkeepers, 3, { scope: 'same' });
if (gkSimilar.length !== 3 || gkSimilar.some((s) => s.player.position !== 'GK')) {
  throw new Error('GK similarity guard failed: mixed outfielder into GK peers');
}
for (const gk of sb.goalkeepers) {
  const gv = generateScoutingVerdict(gk, null, sb.goalkeepers);
  const gkCopy = [...gv.strengths, gv.watchOut, gv.tacticalFit, gv.summaryText].join(' ');
  if (/%ile|percentile/i.test(gkCopy)) {
    throw new Error(`Found "%ile" jargon in GK verdict for ${gk.name}`);
  }
}

// 3. Verify real SkillCorner Open Data A-League 2024/25 JSON integrity
const scPath = path.resolve(__dirname, '../public/data/skillcorner/aleague_2024_2025.json');
if (!fs.existsSync(scPath)) {
  throw new Error(`Missing SkillCorner dataset JSON: ${scPath}`);
}
const sc = JSON.parse(fs.readFileSync(scPath, 'utf-8'));
if (!Array.isArray(sc.players) || sc.players.length < 300) {
  throw new Error(`Expected >= 300 SkillCorner profiles, got ${sc.players?.length}`);
}
if (!sc.metadata?.source?.includes('SkillCorner') || !sc.metadata?.repositoryUrl?.includes('SkillCorner/opendata')) {
  throw new Error('Missing SkillCorner attribution metadata');
}
for (const sp of sc.players.slice(0, 30)) {
  if (typeof sp.physical?.psv99 !== 'number' || typeof sp.physical?.totalDistM !== 'number') {
    throw new Error(`Malformed SkillCorner physical metrics on ${sp.name}`);
  }
}

// 4. Verify strict client CSV & JSON parsers (Physical Testing + NordBord) & duplicate guards
const csvOk = parseTestingCSV('date,athlete_id,test,value,unit\n2026-12-11,ATH-1,10 m Sprint,1.68,s\n2026-12-18,ATH-1,10 m Sprint,1.64,s');
if (csvOk.length !== 2) throw new Error('Testing CSV parser failed');
const jsonOk = parseTestingJSON(JSON.stringify([{ date: '2026-12-11', athlete_id: 'ATH-1', test: '10 m Sprint', value: 1.68, unit: 's' }]));
if (jsonOk.length !== 1) throw new Error('Testing JSON parser failed');

let rejectedDup = false;
try {
  parseTestingCSV('date,athlete_id,test,value,unit\n2026-12-11,ATH-1,10 m Sprint,1.68,s\n2026-12-11,ATH-1,10 m Sprint,1.67,s');
} catch {
  rejectedDup = true;
}
if (!rejectedDup) throw new Error('Testing CSV parser failed to reject duplicate observation');

const seriesCheck = computeSeriesStats(csvOk, csvOk, '10 m Sprint', 's');
if (seriesCheck.count !== 2 || typeof seriesCheck.mdc95 !== 'number' || seriesCheck.mdc95 <= 0) {
  throw new Error(`computeSeriesStats failed on user CSV rows: ${JSON.stringify(seriesCheck)}`);
}

const nordCsvOk = parseNordbordCSV('date,athlete_id,left_n,right_n,mass_kg,notes\n2026-12-11,ATH-1,410,392,74,MD-4');
const nordJsonOk = parseNordbordJSON(JSON.stringify([{ date: '2026-12-11', athlete_id: 'ATH-1', left_n: 410, right_n: 392, mass_kg: 74 }]));
const asymCheck = computeBilateralAsymmetry(410, 392);
if (nordCsvOk.length !== 1 || nordJsonOk.length !== 1 || asymCheck.pct !== 4.4) {
  throw new Error(`NordBord parser/asymmetry check failed: ${JSON.stringify({ nordCsvOk, nordJsonOk, asymCheck })}`);
}

// 4b. Verify unified Coach Lab CSV/JSON parser + >15% asymmetry alert flag & squad summary
const unifiedCsvSample = [
  COACH_LAB_CSV_TEMPLATE_HEADER,
  'Player Alpha,2026-12-18,420,400,,43.5,1.67,MD-4',
  'Player Beta,2026-12-18,440,360,,39.5,1.72,Flagged >15%'
].join('\n');
const unifiedParsed = parseCoachLabCSV(unifiedCsvSample);
if (unifiedParsed.nordbord.length !== 2 || unifiedParsed.tests.length !== 4) {
  throw new Error(`Unified Coach Lab CSV parser mismatch: ${JSON.stringify(unifiedParsed)}`);
}
const unifiedJsonParsed = parseCoachLabJSON(
  JSON.stringify([{ player_name: 'Player Gamma', date: '2026-12-18', left_hamstring_n: 410, right_hamstring_n: 395, cmj_cm: 41.0 }])
);
if (unifiedJsonParsed.nordbord.length !== 1 || unifiedJsonParsed.tests.length !== 1) {
  throw new Error(`Unified Coach Lab JSON parser mismatch: ${JSON.stringify(unifiedJsonParsed)}`);
}
const labSummary = computeCoachLabSummary(unifiedParsed.nordbord, unifiedParsed.tests);
if (
  labSummary.athleteCount !== 2 ||
  labSummary.flaggedAthletes.length !== 1 ||
  labSummary.flaggedAthletes[0].athlete_id !== 'Player Beta' ||
  labSummary.squadAvgCmjCm !== 41.5
) {
  throw new Error(`Coach Lab summary / >15% flag check failed: ${JSON.stringify(labSummary)}`);
}

// 5. Verify TournamentScreener & non-featured player resolution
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
const nonFeatured = sb.screenerPlayers.find((p) => !p.featured);
const resolvedComp = resolveComparisonPlayer(nonFeatured.id, sb.players, sb.screenerPlayers);
if (!resolvedComp || resolvedComp.id !== nonFeatured.id || !Array.isArray(resolvedComp.radar) || resolvedComp.radar.length !== 6) {
  throw new Error('resolveComparisonPlayer failed to build 6-axis radar for non-featured player.');
}

// 6. Verify 5 dynamic 11-player formations (GK + 10 outfield) strictly over real Euro 2024 roster (zero dummy players)
const realRoster = buildRealRoster(sb.screenerPlayers, sb.goalkeepers, [], []);
if (realRoster.length !== sb.screenerPlayers.length + sb.goalkeepers.length) {
  throw new Error(
    `Expected strictly ${sb.screenerPlayers.length + sb.goalkeepers.length} real players (166 outfield + 29 GK) with empty lab imports, got ${realRoster.length}`
  );
}
const requiredFormations = ['4-3-3', '4-2-3-1', '3-5-2', '3-4-3', '4-4-2'];
for (const fk of requiredFormations) {
  if (!FORMATION_KEYS.includes(fk) || FORMATIONS[fk]?.slots?.length !== 11) {
    throw new Error(`Formation ${fk} missing or invalid (expected 11 slots incl. GK)`);
  }
  const hasGKSlot = FORMATIONS[fk].slots.some((s) => s.slotId === 'GK' && s.posGroup === 'GK');
  if (!hasGKSlot) {
    throw new Error(`Formation ${fk} is missing a dedicated GK slot`);
  }
  const lineup = buildDefaultFormationLineup(fk, realRoster);
  if (Object.keys(lineup).length !== 11) {
    throw new Error(`Lineup for ${fk} failed to populate 11 real players`);
  }
  const assignedGK = realRoster.find((p) => p.id === lineup.GK);
  if (!assignedGK || assignedGK.position !== 'GK') {
    throw new Error(`Formation ${fk} GK slot did not populate a real Euro 2024 goalkeeper`);
  }
}

// 7. Verify Scouting Intelligence engine + zero "%ile" jargon + plain-English coach summary & finishing variance across all 166 players
const c495 = getSampleConfidence(495);
const c180 = getSampleConfidence(180);
if (c495.level !== 'High' || c495.nineties !== 5.5 || c180.level !== 'Very Low') {
  throw new Error(`Sample confidence check failed: ${JSON.stringify({ c495, c180 })}`);
}
const invertedWinger = ROLE_PRESETS.find((r) => r.label === 'Inverted Winger');
if (ALL_ROLE_PRESETS.length !== 17 || GK_ROLE_PRESETS.length !== 3 || ROLE_PRESETS.length !== 14) {
  throw new Error(
    `Expected 17 complete role presets (3 GK + 14 Outfield), got ${ALL_ROLE_PRESETS.length} (${GK_ROLE_PRESETS.length} GK + ${ROLE_PRESETS.length} Outfield)`
  );
}
for (const pos of ['GK', 'CB', 'FB', 'CM', 'W', 'ST']) {
  const posRoles = getRolePresetsForPosition(pos);
  if (posRoles.length < 2) {
    throw new Error(`Expected >= 2 tactical role presets for position ${pos}, got ${posRoles.length}`);
  }
  for (const preset of posRoles) {
    const wSum = Object.values(preset.weights).reduce((a, b) => a + b, 0);
    if (Math.abs(wSum - 1) > 0.001) {
      throw new Error(`Role preset "${preset.label}" weights sum to ${wSum}, expected 1.00`);
    }
    if (preset.positions.length !== 1 || preset.positions[0] !== pos) {
      throw new Error(`Role preset "${preset.label}" should benchmark against pure ${pos} cohort, got ${preset.positions.join('/')}`);
    }
  }
}
for (const gk of sb.goalkeepers) {
  for (const gkPreset of GK_ROLE_PRESETS) {
    const score = computeRoleFitScore(gk, gkPreset, sb.goalkeepers);
    if (typeof score !== 'number' || score < 0 || score > 100) {
      throw new Error(`Invalid GK Role Fit score (${gkPreset.label}) for ${gk.name}: ${score}`);
    }
  }
}
const yamal = sb.screenerPlayers.find((p) => p.name.includes('Lamine Yamal')) || sb.screenerPlayers[0];
const havertz = sb.screenerPlayers.find((p) => p.name.includes('Kai Havertz'));
const gakpo = sb.screenerPlayers.find((p) => p.name.includes('Gakpo'));
if (havertz) {
  const hv = generateScoutingVerdict(havertz, null, sb.screenerPlayers);
  if (!hv.finishingNote || !hv.plainSummary) {
    throw new Error('Expected plainSummary and cold-finishing context note for Kai Havertz (0 goals vs 2.21 npXG)');
  }
}
if (gakpo) {
  const gv = generateScoutingVerdict(gakpo, null, sb.screenerPlayers);
  if (!gv.finishingNote || !gv.plainSummary) {
    throw new Error('Expected plainSummary and hot-finishing context note for Cody Gakpo (3 goals vs 0.88 npXG)');
  }
}
const similar = findSimilarPlayers(yamal, sb.screenerPlayers, 3);
if (similar.length !== 3 || similar.some((s) => s.player.position === 'CB')) {
  throw new Error('Similar player guard failed');
}
for (const sp of sb.screenerPlayers) {
  const score = computeRoleFitScore(sp, invertedWinger, sb.screenerPlayers);
  if (typeof score !== 'number' || score < 0 || score > 100) {
    throw new Error(`Invalid Role Fit score for ${sp.name}`);
  }
  const v = generateScoutingVerdict(sp, null, sb.screenerPlayers);
  if (!v.plainSummary || v.plainSummary.length < 40) {
    throw new Error(`Missing plainSummary for ${sp.name}`);
  }
  const allCopy = [v.plainSummary, ...v.strengths, v.watchOut, v.tacticalFit, v.summaryText].join(' ');
  if (/%ile|percentile/i.test(allCopy)) {
    throw new Error(`Found "%ile" jargon in verdict for ${sp.name}`);
  }
  if (!/Rank #\d+ of \d+/.test(allCopy)) {
    throw new Error(`Expected exact "Rank #X of N" label for ${sp.name}`);
  }
}

console.log('INTEGRITY_CHECK_PASSED', {
  realDataPolicy: '100% REAL (ZERO DUMMY/SIMULATED/BENCHMARK)',
  statsbombMatches: sb.metadata.matchesProcessed,
  statsbombEvents: sb.metadata.totalEventsProcessed,
  euro2024OutfieldPlayers: sb.screenerPlayers.length,
  euro2024Goalkeepers: sb.goalkeepers.length,
  eventPitchFiles: sb.screenerPlayers.length + sb.goalkeepers.length,
  skillcornerProfiles: sc.players.length,
  formationsVerified: `${requiredFormations.length} (11-player XI incl. GK)`,
  spainWingersMatched: wingers.length,
  nonFeaturedResolved: resolvedComp.name,
  keyGKsVerified: ['Giorgi Mamardashvili', 'Unai Simón', 'Mike Maignan', 'Jordan Pickford'],
  yamalTopSimilar: similar.map((s) => `${s.player.name} (${s.player.position}, ${s.similarityPct}%)`)
});
