/**
 * Deterministic Football Scouting Decision Intelligence Engine
 * Operates strictly on empirical UEFA Euro 2024 Hudl StatsBomb Open Data
 * (166 qualified outfield players, >= 270 minutes).
 */

export const METRIC_LABELS = {
  xTPer90: { label: 'Expected Threat (xT/90)', short: 'xT/90', plain: 'ball-progression danger', format: (v) => Number(v).toFixed(3) },
  progPassesPer90: { label: 'Progressive Passes/90', short: 'Prog Pass', plain: 'line-breaking forward passes', format: (v) => Number(v).toFixed(2) },
  progCarriesPer90: { label: 'Progressive Carries/90', short: 'Prog Carry', plain: 'forward runs with the ball', format: (v) => Number(v).toFixed(2) },
  boxEntriesPer90: { label: 'Penalty-Box Entries/90', short: 'Box Entries', plain: 'getting the ball into the penalty box', format: (v) => Number(v).toFixed(2) },
  npXGPer90: { label: 'Non-Penalty xG/90', short: 'npXG/90', plain: 'getting on the end of open-play chances', format: (v) => Number(v).toFixed(2) },
  xAPer90: { label: 'Expected Assists (xA/90)', short: 'xA/90', plain: 'creating clear shots for teammates', format: (v) => Number(v).toFixed(2) },
  keyPassesPer90: { label: 'Key Passes/90', short: 'Key Pass', plain: 'passes that directly set up a shot', format: (v) => Number(v).toFixed(2) },
  pressuresPer90: { label: 'Pressures/90', short: 'Pressures', plain: 'closing down opponents without the ball', format: (v) => Number(v).toFixed(1) },
  counterpressPer90: { label: 'Counter-Pressures/90', short: 'Counter-Press', plain: 'winning the ball back immediately after losing it', format: (v) => Number(v).toFixed(1) },
  defActionsPer90: { label: 'Defensive Actions/90', short: 'Def Actions', plain: 'tackles, interceptions, and loose-ball recoveries', format: (v) => Number(v).toFixed(2) },
  dribblesWonPer90: { label: '1v1 Dribbles Won/90', short: 'Dribbles Won', plain: 'beating defenders 1v1', format: (v) => Number(v).toFixed(2) },
  passPct: { label: 'Pass Completion %', short: 'Pass %', plain: 'overall passing accuracy', format: (v) => `${Number(v).toFixed(1)}%` },
  pressResistPct: { label: 'Under-Pressure Retention', short: 'Press Res %', plain: 'keeping the ball under tight pressing', format: (v) => `${Number(v).toFixed(1)}%` },
  dribblePct: { label: 'Dribble Success %', short: 'Dribble %', plain: '1v1 take-on reliability', format: (v) => `${Number(v).toFixed(1)}%` }
};

export const POSITION_GROUP_META = {
  GK: 'Goalkeeper (GK)',
  CB: 'Center-Back (CB)',
  FB: 'Full-Back / Wing-Back (FB)',
  CM: 'Central Midfield (CM)',
  W: 'Winger & Attacking Mid (W)',
  ST: 'Striker (ST)'
};

