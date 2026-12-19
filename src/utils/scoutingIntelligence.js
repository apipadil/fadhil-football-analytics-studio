/**
 * Deterministic Football Scouting Decision Intelligence Engine
 * Operates strictly on empirical UEFA Euro 2024 Hudl StatsBomb Open Data
 * (166 qualified outfield players, >= 270 minutes).
 */

export const METRIC_LABELS = {
  xTPer90: { label: 'Expected Threat (xT/90)', short: 'xT/90', format: (v) => Number(v).toFixed(3) },
  progPassesPer90: { label: 'Progressive Passes/90', short: 'Prog Pass', format: (v) => Number(v).toFixed(2) },
  progCarriesPer90: { label: 'Progressive Carries/90', short: 'Prog Carry', format: (v) => Number(v).toFixed(2) },
  boxEntriesPer90: { label: 'Penalty-Box Entries/90', short: 'Box Entries', format: (v) => Number(v).toFixed(2) },
  npXGPer90: { label: 'Non-Penalty xG/90', short: 'npXG/90', format: (v) => Number(v).toFixed(2) },
  xAPer90: { label: 'Expected Assists (xA/90)', short: 'xA/90', format: (v) => Number(v).toFixed(2) },
  keyPassesPer90: { label: 'Key Passes/90', short: 'Key Pass', format: (v) => Number(v).toFixed(2) },
  pressuresPer90: { label: 'Pressures/90', short: 'Pressures', format: (v) => Number(v).toFixed(1) },
  counterpressPer90: { label: 'Counter-Pressures/90', short: 'Counter-Press', format: (v) => Number(v).toFixed(1) },
  defActionsPer90: { label: 'Defensive Actions/90', short: 'Def Actions', format: (v) => Number(v).toFixed(2) },
  dribblesWonPer90: { label: '1v1 Dribbles Won/90', short: 'Dribbles Won', format: (v) => Number(v).toFixed(2) },
  passPct: { label: 'Pass Completion %', short: 'Pass %', format: (v) => `${Number(v).toFixed(1)}%` },
  pressResistPct: { label: 'Under-Pressure Retention', short: 'Press Res %', format: (v) => `${Number(v).toFixed(1)}%` },
  dribblePct: { label: 'Dribble Success %', short: 'Dribble %', format: (v) => `${Number(v).toFixed(1)}%` }
};

export const ROLE_PRESETS = [
  {
    id: 'ball_playing_cb',
    label: 'Ball-Playing CB',
    shortLabel: 'Ball-Playing CB',
    positions: ['CB'],
    description: 'Line-breaking first-phase progression, secure circulation, and defensive duel reliability.',
    deployment: 'first-phase build-up against a high press with progressive distribution out of the back line',
    weights: {
      progPassesPer90: 0.28,
      passPct: 0.22,
      pressResistPct: 0.20,
      defActionsPer90: 0.18,
      progCarriesPer90: 0.12
    }
  },
  {
    id: 'press_resistant_6',
    label: 'Press-Resistant #6',
    shortLabel: 'Press-Resistant #6',
    positions: ['CM'],
    description: 'Receiving under pressure, controlling tempo, advancing play vertically, and counter-pressing.',
    deployment: 'single or double-pivot build-up anchor under tight central pressing',
    weights: {
      pressResistPct: 0.28,
      passPct: 0.22,
      progPassesPer90: 0.22,
      defActionsPer90: 0.16,
      counterpressPer90: 0.12
    }
  },
  {
    id: 'box_to_box_progressor',
    label: 'Box-to-Box Progressor',
    shortLabel: 'Box-to-Box Progressor',
    positions: ['CM', 'FB'],
    description: 'Two-way ball carrying, progressive passing volume, box arrival, and pressing output.',
    deployment: 'high-tempo #8 or progressive wide-channel connector bridging middle and final thirds',
    weights: {
      xTPer90: 0.24,
      progCarriesPer90: 0.22,
      progPassesPer90: 0.20,
      pressuresPer90: 0.18,
      boxEntriesPer90: 0.16
    }
  },
  {
    id: 'inverted_winger',
    label: 'Inverted Winger',
    shortLabel: 'Inverted Winger',
    positions: ['W'],
    description: '1v1 isolation threat, progressive carries into half-spaces, box entries, and final-third xT.',
    deployment: 'half-space isolation, 1v1 ball carrying, and final-third chance creation',
    weights: {
      xTPer90: 0.26,
      boxEntriesPer90: 0.22,
      progCarriesPer90: 0.18,
      dribblesWonPer90: 0.18,
      npXGPer90: 0.16
    }
  },
  {
    id: 'transition_striker',
    label: 'Transition Striker',
    shortLabel: 'Transition Striker',
    positions: ['ST', 'W'],
    description: 'Non-penalty shot quality, penalty-box occupation, direct threat creation, and counter-pressing.',
    deployment: 'direct channel attacks, penalty-box finishing, and first-line counter-pressing',
    weights: {
      npXGPer90: 0.34,
      boxEntriesPer90: 0.24,
      xTPer90: 0.16,
      counterpressPer90: 0.14,
      xAPer90: 0.12
    }
  }
];

