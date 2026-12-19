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

/**
 * Resolves any player ID (either one of the 11 featured pitch players or any of the 166 screener players)
 * into a unified comparison object with guaranteed `metrics` and `percentiles`.
 */
export function resolveComparisonPlayer(targetId, featuredPlayers = [], screenerPlayers = []) {
  const fromScreener = screenerPlayers.find((p) => p.id === targetId);
  const fromFeatured = featuredPlayers.find((p) => p.id === targetId);

  if (fromScreener) {
    return {
      ...fromScreener,
      radar: fromFeatured?.radar || null
    };
  }
  if (fromFeatured) {
    const fallbackPercentiles = Object.fromEntries(
      (fromFeatured.radar || []).map((r) => [r.key, r.percentile])
    );
    return {
      ...fromFeatured,
      percentiles: fallbackPercentiles,
      featured: true
    };
  }
  return screenerPlayers[0] || featuredPlayers[0] || null;
}