export const ROLE_PRESETS = [
  // Center-Back (CB)
  {
    id: 'ball_playing_cb',
    label: 'Ball-Playing CB',
    shortLabel: 'Ball-Playing CB',
    positionGroup: 'CB',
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
    id: 'stopper_cb',
    label: 'Stopper / Ball-Winning CB',
    shortLabel: 'Stopper CB',
    positionGroup: 'CB',
    positions: ['CB'],
    description: 'Front-foot defensive duels, aggressive pressing interventions, recovery volume, and low-risk circulation.',
    deployment: 'front-foot defending, duel dominance, and aggressive transition shutdown',
    weights: {
      defActionsPer90: 0.34,
      pressuresPer90: 0.22,
      counterpressPer90: 0.18,
      passPct: 0.14,
      pressResistPct: 0.12
    }
  },
  {
    id: 'wide_covering_cb',
    label: 'Wide / Covering CB',
    shortLabel: 'Covering CB',
    positionGroup: 'CB',
    positions: ['CB'],
    description: 'Sweeping wide channels behind a high defensive line with progressive carrying, recovery defending, and calm ball security.',
    deployment: 'back-three outer CB or high-line recovery defender covering wide transition space',
    weights: {
      defActionsPer90: 0.28,
      progCarriesPer90: 0.22,
      passPct: 0.20,
      pressResistPct: 0.16,
      xTPer90: 0.14
    }
  },

  // Full-Back / Wing-Back (FB)
  {
    id: 'attacking_wingback',
    label: 'Attacking Wing-Back',
    shortLabel: 'Attacking WB',
    positionGroup: 'FB',
    positions: ['FB'],
    description: 'Touchline overlapping carries, high expected threat, penalty-box entries, and final-third chance creation.',
    deployment: 'high-width overlapping runs, progressive flank carrying, and final-third delivery',
    weights: {
      xTPer90: 0.26,
      progCarriesPer90: 0.22,
      boxEntriesPer90: 0.20,
      xAPer90: 0.18,
      keyPassesPer90: 0.14
    }
  },
  {
    id: 'overlapping_traditional_fb',
    label: 'Overlapping Full-Back',
    shortLabel: 'Overlapping FB',
    positionGroup: 'FB',
    positions: ['FB'],
    description: 'Balanced two-way full-back pairing reliable flank defending with progressive wide passing and final-third crossing supply.',
    deployment: 'back-four flank balance combining defensive solidity with timed overlapping support',
    weights: {
      progPassesPer90: 0.24,
      defActionsPer90: 0.24,
      xTPer90: 0.20,
      xAPer90: 0.18,
      passPct: 0.14
    }
  },
  {
    id: 'inverted_fullback',
    label: 'Inverted Full-Back',
    shortLabel: 'Inverted FB',
    positionGroup: 'FB',
    positions: ['FB'],
    description: 'Tucking into midfield under pressure, progressive interior passing, secure retention, and rest-defense counter-pressing.',
    deployment: 'inverting into midfield build-up, press-resistant progression, and rest-defense control',
    weights: {
      pressResistPct: 0.26,
      progPassesPer90: 0.24,
      passPct: 0.20,
      defActionsPer90: 0.16,
      counterpressPer90: 0.14
    }
  },
  {
    id: 'lockdown_fullback',
    label: 'Lockdown Full-Back',
    shortLabel: 'Lockdown FB',
    positionGroup: 'FB',
    positions: ['FB'],
    description: 'Shutting down wide 1v1 attackers through high defensive volume, relentless pressing, and safe ball retention.',
    deployment: 'defensive flank security, wide-zone pressing, and transition protection behind attacking wingers',
    weights: {
      defActionsPer90: 0.34,
      pressuresPer90: 0.22,
      counterpressPer90: 0.18,
      pressResistPct: 0.14,
      passPct: 0.12
    }
  },

  // Central & Defensive Midfield (CDM / CM)
  {
    id: 'deep_lying_playmaker',
    label: 'CDM — Deep-Lying Playmaker (Regista)',
    shortLabel: 'Deep-Lying Playmaker',
    positionGroup: 'CM',
    positions: ['CM'],
    description: 'Dictating tempo from deep central zones through high-volume progressive passing, line-breaking threat, and press-resistant distribution.',
    deployment: 'deep #6 playmaker orchestrating first- and second-phase build-up from the base of midfield',
    weights: {
      progPassesPer90: 0.30,
      passPct: 0.25,
      xTPer90: 0.22,
      pressResistPct: 0.15,
      defActionsPer90: 0.08
    }
  },
  {
    id: 'press_resistant_6',
    label: 'CDM — Press-Resistant #6',
    shortLabel: 'Press-Resistant #6',
    positionGroup: 'CM',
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
    id: 'ball_winning_6',
    label: 'CDM — Ball-Winning #6 (Destroyer)',
    shortLabel: 'Ball-Winning #6',
    positionGroup: 'CM',
    positions: ['CM'],
    description: 'Disrupting opposition build-up with high tackle/interception volume, aggressive pressing, and immediate counter-pressing.',
    deployment: 'screening the back line, winning second balls, and shutting down central transitions',
    weights: {
      defActionsPer90: 0.32,
      pressuresPer90: 0.24,
      counterpressPer90: 0.22,
      pressResistPct: 0.12,
      passPct: 0.10
    }
  },
  {
    id: 'box_to_box_progressor',
    label: 'CM — Box-to-Box #8',
    shortLabel: 'Box-to-Box #8',
    positionGroup: 'CM',
    positions: ['CM'],
    description: 'Two-way midfield engine combining ball carrying, progressive passing volume, box arrival, and pressing output.',
    deployment: 'high-tempo #8 connecting middle and final thirds with two-way pressing and late box arrivals',
    weights: {
      xTPer90: 0.24,
      progCarriesPer90: 0.22,
      progPassesPer90: 0.20,
      pressuresPer90: 0.18,
      boxEntriesPer90: 0.16
    }
  },
  {
    id: 'mezzala_8',
    label: 'CM — Mezzala (Half-Space #8)',
    shortLabel: 'Mezzala #8',
    positionGroup: 'CM',
    positions: ['CM'],
    description: 'Operating in the left/right half-spaces to carry into the box, combine with wingers, and supply final-third key passes.',
    deployment: 'half-space interior #8 attacking pockets between opposition full-back and center-back',
    weights: {
      xTPer90: 0.25,
      progCarriesPer90: 0.22,
      boxEntriesPer90: 0.20,
      xAPer90: 0.18,
      keyPassesPer90: 0.15
    }
  },
  {
    id: 'tempo_controller_cm',
    label: 'CM — Tempo Controller',
    shortLabel: 'Tempo Controller',
    positionGroup: 'CM',
    positions: ['CM'],
    description: 'Ultra-clean circulation, elite press resistance, and structured vertical progression to sustain territorial control.',
    deployment: 'possession-dominant central midfielder stabilizing rhythm and recycling attacks cleanly',
    weights: {
      passPct: 0.30,
      pressResistPct: 0.28,
      progPassesPer90: 0.22,
      xTPer90: 0.12,
      counterpressPer90: 0.08
    }
  },

  // Attacking Midfielder (CAM) & Winger (W)
  {
    id: 'advanced_playmaker',
    label: 'CAM — Classic #10 (Playmaker)',
    shortLabel: 'CAM #10',
    positionGroup: 'W',
    positions: ['W'],
    description: 'Between-the-lines chance creation (xA & key passes), final-third incision, progressive passing, and tight-space composure.',
    deployment: 'central or half-space #10 unlocking low blocks with final passes and tight-space retention',
    weights: {
      xAPer90: 0.26,
      keyPassesPer90: 0.24,
      progPassesPer90: 0.20,
      xTPer90: 0.18,
      pressResistPct: 0.12
    }
  },
  {
    id: 'shadow_striker_10',
    label: 'CAM — Shadow Striker / Second Striker',
    shortLabel: 'Shadow Striker',
    positionGroup: 'W',
    positions: ['W'],
    description: 'Goal-first #10 crashing the penalty box behind the striker with high open-play shot quality and vertical box entries.',
    deployment: 'advanced #10 arriving late into the box as a secondary goalscorer off the #9',
    weights: {
      npXGPer90: 0.30,
      boxEntriesPer90: 0.24,
      xTPer90: 0.20,
      xAPer90: 0.16,
      pressuresPer90: 0.10
    }
  },
  {
    id: 'inverted_winger',
    label: 'W — Inverted Winger',
    shortLabel: 'Inverted Winger',
    positionGroup: 'W',
    positions: ['W'],
    description: 'Cutting inside from wide zones with 1v1 isolation threat, progressive carries into half-spaces, box entries, and open-play shot quality.',
    deployment: 'half-space isolation, 1v1 ball carrying into the box, and direct goal threat',
    weights: {
      xTPer90: 0.26,
      boxEntriesPer90: 0.22,
      progCarriesPer90: 0.18,
      dribblesWonPer90: 0.18,
      npXGPer90: 0.16
    }
  },
  {
    id: 'wide_creator_winger',
    label: 'W — Wide Creator / 1v1 Touchline Winger',
    shortLabel: 'Wide Creator',
    positionGroup: 'W',
    positions: ['W'],
    description: 'High-efficiency 1v1 isolation dribbling paired with final-third chance creation (xA) and consistent penalty-box supply.',
    deployment: 'touchline 1v1 isolation, beating full-backs, and creating high-value cutbacks and crosses',
    weights: {
      xAPer90: 0.24,
      dribblesWonPer90: 0.22,
      xTPer90: 0.20,
      boxEntriesPer90: 0.18,
      dribblePct: 0.16
    }
  },
  {
    id: 'pressing_inside_forward',
    label: 'W — Pressing / Inside Forward',
    shortLabel: 'Pressing Forward',
    positionGroup: 'W',
    positions: ['W'],
    description: 'Relentless high pressing and counter-pressing from the wing paired with direct diagonal runs into goalscoring zones.',
    deployment: 'high-pressing front three closing down opposition full-backs and attacking the far post',
    weights: {
      npXGPer90: 0.24,
      pressuresPer90: 0.22,
      counterpressPer90: 0.20,
      boxEntriesPer90: 0.18,
      xTPer90: 0.16
    }
  },

  // Striker (ST)
  {
    id: 'box_finisher_9',
    label: 'ST — Box Finisher / Poacher (#9)',
    shortLabel: 'Box Finisher #9',
    positionGroup: 'ST',
    positions: ['ST'],
    description: 'Elite non-penalty shot quality, high-value penalty-box occupation, and decisive final-third threat conversion.',
    deployment: 'occupying center-backs in the box and finishing high-probability open-play chances',
    weights: {
      npXGPer90: 0.38,
      boxEntriesPer90: 0.28,
      xTPer90: 0.18,
      xAPer90: 0.16
    }
  },
  {
    id: 'complete_linkup_striker',
    label: 'ST — Complete / Link-Up Striker',
    shortLabel: 'Link-Up Striker',
    positionGroup: 'ST',
    positions: ['ST'],
    description: 'Combining open-play goal threat with hold-up composure under pressure, wall passes, and chance creation for runners.',
    deployment: 'linking midfield and wingers under pressure while maintaining primary box goal threat',
    weights: {
      npXGPer90: 0.26,
      xAPer90: 0.22,
      keyPassesPer90: 0.18,
      pressResistPct: 0.18,
      boxEntriesPer90: 0.16
    }
  },
  {
    id: 'false_9_deep_striker',
    label: 'ST — False 9 / Deep-Dropping #9',
    shortLabel: 'False 9',
    positionGroup: 'ST',
    positions: ['ST'],
    description: 'Dropping into the #10 pocket to connect build-up cleanly under pressure, release runners in behind, and arrive late for shots.',
    deployment: 'deep-dropping central striker creating numerical superiority in midfield and feeding wingers',
    weights: {
      xAPer90: 0.24,
      keyPassesPer90: 0.22,
      pressResistPct: 0.20,
      passPct: 0.18,
      npXGPer90: 0.16
    }
  },
  {
    id: 'transition_striker',
    label: 'ST — Pressing / Transition Striker',
    shortLabel: 'Pressing Striker',
    positionGroup: 'ST',
    positions: ['ST'],
    description: 'Relentless first-line pressing and counter-pressing paired with direct channel carrying and non-penalty shot threat.',
    deployment: 'leading the high press, attacking space in transition, and direct channel runs',
    weights: {
      npXGPer90: 0.28,
      pressuresPer90: 0.22,
      counterpressPer90: 0.20,
      boxEntriesPer90: 0.16,
      progCarriesPer90: 0.14
    }
  }
];

