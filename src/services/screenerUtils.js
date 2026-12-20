function toSafeNumber(val, fallback = 0) {
  if (val === '' || val === null || val === undefined) return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export const DEFAULT_SCREENER_FILTERS = {
  position: 'ALL',
  team: 'ALL',
  query: '',
  minMinutes: 270,
  minXT: 0,
  minNpXG: 0,
  minPressResist: 0,
  sortKey: 'xTPer90',
  sortDir: 'desc'
};

/**
 * Pure filter + sort engine for all 166 qualified UEFA Euro 2024 players.
 * Safely coerces cleared/NaN numeric thresholds to 0.
 */
export function filterAndSortScreener(players = [], rawFilters = {}) {
  const filters = { ...DEFAULT_SCREENER_FILTERS, ...rawFilters };
  const pos = filters.position || 'ALL';
  const team = filters.team || 'ALL';
  const q = String(filters.query || '').trim().toLowerCase();
  const minMinutes = toSafeNumber(filters.minMinutes, 0);
  const minXT = toSafeNumber(filters.minXT, 0);
  const minNpXG = toSafeNumber(filters.minNpXG, 0);
  const minPressResist = toSafeNumber(filters.minPressResist, 0);
  const sortKey = filters.sortKey || 'xTPer90';
  const sortDir = filters.sortDir === 'asc' ? 1 : -1;

  const filtered = players.filter((p) => {
    if (pos !== 'ALL' && p.position !== pos) return false;
    if (team !== 'ALL' && p.team !== team) return false;
    if (p.minutes < minMinutes) return false;
    if ((p.metrics?.xTPer90 ?? 0) < minXT) return false;
    if ((p.metrics?.npXGPer90 ?? 0) < minNpXG) return false;
    if ((p.metrics?.pressResistPct ?? 0) < minPressResist) return false;
    if (q) {
      const hay = `${p.name} ${p.team} ${p.exactRole} ${p.position}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const getSortVal = (p) => {
    if (sortKey === 'minutes') return p.minutes ?? 0;
    if (sortKey === 'matches') return p.matches ?? 0;
    if (sortKey === 'name') return p.name || '';
    return p.metrics?.[sortKey] ?? 0;
  };

  return [...filtered].sort((a, b) => {
    const va = getSortVal(a);
    const vb = getSortVal(b);
    if (typeof va === 'string' && typeof vb === 'string') {
      return va.localeCompare(vb) * sortDir;
    }
    return (Number(va) - Number(vb)) * sortDir;
  });
}

const RADAR_AXES_BY_POS = {
  GK: [
    { key: 'savePct', label: 'Save %' },
    { key: 'xgPreventedPer90', label: 'xG Prevented/90' },
    { key: 'claimsPunchesPer90', label: 'Claims & Punches' },
    { key: 'sweeperActionsPer90', label: 'Sweeper Actions' },
    { key: 'passPct', label: 'Pass Acc %' },
    { key: 'longPassPct', label: 'Long Pass %' }
  ],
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

/**
 * Builds the 6 position-specific comparison axes for any of the 166 qualified players.
 */
export function buildPlayerRadarAxes(player) {
  if (!player) return [];
  if (Array.isArray(player.radar) && player.radar.length > 0) return player.radar;
  const axes = RADAR_AXES_BY_POS[player.position] || RADAR_AXES_BY_POS.CM;
  const pcts = player.percentiles || {};
  const metrics = player.metrics || {};
  return axes.map((a) => ({
    metric: a.label,
    key: a.key,
    percentile: typeof pcts[a.key] === 'number' ? pcts[a.key] : 50,
    posMedian: 50,
    rawValue: metrics[a.key] ?? 0
  }));
}

/**
 * Resolves any player ID from the 166-player UEFA Euro 2024 pool
 * into a unified player object with guaranteed `metrics`, `percentiles`, and `radar`.
 */
export function resolveComparisonPlayer(targetId, featuredPlayers = [], screenerPlayers = [], goalkeepers = []) {
  const fromGK = goalkeepers.find((p) => p.id === targetId);
  if (fromGK) {
    return {
      ...fromGK,
      radar: buildPlayerRadarAxes(fromGK)
    };
  }
  const fromScreener = screenerPlayers.find((p) => p.id === targetId);
  const fromFeatured = featuredPlayers.find((p) => p.id === targetId);

  if (fromScreener) {
    const merged = {
      ...fromScreener,
      radar: fromFeatured?.radar || null
    };
    return {
      ...merged,
      radar: buildPlayerRadarAxes(merged)
    };
  }
  if (fromFeatured) {
    const fallbackPercentiles = Object.fromEntries(
      (fromFeatured.radar || []).map((r) => [r.key, r.percentile])
    );
    return {
      ...fromFeatured,
      percentiles: fallbackPercentiles,
      radar: buildPlayerRadarAxes(fromFeatured),
      featured: true
    };
  }
  const fallback = screenerPlayers[0] || featuredPlayers[0] || null;
  return fallback ? { ...fallback, radar: buildPlayerRadarAxes(fallback) } : null;
}