const SIMILARITY_KEYS = [
  'xTPer90',
  'progPassesPer90',
  'progCarriesPer90',
  'boxEntriesPer90',
  'npXGPer90',
  'xAPer90',
  'pressResistPct',
  'passPct',
  'pressuresPer90',
  'defActionsPer90',
  'dribblesWonPer90'
];

function extractPercentiles(player) {
  if (!player) return {};
  if (player.percentiles && typeof player.percentiles === 'object') {
    return player.percentiles;
  }
  if (Array.isArray(player.radar)) {
    return Object.fromEntries(
      player.radar
        .filter((r) => r && r.key && typeof r.percentile === 'number')
        .map((r) => [r.key, r.percentile])
    );
  }
  return {};
}

function resolveRolePreset(rolePresetOrId) {
  if (!rolePresetOrId) return null;
  if (typeof rolePresetOrId === 'string') {
    return ROLE_PRESETS.find((r) => r.id === rolePresetOrId || r.label === rolePresetOrId) || null;
  }
  if (typeof rolePresetOrId === 'object' && rolePresetOrId.weights) {
    return rolePresetOrId;
  }
  return null;
}

/**
 * Classifies sample size reliability honestly from tournament minutes played.
 * Bands: 270–359 => Low, 360–494 => Medium, >=495 => High.
 */
export function getSampleConfidence(minutes) {
  const num = Number(minutes);
  const safeMinutes = Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
  const nineties = Number((safeMinutes / 90).toFixed(1));

  if (safeMinutes >= 495) {
    return {
      level: 'High',
      shortLabel: 'High',
      minutes: safeMinutes,
      nineties,
      note: `Strong tournament sample (${nineties.toFixed(1)}×90).`
    };
  }
  if (safeMinutes >= 360) {
    return {
      level: 'Medium',
      shortLabel: 'Med',
      minutes: safeMinutes,
      nineties,
      note: `Moderate sample (${nineties.toFixed(1)}×90); cross-check with club minutes.`
    };
  }
  return {
    level: 'Low',
    shortLabel: 'Low',
    minutes: safeMinutes,
    nineties,
    note: `Small tournament sample (${nineties.toFixed(1)}×90); higher per-90 variance risk.`
  };
}

/**
 * Computes weighted Role Fit Score (0–100) from a player's empirical positional percentiles.
 */
export function computeRoleFitScore(player, rolePresetOrId) {
  const preset = resolveRolePreset(rolePresetOrId);
  if (!player || !preset) return null;

  const pcts = extractPercentiles(player);
  let weightedSum = 0;
  let totalWeight = 0;

  for (const [key, weight] of Object.entries(preset.weights)) {
    const val = pcts[key];
    if (typeof val === 'number' && Number.isFinite(val)) {
      weightedSum += val * weight;
      totalWeight += weight;
    }
  }

  if (totalWeight <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)));
}