export const GK_METRIC_LABELS = {
  savePct: { label: 'Save %', short: 'Save %', plain: 'stopping shots on target', format: (v) => `${Number(v).toFixed(1)}%` },
  xgPrevented: { label: 'xG Prevented', short: 'xG Prev', plain: 'goals saved above average expectation', format: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}` },
  xgPreventedPer90: { label: 'xG Prevented / 90', short: 'xG Prev/90', plain: 'shot-stopping value per match', format: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}` },
  savesPer90: { label: 'Saves / 90', short: 'Saves/90', plain: 'saves made per match', format: (v) => Number(v).toFixed(2) },
  claimsPunchesPer90: { label: 'Claims & Punches / 90', short: 'Claims/90', plain: 'commanding crosses in the box', format: (v) => Number(v).toFixed(2) },
  sweeperActionsPer90: { label: 'Sweeper Actions / 90', short: 'Sweeper/90', plain: 'sweeping danger outside the penalty box', format: (v) => Number(v).toFixed(2) },
  recoveriesPer90: { label: 'Recoveries / 90', short: 'Recov/90', plain: 'collecting loose balls in the area', format: (v) => Number(v).toFixed(2) },
  passPct: { label: 'Pass Completion %', short: 'Pass %', plain: 'overall passing accuracy from the back', format: (v) => `${Number(v).toFixed(1)}%` },
  longPassPct: { label: 'Long Pass %', short: 'Long Pass %', plain: 'accuracy on long kicks over 30 yards', format: (v) => `${Number(v).toFixed(1)}%` },
  passesPer90: { label: 'Passes Attempted / 90', short: 'Passes/90', plain: 'involvement in build-up play', format: (v) => Number(v).toFixed(1) }
};

export const GK_ROLE_PRESETS = [
  {
    id: 'shot_stopper_gk',
    label: 'Shot-Stopper GK',
    shortLabel: 'Shot-Stopper GK',
    positionGroup: 'GK',
    positions: ['GK'],
    description: 'High-leverage shot-stopping (xG Prevented/90 & Save %), workload resilience, and box command on crosses.',
    deployment: 'shot-stopping dominance, penalty-area command, and protecting a compact or mid-block defense',
    weights: {
      xgPreventedPer90: 0.35,
      savePct: 0.30,
      savesPer90: 0.20,
      claimsPunchesPer90: 0.15
    }
  },
  {
    id: 'sweeper_keeper',
    label: 'Sweeper-Keeper',
    shortLabel: 'Sweeper-Keeper',
    positionGroup: 'GK',
    positions: ['GK'],
    description: 'Proactive outside-box sweeping behind a high defensive line, loose-ball recovery, and calm short circulation.',
    deployment: 'high defensive line sweeping, space coverage behind center-backs, and calm first-phase circulation',
    weights: {
      sweeperActionsPer90: 0.30,
      passPct: 0.22,
      xgPreventedPer90: 0.20,
      recoveriesPer90: 0.14,
      passesPer90: 0.14
    }
  },
  {
    id: 'ball_playing_gk',
    label: 'Ball-Playing GK',
    shortLabel: 'Ball-Playing GK',
    positionGroup: 'GK',
    positions: ['GK'],
    description: 'High-volume build-up involvement, short and long distribution accuracy, backed by reliable shot-stopping.',
    deployment: 'possession build-up from the back with accurate line-breaking long distribution',
    weights: {
      passPct: 0.26,
      longPassPct: 0.24,
      passesPer90: 0.20,
      xgPreventedPer90: 0.18,
      savePct: 0.12
    }
  }
];

// Backward-compatible alias for legacy callers
export const GK_ROLE_PRESET = GK_ROLE_PRESETS[0];

export const ALL_ROLE_PRESETS = [...GK_ROLE_PRESETS, ...ROLE_PRESETS];

export function getRolePresetsForPosition(position) {
  if (!position || position === 'ALL') return ROLE_PRESETS;
  if (position === 'GK') return GK_ROLE_PRESETS;
  return ROLE_PRESETS.filter((r) => r.positions.includes(position));
}

export function getRolePresetGroups(includeGK = false) {
  const order = includeGK ? ['GK', 'CB', 'FB', 'CM', 'W', 'ST'] : ['CB', 'FB', 'CM', 'W', 'ST'];
  return order.map((pos) => ({
    position: pos,
    label: POSITION_GROUP_META[pos] || pos,
    presets: pos === 'GK' ? GK_ROLE_PRESETS : ROLE_PRESETS.filter((r) => r.positionGroup === pos)
  }));
}

export const ADJACENT_POSITIONS = {
  GK: ['GK'],
  CB: ['CB', 'FB'],
  FB: ['FB', 'CB', 'CM', 'W'],
  CM: ['CM', 'FB', 'W'],
  W: ['W', 'ST', 'CM'],
  ST: ['ST', 'W']
};

export const CROSS_POSITION_ADJACENT = {
  GK: ['GK'],
  CB: ['FB', 'CM'],
  FB: ['CB', 'CM', 'W'],
  CM: ['FB', 'W', 'ST'],
  W: ['ST', 'CM', 'FB'],
  ST: ['W', 'CM']
};

const GK_SIMILARITY_KEYS = [
  'savePct',
  'xgPreventedPer90',
  'savesPer90',
  'claimsPunchesPer90',
  'sweeperActionsPer90',
  'recoveriesPer90',
  'passPct',
  'longPassPct',
  'passesPer90'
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
  if (rolePresetOrId === 'modern_goalkeeper' || rolePresetOrId?.id === 'modern_goalkeeper') {
    return GK_ROLE_PRESET;
  }
  if (typeof rolePresetOrId === 'string') {
    return ALL_ROLE_PRESETS.find((r) => r.id === rolePresetOrId || r.label === rolePresetOrId) || null;
  }
  if (typeof rolePresetOrId === 'object' && rolePresetOrId.weights) {
    return rolePresetOrId;
  }
  return null;
}

function getBenchmarkCohort(pool, positions) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  const isGK = positions.includes('GK');
  const matched = pool.filter((p) => p && positions.includes(p.position) && p.metrics);
  if (isGK) {
    const qualified = matched.filter((p) => p.qualifiedMinutes !== false);
    return qualified.length > 0 ? qualified : matched;
  }
  return matched;
}

/**
 * Checks whether a player's listed position is naturally eligible for a tactical role preset.
 */
export function isRoleEligible(player, rolePresetOrId) {
  const preset = resolveRolePreset(rolePresetOrId);
  if (!player || !preset || !Array.isArray(preset.positions)) return false;
  return preset.positions.includes(player.position);
}

/**
 * Computes empirical mid-rank percentiles (1–99) for a player's raw metrics
 * against any reference cohort (e.g. a single position or a role-eligible pool).
 * Eliminates the cross-position percentile fallacy when comparing players from
 * different positions or evaluating out-of-position role conversions.
 */
export function computeEmpiricalPercentilesAgainstPool(player, cohort = [], keys = null) {
  if (!player?.metrics || !Array.isArray(cohort) || cohort.length === 0) {
    return extractPercentiles(player);
  }

  const metricKeys = keys || Object.keys(METRIC_LABELS);
  const result = {};

  for (const key of metricKeys) {
    const val = player.metrics[key];
    if (typeof val !== 'number' || !Number.isFinite(val)) continue;

    let below = 0;
    let equal = 0;
    let total = 0;

    for (const peer of cohort) {
      const pVal = peer?.metrics?.[key];
      if (typeof pVal !== 'number' || !Number.isFinite(pVal)) continue;
      total += 1;
      if (pVal < val) below += 1;
      else if (pVal === val) equal += 1;
    }

    if (total === 0) continue;
    const rawPct = ((below + 0.5 * equal) / total) * 100;
    result[key] = Math.max(1, Math.min(99, Math.round(rawPct)));
  }

  return result;
}