/**
 * Selects the highest-fitting tactical role preset aligned with the player's position.
 */
export function inferDefaultRolePreset(player) {
  if (!player) return ROLE_PRESETS[0];
  const posMatches = ROLE_PRESETS.filter((r) => r.positions.includes(player.position));
  const candidates = posMatches.length > 0 ? posMatches : ROLE_PRESETS;

  let best = candidates[0];
  let bestScore = -1;
  for (const preset of candidates) {
    const score = computeRoleFitScore(player, preset) ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = preset;
    }
  }
  return best;
}

/**
 * Finds the top N statistically similar players using weighted RMS percentile distance
 * with a light positional-affinity penalty, plus shared strength and primary trade-off.
 */
export function findSimilarPlayers(target, players = [], limit = 3) {
  if (!target || !Array.isArray(players) || players.length === 0 || limit <= 0) {
    return [];
  }

  const targetPcts = extractPercentiles(target);
  const scored = [];

  for (const candidate of players) {
    if (!candidate || candidate.id === target.id) continue;
    const candPcts = extractPercentiles(candidate);

    const sharedKeys = SIMILARITY_KEYS.filter(
      (k) =>
        typeof targetPcts[k] === 'number' &&
        Number.isFinite(targetPcts[k]) &&
        typeof candPcts[k] === 'number' &&
        Number.isFinite(candPcts[k])
    );

    if (sharedKeys.length === 0) continue;

    let sqSum = 0;
    let bestShared = null;
    let maxDiff = null;

    for (const k of sharedKeys) {
      const tVal = targetPcts[k];
      const cVal = candPcts[k];
      const delta = cVal - tVal;
      const absDelta = Math.abs(delta);
      sqSum += delta * delta;

      const sharedStrengthScore = Math.min(tVal, cVal) - absDelta * 0.25;
      if (!bestShared || sharedStrengthScore > bestShared.score) {
        bestShared = {
          key: k,
          label: METRIC_LABELS[k]?.short || k,
          targetPct: Math.round(tVal),
          candidatePct: Math.round(cVal),
          score: sharedStrengthScore
        };
      }

      if (!maxDiff || absDelta > maxDiff.absDelta) {
        maxDiff = {
          key: k,
          label: METRIC_LABELS[k]?.short || k,
          deltaPct: Math.round(delta),
          absDelta
        };
      }
    }

    const rmsDist = Math.sqrt(sqSum / sharedKeys.length);
    const posPenalty = candidate.position === target.position ? 0 : 12;
    const similarityPct = Math.max(0, Math.min(100, Math.round(100 - (rmsDist + posPenalty))));

    const sharedMinPct = Math.min(bestShared.targetPct, bestShared.candidatePct);
    const sharedText = `Both strong in ${bestShared.label} (${bestShared.targetPct}th vs ${bestShared.candidatePct}th %ile; floor ${sharedMinPct}th)`;

    const diffDir = maxDiff.deltaPct >= 0 ? `+${maxDiff.deltaPct}` : `${maxDiff.deltaPct}`;
    const diffTone = maxDiff.deltaPct >= 0 ? 'higher' : 'lower';
    const diffText =
      maxDiff.absDelta <= 3
        ? `Nearly identical across core metrics (max gap ${diffDir} %ile in ${maxDiff.label})`
        : `${candidate.name.split(' ')[0]} is ${diffDir} %ile ${diffTone} in ${maxDiff.label}`;

    scored.push({
      player: candidate,
      similarityPct,
      sharedStrength: {
        key: bestShared.key,
        label: bestShared.label,
        targetPct: bestShared.targetPct,
        candidatePct: bestShared.candidatePct,
        text: sharedText
      },
      biggestDifference: {
        key: maxDiff.key,
        label: maxDiff.label,
        deltaPct: maxDiff.deltaPct,
        text: diffText
      }
    });
  }

  return scored
    .sort((a, b) => {
      if (b.similarityPct !== a.similarityPct) return b.similarityPct - a.similarityPct;
      return (b.player.minutes ?? 0) - (a.player.minutes ?? 0);
    })
    .slice(0, limit);
}