/**
 * Computes exact rank (1 = highest) for a player's metric within a cohort.
 * If the target player is outside the cohort (e.g. out-of-position evaluation),
 * includes the player in the denominator so rank never exceeds total.
 */
export function computeMetricRankInPool(player, cohort = [], key) {
  if (!player?.metrics || !Array.isArray(cohort) || cohort.length === 0) return null;
  const val = player.metrics[key];
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;

  let strictlyHigher = 0;
  let total = 0;
  let inCohort = false;

  for (const peer of cohort) {
    if (peer?.id && player?.id && peer.id === player.id) inCohort = true;
    const pVal = peer?.metrics?.[key];
    if (typeof pVal !== 'number' || !Number.isFinite(pVal)) continue;
    total += 1;
    if (pVal > val) strictlyHigher += 1;
  }

  if (total === 0) return null;
  const denom = inCohort ? total : total + 1;
  return { rank: strictlyHigher + 1, total: denom };
}

/**
 * Formats a plain-English ranking label with zero "%ile" jargon.
 * Prefers exact "Rank #X of N" when cohort rank is available; falls back to
 * "Top X%" / "Median" / "Bottom X%" when only a 0–100 score is present.
 */
export function formatPlainRankLabel(pct, rankInfo = null, cohortTag = '') {
  const suffix = cohortTag ? ` ${cohortTag}` : '';
  if (rankInfo && Number.isFinite(rankInfo.rank) && Number.isFinite(rankInfo.total) && rankInfo.total > 0) {
    return `Rank #${rankInfo.rank} of ${rankInfo.total}${suffix}`;
  }
  const rounded = Math.max(1, Math.min(99, Math.round(pct ?? 50)));
  if (rounded >= 48 && rounded <= 52) return `Median${suffix}`;
  if (rounded > 52) {
    const topPct = Math.max(1, 100 - rounded);
    return `Top ${topPct}%${suffix}`;
  }
  return `Bottom ${rounded}%${suffix}`;
}

/**
 * Computes average raw metric values for a specific position directly from a player pool.
 */
export function computePositionAveragesFromPool(players = [], position) {
  const cohort = players.filter((p) => p && (!position || p.position === position) && p.metrics);
  if (!cohort.length) return {};

  const avgs = {};
  for (const key of Object.keys(METRIC_LABELS)) {
    let sum = 0;
    let count = 0;
    for (const p of cohort) {
      const v = p.metrics[key];
      if (typeof v === 'number' && Number.isFinite(v)) {
        sum += v;
        count += 1;
      }
    }
    if (count > 0) {
      avgs[key] = sum / count;
    }
  }
  return avgs;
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
      note: `Reliable tournament sample (${nineties.toFixed(1)} full matches).`
    };
  }
  if (safeMinutes >= 360) {
    return {
      level: 'Medium',
      shortLabel: 'Med',
      minutes: safeMinutes,
      nineties,
      note: `Moderate sample (${nineties.toFixed(1)} full matches); cross-check with club minutes.`
    };
  }
  if (safeMinutes >= 270) {
    return {
      level: 'Low',
      shortLabel: 'Low',
      minutes: safeMinutes,
      nineties,
      note: `Small tournament sample (${nineties.toFixed(1)} full matches); per-90 rates carry higher variance.`
    };
  }
  return {
    level: 'Very Low',
    shortLabel: '<3m',
    minutes: safeMinutes,
    nineties,
    note: `Very small sample (${nineties.toFixed(1)} full matches, under 270 min); treat per-90 numbers with caution.`
  };
}

/**
 * Computes weighted Role Fit Score (0–100).
 * When `pool` is provided, evaluates the player's raw per-90 metrics empirically against
 * the role-eligible cohort (`preset.positions`) so multi-position presets and out-of-position
 * evaluations stay apples-to-apples (a CM with low attacking volume cannot outrank elite Wingers
 * as an Inverted Winger). Falls back to stored positional percentiles when `pool` is omitted.
 */
export function getRoleCompatibilityFactor(player, preset) {
  if (!player?.position || !preset) return 1;
  if (preset.positions.includes(player.position)) return 1;
  if (CROSS_POSITION_ADJACENT[player.position]?.includes(preset.positionGroup)) return 0.85;
  return 0.55;
}

export function getRoleFitBreakdown(player, rolePresetOrId, pool = null) {
  const preset = resolveRolePreset(rolePresetOrId);
  if (!player || !preset) return null;

  const isGK = preset.positionGroup === 'GK';
  const labels = isGK ? GK_METRIC_LABELS : METRIC_LABELS;
  const weightKeys = Object.keys(preset.weights);
  let pcts;
  let cohortSize = 0;

  if (Array.isArray(pool) && pool.length > 0 && player.metrics) {
    const roleCohort = getBenchmarkCohort(pool, preset.positions);
    const refCohort = roleCohort.length > 0 ? roleCohort : pool;
    cohortSize = refCohort.length;
    pcts = computeEmpiricalPercentilesAgainstPool(player, refCohort, weightKeys);
  } else {
    pcts = extractPercentiles(player);
  }

  const rows = [];
  let weightedSum = 0;
  let totalWeight = 0;
  for (const [key, weight] of Object.entries(preset.weights)) {
    const pct = pcts[key];
    const raw = player.metrics?.[key];
    if (typeof pct === 'number' && Number.isFinite(pct)) {
      weightedSum += pct * weight;
      totalWeight += weight;
      rows.push({
        key,
        label: labels[key]?.label || key,
        short: labels[key]?.short || key,
        weightPct: Math.round(weight * 100),
        percentile: Math.round(pct),
        formattedRaw: typeof raw === 'number' && labels[key]?.format ? labels[key].format(raw) : '—'
      });
    }
  }

  const rawScore = totalWeight > 0 ? weightedSum / totalWeight : 0;
  const compatFactor = getRoleCompatibilityFactor(player, preset);
  const finalScore = Math.max(0, Math.min(100, Math.round(rawScore * compatFactor)));

  return {
    preset,
    rows,
    cohortSize,
    rawScore: Math.round(rawScore),
    compatFactor,
    finalScore
  };
}

export function computeRoleFitScore(player, rolePresetOrId, pool = null) {
  const breakdown = getRoleFitBreakdown(player, rolePresetOrId, pool);
  return breakdown ? breakdown.finalScore : null;
}

/**
 * Selects the highest-fitting tactical role preset aligned with the player's position.
 */
export function inferDefaultRolePreset(player, pool = null) {
  if (!player) return ROLE_PRESETS[0];
  const candidates =
    player.position === 'GK'
      ? GK_ROLE_PRESETS
      : (() => {
          const posMatches = ROLE_PRESETS.filter((r) => r.positions.includes(player.position));
          return posMatches.length > 0 ? posMatches : ROLE_PRESETS;
        })();

  let best = candidates[0];
  let bestScore = -1;
  for (const preset of candidates) {
    const score = computeRoleFitScore(player, preset, pool) ?? 0;
    if (score > bestScore) {
      bestScore = score;
      best = preset;
    }
  }
  return best;
}

function buildPoolZStats(players, keys) {
  const stats = {};
  for (const key of keys) {
    const vals = [];
    for (const p of players) {
      const v = p?.metrics?.[key];
      if (typeof v === 'number' && Number.isFinite(v)) vals.push(v);
    }
    if (vals.length < 2) continue;
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (vals.length - 1);
    const sd = Math.sqrt(variance);
    if (sd > 0) stats[key] = { mean, sd };
  }
  return stats;
}

function clampZ(z) {
  return Math.max(-2.5, Math.min(2.5, z));
}

/**
 * Finds the top N statistically similar players using standardized raw per-90 metric distance
 * across the full tournament pool (not incomparable within-position percentiles), constrained
 * to tactically compatible positions (`scope: 'same' | 'adjacent'`).
 * Prevents cross-position fallacies (e.g. a CB matching a Winger).
 */
export function findSimilarPlayers(target, players = [], limit = 3, options = {}) {
  if (!target || !Array.isArray(players) || players.length === 0 || limit <= 0) {
    return [];
  }

  const isGK = target.position === 'GK';
  const isolatedPool = isGK
    ? players.filter((p) => p?.position === 'GK')
    : players.filter((p) => p?.position !== 'GK');
  const activeSimKeys = isGK ? GK_SIMILARITY_KEYS : SIMILARITY_KEYS;
  const activeMetricLabels = isGK ? GK_METRIC_LABELS : METRIC_LABELS;

  const scope = isGK ? 'same' : options.scope === 'same' ? 'same' : 'adjacent';
  const allowedPositions =
    scope === 'same'
      ? [target.position]
      : CROSS_POSITION_ADJACENT[target.position] || ADJACENT_POSITIONS[target.position] || [target.position];

  const poolStats = buildPoolZStats(isolatedPool, activeSimKeys);
  const useRawMetrics = Boolean(target.metrics && Object.keys(poolStats).length >= 4);
  const targetPcts = extractPercentiles(target);

  const scored = [];

  for (const candidate of isolatedPool) {
    if (!candidate || candidate.id === target.id) continue;
    if (target.position && candidate.position && !allowedPositions.includes(candidate.position)) {
      continue;
    }

    if (useRawMetrics && candidate.metrics) {
      const sharedKeys = activeSimKeys.filter(
        (k) =>
          poolStats[k] &&
          typeof target.metrics[k] === 'number' &&
          Number.isFinite(target.metrics[k]) &&
          typeof candidate.metrics[k] === 'number' &&
          Number.isFinite(candidate.metrics[k])
      );
      if (sharedKeys.length === 0) continue;

      let sqSum = 0;
      let bestShared = null;
      let maxDiff = null;

      for (const k of sharedKeys) {
        const { mean, sd } = poolStats[k];
        const tRaw = target.metrics[k];
        const cRaw = candidate.metrics[k];
        const tZ = clampZ((tRaw - mean) / sd);
        const cZ = clampZ((cRaw - mean) / sd);
        const deltaZ = cZ - tZ;
        const absDeltaZ = Math.abs(deltaZ);
        sqSum += deltaZ * deltaZ;

        const sharedScore = Math.min(tZ, cZ) - absDeltaZ * 0.28;
        if (!bestShared || sharedScore > bestShared.score) {
          bestShared = {
            key: k,
            label: activeMetricLabels[k]?.short || k,
            format: activeMetricLabels[k]?.format || ((v) => String(v)),
            targetRaw: tRaw,
            candidateRaw: cRaw,
            targetPct: Math.round(targetPcts[k] ?? 50),
            candidatePct: Math.round(extractPercentiles(candidate)[k] ?? 50),
            score: sharedScore
          };
        }

        if (!maxDiff || absDeltaZ > maxDiff.absDeltaZ) {
          maxDiff = {
            key: k,
            label: activeMetricLabels[k]?.short || k,
            format: activeMetricLabels[k]?.format || ((v) => String(v)),
            targetRaw: tRaw,
            candidateRaw: cRaw,
            deltaZ,
            absDeltaZ
          };
        }
      }

      const rmsZ = Math.sqrt(sqSum / sharedKeys.length);
      const posPenalty = scope === 'adjacent' ? 0 : candidate.position === target.position ? 0 : 0.18;
      const similarityPct = Math.max(0, Math.min(99, Math.round(100 * Math.exp(-0.52 * (rmsZ + posPenalty)))));

      const tFmt = bestShared.format(bestShared.targetRaw);
      const cFmt = bestShared.format(bestShared.candidateRaw);
      const sharedText = `Both strong in ${bestShared.label} (${tFmt} vs ${cFmt})`;

      const diffDir = maxDiff.candidateRaw >= maxDiff.targetRaw ? 'higher' : 'lower';
      const candFmt = maxDiff.format(maxDiff.candidateRaw);
      const targFmt = maxDiff.format(maxDiff.targetRaw);
      const diffText =
        maxDiff.absDeltaZ <= 0.25
          ? `Closely aligned across core metrics (closest gap in ${maxDiff.label}: ${candFmt} vs ${targFmt})`
          : `${candidate.name.split(' ')[0]} is ${diffDir} in ${maxDiff.label} (${candFmt} vs ${targFmt})`;

      scored.push({
        player: candidate,
        similarityPct,
        samePosition: candidate.position === target.position,
        sharedStrength: {
          key: bestShared.key,
          label: bestShared.label,
          targetPct: bestShared.targetPct,
          candidatePct: bestShared.candidatePct,
          targetRaw: bestShared.targetRaw,
          candidateRaw: bestShared.candidateRaw,
          text: sharedText
        },
        biggestDifference: {
          key: maxDiff.key,
          label: maxDiff.label,
          deltaZ: Number(maxDiff.deltaZ.toFixed(2)),
          text: diffText
        }
      });
    } else {
      // Fallback for legacy objects that carry percentiles without raw metrics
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
      const posPenalty = candidate.position === target.position ? 0 : 20;
      const similarityPct = Math.max(0, Math.min(99, Math.round(100 - (rmsDist + posPenalty))));

      scored.push({
        player: candidate,
        similarityPct,
        samePosition: candidate.position === target.position,
        sharedStrength: {
          key: bestShared.key,
          label: bestShared.label,
          targetPct: bestShared.targetPct,
          candidatePct: bestShared.candidatePct,
          text: `Both strong in ${bestShared.label} (${formatPlainRankLabel(bestShared.targetPct)} vs ${formatPlainRankLabel(bestShared.candidatePct)})`
        },
        biggestDifference: {
          key: maxDiff.key,
          label: maxDiff.label,
          deltaPct: maxDiff.deltaPct,
          text: `${candidate.name.split(' ')[0]} is ${maxDiff.deltaPct >= 0 ? '+' : ''}${maxDiff.deltaPct} pts in ${maxDiff.label}`
        }
      });
    }
  }

  return scored
    .sort((a, b) => {
      if (b.similarityPct !== a.similarityPct) return b.similarityPct - a.similarityPct;
      if (a.samePosition !== b.samePosition) return a.samePosition ? -1 : 1;
      return (b.player.minutes ?? 0) - (a.player.minutes ?? 0);
    })
    .slice(0, limit);
}