/**
 * Generates a deterministic, plain-language football scouting verdict and
 * copy-ready WhatsApp/email summary brief.
 */
export function generateScoutingVerdict(player, rolePresetOrId = null) {
  const sampleConfidence = getSampleConfidence(player?.minutes);
  const rolePreset = resolveRolePreset(rolePresetOrId) || inferDefaultRolePreset(player);
  const roleFitScore = computeRoleFitScore(player, rolePreset) ?? 0;
  const pcts = extractPercentiles(player);
  const metrics = player?.metrics || {};

  const roleKeys = Object.keys(rolePreset.weights);
  const allEntries = Object.entries(pcts)
    .filter(([k, v]) => METRIC_LABELS[k] && typeof v === 'number' && Number.isFinite(v))
    .map(([key, pct]) => ({
      key,
      pct: Math.round(pct),
      meta: METRIC_LABELS[key],
      val: metrics[key],
      isRoleCore: roleKeys.includes(key)
    }));

  const sortedHigh = [...allEntries].sort((a, b) => {
    if (b.pct !== a.pct) return b.pct - a.pct;
    return Number(b.isRoleCore) - Number(a.isRoleCore);
  });

  const topStrengthEntries = sortedHigh.filter((e) => e.pct >= 65).slice(0, 3);
  const chosenStrengths = topStrengthEntries.length > 0 ? topStrengthEntries : sortedHigh.slice(0, 2);

  const strengths = chosenStrengths.map((e) => {
    const valStr = typeof e.val === 'number' ? e.meta.format(e.val) : '—';
    return `${e.meta.label}: ${valStr} (${e.pct}th %ile vs ${player.position})`;
  });

  const roleScopedLow = allEntries
    .filter((e) => e.isRoleCore)
    .sort((a, b) => a.pct - b.pct);
  const fallbackLow = [...allEntries].sort((a, b) => a.pct - b.pct);
  const weakest = roleScopedLow[0] || fallbackLow[0];

  let watchOut = 'Balanced profile with no acute single-metric deficit inside peer group.';
  if (weakest) {
    const weakVal = typeof weakest.val === 'number' ? weakest.meta.format(weakest.val) : '—';
    watchOut = `${weakest.meta.label} trails peer median (${weakVal}, ${weakest.pct}th %ile vs ${player.position}).`;
  }
  if (sampleConfidence.level === 'Low') {
    watchOut += ` Sample caution: only ${sampleConfidence.minutes} min (${sampleConfidence.nineties.toFixed(1)}×90) — verify against domestic club data.`;
  }

  const fitBand =
    roleFitScore >= 75 ? 'Strong fit' : roleFitScore >= 58 ? 'Viable fit' : 'Developmental / situational fit';
  const tacticalFit = `${fitBand} as ${rolePreset.label} (${roleFitScore}/100 Role Fit) — best deployed for ${rolePreset.deployment}.`;

  const summaryText = [
    `SCOUTING BRIEF: ${player.name} (${player.team} · ${player.exactRole}, ${player.position})`,
    `Sample: ${sampleConfidence.minutes} min (${sampleConfidence.nineties.toFixed(1)}x90 · ${sampleConfidence.level} Confidence) | Role Fit: ${roleFitScore}/100 (${rolePreset.label})`,
    `Strengths: ${strengths.slice(0, 2).join('; ')}`,
    `Watch-out: ${watchOut}`,
    `Tactical Fit: ${tacticalFit}`,
    `Source: UEFA Euro 2024 · Hudl StatsBomb Open Data (n=166 outfield players, >=270 min)`
  ].join('\n');

  return {
    rolePreset,
    roleFitScore,
    sampleConfidence,
    strengths,
    watchOut,
    tacticalFit,
    summaryText
  };
}