/**
 * Generates a deterministic, mathematically truthful football scouting verdict and
 * copy-ready WhatsApp/email summary brief.
 */
export function generateScoutingVerdict(player, rolePresetOrId = null, pool = null) {
  const isGK = player?.position === 'GK';
  const activeLabels = isGK ? GK_METRIC_LABELS : METRIC_LABELS;
  const sampleConfidence = getSampleConfidence(player?.minutes);
  const isolatedPool = Array.isArray(pool)
    ? isGK
      ? pool.filter((p) => p.position === 'GK')
      : pool.filter((p) => p.position !== 'GK')
    : null;
  const resolved = resolveRolePreset(rolePresetOrId);
  const rolePreset = isGK
    ? resolved && resolved.positions.includes('GK')
      ? resolved
      : inferDefaultRolePreset(player, isolatedPool)
    : resolved && !resolved.positions.includes('GK')
      ? resolved
      : inferDefaultRolePreset(player, isolatedPool);
  const eligible = isRoleEligible(player, rolePreset);
  const roleFitScore = computeRoleFitScore(player, rolePreset, isolatedPool) ?? 0;

  const pcts = extractPercentiles(player);
  const posCohort =
    Array.isArray(isolatedPool) && isolatedPool.length > 0
      ? getBenchmarkCohort(isolatedPool, [player?.position])
      : [];
  const roleCohort =
    Array.isArray(isolatedPool) && isolatedPool.length > 0
      ? getBenchmarkCohort(isolatedPool, rolePreset.positions)
      : [];
  const roleCohortPcts =
    roleCohort.length > 0 && player?.metrics
      ? computeEmpiricalPercentilesAgainstPool(player, roleCohort, Object.keys(rolePreset.weights))
      : pcts;

  const metrics = player?.metrics || {};
  const roleKeys = Object.keys(rolePreset.weights);

  const allEntries = Object.entries(pcts)
    .filter(([k, v]) => activeLabels[k] && typeof v === 'number' && Number.isFinite(v))
    .map(([key, pct]) => ({
      key,
      pct: Math.round(pct),
      rolePct: Math.round(roleCohortPcts[key] ?? pct),
      meta: activeLabels[key],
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
    const rankInfo = computeMetricRankInPool(player, posCohort, e.key);
    const rankLabel = formatPlainRankLabel(e.pct, rankInfo, player.position);
    return `${e.meta.label}: ${valStr} (${rankLabel})`;
  });

  const roleScopedLow = allEntries
    .filter((e) => e.isRoleCore)
    .sort((a, b) => a.rolePct - b.rolePct);
  const secondaryLow = allEntries
    .filter((e) => !e.isRoleCore)
    .sort((a, b) => a.pct - b.pct);
  const weakestCore = roleScopedLow[0] || allEntries.sort((a, b) => a.pct - b.pct)[0];
  const weakestSecondary = secondaryLow[0] || null;
  const refLabel = eligible ? player.position : rolePreset.positions.join('/');

  let watchOut = 'Balanced profile with no acute single-metric deficit inside peer group.';
  if (weakestCore) {
    const weakVal = typeof weakestCore.val === 'number' ? weakestCore.meta.format(weakestCore.val) : '—';
    const cmpPct = eligible ? weakestCore.pct : weakestCore.rolePct;
    const cmpCohort = eligible ? posCohort : roleCohort;
    const weakRank = computeMetricRankInPool(player, cmpCohort, weakestCore.key);
    const weakRankLabel = formatPlainRankLabel(cmpPct, weakRank, refLabel);

    if (cmpPct < 40) {
      watchOut = `${weakestCore.meta.label} trails the ${refLabel} average (${weakVal}, ${weakRankLabel}) — main area to watch.`;
    } else if (cmpPct < 50) {
      watchOut = `${weakestCore.meta.label} sits just below the ${refLabel} midpoint (${weakVal}, ${weakRankLabel}).`;
    } else if (weakestSecondary && weakestSecondary.pct < 45) {
      const secVal = typeof weakestSecondary.val === 'number' ? weakestSecondary.meta.format(weakestSecondary.val) : '—';
      const secRank = computeMetricRankInPool(player, posCohort, weakestSecondary.key);
      const secRankLabel = formatPlainRankLabel(weakestSecondary.pct, secRank, player.position);
      watchOut = `Solid across core role numbers; the main trade-off is ${weakestSecondary.meta.label} (${secVal}, ${secRankLabel}).`;
    } else {
      watchOut = `No clear gap against ${refLabel} peers — every core role metric sits above the midpoint (lowest: ${weakestCore.meta.label} at ${weakVal}, ${weakRankLabel}).`;
    }
  }

  // Non-penalty finishing variance context (Head Coach & Data Analyst check)
  let finishingNote = null;
  if (!isGK && player?.totals && typeof player.totals.npXG === 'number' && typeof player.totals.goals === 'number') {
    const npXG = player.totals.npXG;
    const npGoals = player.totals.goals;
    const diff = Number((npGoals - npXG).toFixed(2));
    if (npXG >= 0.8 && diff <= -1.0) {
      finishingNote = `Getting into good scoring spots (${npXG.toFixed(2)} non-penalty xG) with ${npGoals} open-play goals so far — repeatable movement usually outlasts a cold tournament streak.`;
    } else if (npXG >= 0.5 && diff >= 1.0) {
      finishingNote = `Hot finishing run (${npGoals} non-penalty goals from ${npXG.toFixed(2)} xG) — check club data to see if shot volume supports that rate over a full season.`;
    }
  }

  if (sampleConfidence.level === 'Low' || sampleConfidence.level === 'Very Low') {
    watchOut += ` Sample note: ${sampleConfidence.minutes} min (${sampleConfidence.nineties.toFixed(1)} full matches) — confirm against a full club season.`;
  }

  const fitBand =
    roleFitScore >= 75 ? 'Strong fit' : roleFitScore >= 58 ? 'Viable fit' : 'Situational / developmental fit';
  const posNote = eligible
    ? ''
    : ` (compared against Euro 2024 ${rolePreset.positions.join('/')} players)`;
  const tacticalFit = `${fitBand} as ${rolePreset.label} (${roleFitScore}/100)${posNote} — best used for ${rolePreset.deployment}.`;

  // Plain-English 2-sentence takeaway readable by head coaches and casual fans alike
  let plainSummary = '';
  if (isGK) {
    const m = metrics;
    const xgSign = (m.xgPrevented ?? 0) >= 0 ? `+${Number(m.xgPrevented ?? 0).toFixed(2)}` : Number(m.xgPrevented ?? 0).toFixed(2);
    const styleLine =
      (m.sweeperActionsPer90 ?? 0) >= 1.3 && (m.passPct ?? 0) >= 75
        ? 'Plays proactively off the line as a sweeper-distributor suited to a higher defensive line.'
        : (m.claimsPunchesPer90 ?? 0) >= 1.5 || (m.savesPer90 ?? 0) >= 3.0
          ? 'Built around heavy shot-stopping and box command, with fewer outside-box sweeps or short build-up passes.'
          : 'Balanced shot-stopper with steady area command and measured distribution from the back.';
    plainSummary = `${player.name} played ${player.matches} matches (${sampleConfidence.nineties.toFixed(1)} full games) for ${player.team}, stopping ${m.saves} of ${m.shotsOnTargetFaced} shots on target (${Number(m.savePct ?? 0).toFixed(1)}% save rate, ${xgSign} goals saved vs expected). ${styleLine}`;
  } else {
    const top1 = chosenStrengths[0]?.meta?.plain || 'all-round involvement';
    const top2 = chosenStrengths[1]?.meta?.plain || null;
    const leadTraits = top2 ? `${top1} and ${top2}` : top1;
    const secondSentence = finishingNote
      ? finishingNote
      : weakestCore && (eligible ? weakestCore.pct : weakestCore.rolePct) < 45
        ? `Compared to other Euro 2024 ${refLabel} players, the main watch-out is ${weakestCore.meta.plain}.`
        : `Across the tournament, the profile held up above the ${refLabel} average in every core ${rolePreset.shortLabel.toLowerCase()} area.`;
    plainSummary = `Across ${player.matches} matches (${sampleConfidence.nineties.toFixed(1)} full games) for ${player.team}, ${player.name} stood out most for ${leadTraits}. ${secondSentence}`;
  }

  const qualifiedGkCount = isGK ? posCohort.length || 21 : 21;
  const cohortSourceLine = isGK
    ? `Source: UEFA Euro 2024 · Hudl StatsBomb Open Data (${qualifiedGkCount} qualified goalkeepers >=270 min)`
    : `Source: UEFA Euro 2024 · Hudl StatsBomb Open Data (${isolatedPool?.length || 166} outfield players >=270 min)`;

  const summaryText = [
    `SCOUTING BRIEF: ${player.name} (${player.team} · ${player.exactRole}, ${player.position})`,
    `In Plain English: ${plainSummary}`,
    `Sample: ${sampleConfidence.minutes} min (${sampleConfidence.nineties.toFixed(1)} matches · ${sampleConfidence.level} Confidence) | Role Fit: ${roleFitScore}/100 (${rolePreset.label})`,
    `Strengths: ${strengths.slice(0, 2).join('; ')}`,
    `Watch-out: ${watchOut}`,
    `Tactical Fit: ${tacticalFit}`,
    cohortSourceLine
  ].join('\n');

  return {
    rolePreset,
    roleFitScore,
    isRoleEligible: eligible,
    sampleConfidence,
    plainSummary,
    finishingNote,
    strengths,
    watchOut,
    tacticalFit,
    summaryText
  };
}
