import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  GitCompare,
  Crosshair,
  RotateCcw
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import {
  DEFAULT_SCREENER_FILTERS,
  filterAndSortScreener
} from '../services/screenerUtils.js';
import {
  ROLE_PRESETS,
  GK_ROLE_PRESETS,
  METRIC_LABELS,
  GK_METRIC_LABELS,
  getRolePresetGroups,
  computeRoleFitScore,
  isRoleEligible,
  getSampleConfidence
} from '../utils/scoutingIntelligence.js';

const POSITIONS = ['ALL', 'GK', 'CB', 'FB', 'CM', 'W', 'ST'];

const GK_SORT_COLUMNS = [
  { key: 'minutes', label: 'Min' },
  { key: 'saves', label: 'Saves' },
  { key: 'shotsOnTargetFaced', label: 'SoT' },
  { key: 'savePct', label: 'Save %' },
  { key: 'goalsConceded', label: 'GC' },
  { key: 'xgFaced', label: 'xG Faced' },
  { key: 'xgPrevented', label: 'xG Prev' },
  { key: 'claimsPunchesPer90', label: 'Claims/90' },
  { key: 'sweeperActionsPer90', label: 'Swp/90' },
  { key: 'passPct', label: 'Pass %' },
  { key: 'longPassPct', label: 'Long %' }
];

const SORT_COLUMNS = [
  { key: 'minutes', label: 'Min' },
  { key: 'xTPer90', label: 'xT/90' },
  { key: 'npXGPer90', label: 'npXG/90' },
  { key: 'xAPer90', label: 'xA/90' },
  { key: 'progPassesPer90', label: 'Prog Pass' },
  { key: 'progCarriesPer90', label: 'Prog Carry' },
  { key: 'pressResistPct', label: 'Press Res %' },
  { key: 'defActionsPer90', label: 'Def Act' }
];

export function TournamentScreener({
  players = [],
  goalkeepers = [],
  activeCompareId,
  activePrimaryId,
  onSendToComparison,
  onInspectFeatured
}) {
  const { theme, darkMode } = usePerformance();
  const [filters, setFilters] = useState(DEFAULT_SCREENER_FILTERS);
  const [activeRoleId, setActiveRoleId] = useState('ALL');
  const [roleScope, setRoleScope] = useState('eligible'); // 'eligible' | 'all'
  const [showAllRoles, setShowAllRoles] = useState(false);
  const [showAllRows, setShowAllRows] = useState(false);

  const isGKMode = filters.position === 'GK';
  const [gkSort, setGkSort] = useState({ key: 'xgPrevented', dir: 'desc' });

  const outfieldRoleGroups = useMemo(() => getRolePresetGroups(false), []);

  const activePreset = useMemo(
    () =>
      isGKMode
        ? GK_ROLE_PRESETS.find((r) => r.id === activeRoleId) || null
        : ROLE_PRESETS.find((r) => r.id === activeRoleId) || null,
    [activeRoleId, isGKMode]
  );

  const qualifiedGkCount = useMemo(
    () => goalkeepers.filter((g) => g.qualifiedMinutes !== false).length || goalkeepers.length,
    [goalkeepers]
  );

  const teams = useMemo(() => {
    const source = isGKMode ? goalkeepers : players;
    const set = new Set(source.map((p) => p.team));
    return ['ALL', ...Array.from(set).sort()];
  }, [players, goalkeepers, isGKMode]);

  const matched = useMemo(() => {
    if (isGKMode) {
      const q = String(filters.query || '').trim().toLowerCase();
      const filteredGKs = goalkeepers.filter((g) => {
        if (filters.team !== 'ALL' && g.team !== filters.team) return false;
        if (q) {
          const hay = `${g.name} ${g.team} ${g.exactRole} GK`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      const enrichedGKs = activePreset
        ? filteredGKs.map((g) => ({
            ...g,
            _roleFitScore: computeRoleFitScore(g, activePreset, goalkeepers) ?? 0,
            _roleEligible: true
          }))
        : filteredGKs;

      const dir = gkSort.dir === 'asc' ? 1 : -1;
      return [...enrichedGKs].sort((a, b) => {
        if (gkSort.key === 'roleFit' && activePreset) {
          if (a._roleFitScore !== b._roleFitScore) {
            return (a._roleFitScore - b._roleFitScore) * dir;
          }
          return b.minutes - a.minutes;
        }
        const va = gkSort.key === 'minutes' ? a.minutes : a.metrics?.[gkSort.key] ?? -Infinity;
        const vb = gkSort.key === 'minutes' ? b.minutes : b.metrics?.[gkSort.key] ?? -Infinity;
        if (va !== vb) return (va - vb) * dir;
        return b.minutes - a.minutes;
      });
    }

    const base = filterAndSortScreener(players, filters);
    if (!activePreset) return base;

    const scoped =
      roleScope === 'eligible' && filters.position === 'ALL'
        ? base.filter((p) => isRoleEligible(p, activePreset))
        : base;

    const withRoleFit = scoped.map((p) => ({
      ...p,
      _roleFitScore: computeRoleFitScore(p, activePreset, players) ?? 0,
      _roleEligible: isRoleEligible(p, activePreset)
    }));

    if (filters.sortKey === 'roleFit') {
      const dir = filters.sortDir === 'asc' ? 1 : -1;
      return [...withRoleFit].sort((a, b) => {
        if (a._roleFitScore !== b._roleFitScore) {
          return (a._roleFitScore - b._roleFitScore) * dir;
        }
        return b.minutes - a.minutes;
      });
    }
    return withRoleFit;
  }, [players, goalkeepers, filters, activePreset, roleScope, isGKMode, gkSort]);

  const visibleRows = showAllRows ? matched : matched.slice(0, 20);

  const handleSelectRolePreset = (roleId) => {
    setActiveRoleId(roleId);
    if (isGKMode) {
      if (roleId === 'ALL') {
        setGkSort((prev) => (prev.key === 'roleFit' ? { key: 'xgPrevented', dir: 'desc' } : prev));
      } else {
        setGkSort({ key: 'roleFit', dir: 'desc' });
      }
      return;
    }

    setShowAllRows(false);
    if (roleId === 'ALL') {
      setFilters((prev) => ({
        ...prev,
        sortKey: prev.sortKey === 'roleFit' ? 'xTPer90' : prev.sortKey,
        sortDir: 'desc'
      }));
    } else {
      const chosenPreset = ROLE_PRESETS.find((r) => r.id === roleId);
      setRoleScope('eligible');
      setFilters((prev) => {
        const keepPos =
          prev.position !== 'ALL' && chosenPreset && chosenPreset.positions.includes(prev.position);
        return {
          ...prev,
          position: keepPos ? prev.position : 'ALL',
          sortKey: 'roleFit',
          sortDir: 'desc'
        };
      });
    }
  };

  const handlePositionClick = (pos) => {
    const leavingGK = isGKMode && pos !== 'GK';
    const enteringGK = !isGKMode && pos === 'GK';
    setFilters((prev) => ({
      ...prev,
      position: pos,
      team: 'ALL',
      sortKey: leavingGK && prev.sortKey === 'roleFit' ? 'xTPer90' : prev.sortKey
    }));
    setShowAllRoles(false);
    if (enteringGK) {
      setActiveRoleId('ALL');
      setGkSort((prev) => (prev.key === 'roleFit' ? { key: 'xgPrevented', dir: 'desc' } : prev));
      setShowAllRows(true);
    } else if (leavingGK) {
      setActiveRoleId('ALL');
      setShowAllRows(false);
    } else if (activePreset && pos !== 'ALL' && !activePreset.positions.includes(pos)) {
      setActiveRoleId('ALL');
      setFilters((prev) => ({
        ...prev,
        position: pos,
        team: 'ALL',
        sortKey: prev.sortKey === 'roleFit' ? 'xTPer90' : prev.sortKey
      }));
    }
  };

  const handleGkSort = (key) => {
    setGkSort((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleSort = (key) => {
    setFilters((prev) => ({
      ...prev,
      sortKey: key,
      sortDir: prev.sortKey === key && prev.sortDir === 'desc' ? 'asc' : 'desc'
    }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_SCREENER_FILTERS);
    setActiveRoleId('ALL');
    setRoleScope('eligible');
    setShowAllRoles(false);
    setShowAllRows(false);
    setGkSort({ key: 'xgPrevented', dir: 'desc' });
  };

  const isFiltered =
    activeRoleId !== 'ALL' ||
    filters.position !== 'ALL' ||
    filters.team !== 'ALL' ||
    filters.query.trim() !== '' ||
    Number(filters.minMinutes) > 270 ||
    Number(filters.minXT) > 0 ||
    Number(filters.minNpXG) > 0 ||
    Number(filters.minPressResist) > 0;

  return (
    <section className={`rounded-xs border border-t-2 ${darkMode ? 'border-t-[#F4F2EC]/30' : 'border-t-[#111318]'} overflow-hidden ${theme.surface}`}>
      {/* Header Bar */}
      <div className={`px-5 py-4 border-b flex flex-col md:flex-row md:items-center justify-between gap-3 ${theme.divider}`}>
        <div>
          <h3 className="font-serif text-lg">
            {isGKMode ? 'UEFA Euro 2024 Goalkeeper Screener (Isolated GK Pool)' : 'UEFA Euro 2024 Player Screener'}
          </h3>
          <p className={`text-xs mt-0.5 ${theme.muted}`}>
            {isGKMode
              ? `All ${goalkeepers.length} Euro 2024 Goalkeepers (100% real Hudl StatsBomb Open Data, period <= 4). Ranked strictly against fellow GKs — never mixed with outfield metrics.`
              : `All ${players.length} outfield players with ≥270 minutes (Hudl StatsBomb Open Data). Select GK to inspect Goalkeeper-specific shot-stopping, sweeping & distribution metrics.`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-mono tabular-nums ${theme.muted}`}>
            <strong className={theme.mutedStrong}>{matched.length}</strong> / {isGKMode ? goalkeepers.length : players.length} shown
          </span>
          {isFiltered && (
            <button
              onClick={resetFilters}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Strip */}
      <div className={`px-5 py-4 border-b space-y-4 ${theme.divider} ${theme.surfaceSubtle}`}>
        {/* 1-Click Role Fit Preset Strip (All 6 Positions: 3 GK + 14 Outfield) */}
        <div className={`pb-3 border-b space-y-2.5 ${theme.divider}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`text-[11px] font-mono mr-1 ${theme.muted}`}>
                {isGKMode ? 'GK Role Fit Preset:' : 'Role Fit Preset:'}
              </span>
              <button
                onClick={() => handleSelectRolePreset('ALL')}
                className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors whitespace-nowrap ${
                  activeRoleId === 'ALL' ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                }`}
              >
                {isGKMode ? 'All GK Roles' : 'All Roles'}
              </button>

              {isGKMode ? (
                GK_ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectRolePreset(preset.id)}
                    className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors whitespace-nowrap ${
                      activeRoleId === preset.id ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                    }`}
                  >
                    {preset.label}
                  </button>
                ))
              ) : filters.position !== 'ALL' && !showAllRoles ? (
                <>
                  {ROLE_PRESETS.filter((r) => r.positionGroup === filters.position).map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectRolePreset(preset.id)}
                      className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors whitespace-nowrap ${
                        activeRoleId === preset.id ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    onClick={() => setShowAllRoles(true)}
                    className={`px-2 py-1 rounded-xs border text-[11px] font-mono transition-colors whitespace-nowrap ${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`}
                  >
                    + All 14 Outfield Roles
                  </button>
                </>
              ) : (
                filters.position !== 'ALL' && (
                  <button
                    onClick={() => setShowAllRoles(false)}
                    className={`px-2 py-1 rounded-xs border text-[11px] font-mono transition-colors whitespace-nowrap ${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`}
                  >
                    {filters.position} Roles Only
                  </button>
                )
              )}
            </div>

            {!isGKMode && activePreset && filters.position === 'ALL' && (
              <div className={`inline-flex p-0.5 rounded-xs border ${theme.surface}`}>
                <button
                  onClick={() => setRoleScope('eligible')}
                  className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                    roleScope === 'eligible' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  Eligible ({activePreset.positions.join('/')})
                </button>
                <button
                  onClick={() => setRoleScope('all')}
                  className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                    roleScope === 'all' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  All 166 vs {activePreset.positions.join('/')}
                </button>
              </div>
            )}
          </div>

          {!isGKMode && (filters.position === 'ALL' || showAllRoles) && (
            <div className="space-y-1.5 pt-0.5">
              {outfieldRoleGroups.map((group) => (
                <div key={group.position} className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`w-8 text-center py-0.5 rounded text-[10px] font-mono font-semibold shrink-0 ${
                      darkMode ? 'bg-[#1B212E] text-[#CBD5E1]' : 'bg-[#EAE6DC] text-[#262B36]'
                    }`}
                  >
                    {group.position}
                  </span>
                  {group.presets.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectRolePreset(preset.id)}
                      className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors whitespace-nowrap ${
                        activeRoleId === preset.id ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}

          {activePreset && (
            <div className="space-y-1.5">
              <p className={`text-[11px] ${theme.muted}`}>
                <span className={`font-medium ${theme.mutedStrong}`}>{activePreset.label}:</span> {activePreset.description}{' '}
                {isGKMode ? (
                  <>
                    Raw per-90 metrics benchmarked empirically against Euro 2024 qualified{' '}
                    <strong className={theme.mutedStrong}>GK</strong> cohort (n = {qualifiedGkCount}, ≥270 min).
                  </>
                ) : (
                  <>
                    Raw per-90 metrics benchmarked empirically against Euro 2024{' '}
                    <strong className={theme.mutedStrong}>{activePreset.positions.join('/')}</strong> cohort.
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`text-[10px] font-mono ${theme.muted}`}>Weights:</span>
                {Object.entries(activePreset.weights).map(([k, w]) => {
                  const labelMap = isGKMode ? GK_METRIC_LABELS : METRIC_LABELS;
                  return (
                    <span
                      key={k}
                      className={`px-1.5 py-0.5 rounded border text-[10px] font-mono tabular-nums ${theme.tag}`}
                    >
                      {labelMap[k]?.short || k} {Math.round(w * 100)}%
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 flex flex-wrap gap-1">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                onClick={() => handlePositionClick(pos)}
                className={`px-2.5 py-1.5 rounded-xs border text-xs font-mono font-medium transition-colors ${
                  filters.position === pos ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                }`}
              >
                {pos}
              </button>
            ))}
          </div>

          <div className="lg:col-span-4 relative">
            <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${theme.muted}`} />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="Filter by player, nation, or role..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-xs border text-xs outline-none ${theme.input}`}
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={filters.team}
              onChange={(e) => setFilters((prev) => ({ ...prev, team: e.target.value }))}
              className={`w-full px-3 py-1.5 rounded-xs border text-xs font-medium outline-none ${theme.input}`}
              aria-label="Filter by Nation"
            >
              {teams.map((t) => (
                <option key={t} value={t}>
                  {t === 'ALL' ? 'All Nations (24)' : t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!isGKMode && (
        <div className={`pt-3 border-t grid grid-cols-2 lg:grid-cols-4 gap-4 ${theme.divider}`}>
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className={theme.muted}>Min Minutes</span>
              <span className="font-mono tabular-nums font-medium">{filters.minMinutes}</span>
            </div>
            <input
              type="range"
              min="270"
              max="600"
              step="30"
              value={filters.minMinutes}
              onChange={(e) => setFilters((prev) => ({ ...prev, minMinutes: Number(e.target.value) }))}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className={theme.muted}>Min xT/90</span>
              <span className="font-mono tabular-nums font-medium">{Number(filters.minXT || 0).toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="0.50"
              step="0.05"
              value={filters.minXT}
              onChange={(e) => setFilters((prev) => ({ ...prev, minXT: Number(e.target.value) }))}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className={theme.muted}>Min npXG/90</span>
              <span className="font-mono tabular-nums font-medium">{Number(filters.minNpXG || 0).toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="0.50"
              step="0.05"
              value={filters.minNpXG}
              onChange={(e) => setFilters((prev) => ({ ...prev, minNpXG: Number(e.target.value) }))}
              className="w-full"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className={theme.muted}>Min Press Res %</span>
              <span className="font-mono tabular-nums font-medium">{filters.minPressResist}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="95"
              step="5"
              value={filters.minPressResist}
              onChange={(e) => setFilters((prev) => ({ ...prev, minPressResist: Number(e.target.value) }))}
              className="w-full"
            />
          </div>
        </div>
        )}
      </div>

      {/* Results Table or Clean Empty State */}
      {matched.length === 0 ? (
        <div className="px-6 py-10 text-center space-y-3">
          <SlidersHorizontal className={`w-5 h-5 mx-auto ${theme.muted}`} />
          <div className="text-sm font-medium">No players match the current filter combination.</div>
          <p className={`text-xs ${theme.muted}`}>
            Lower one of the minimum thresholds or reset filters to view all {players.length} players.
          </p>
          <button
            onClick={resetFilters}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs text-xs font-semibold ${theme.goldButton}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs tabular-nums">
              <thead>
                <tr className={`border-b text-[11px] font-medium ${theme.divider} ${theme.muted}`}>
                  <th className="py-2.5 pl-5 pr-3">Player</th>
                  <th className="py-2.5 px-2">Pos</th>
                  {activePreset && (
                    <th className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => (isGKMode ? handleGkSort('roleFit') : handleSort('roleFit'))}
                        className={`inline-flex items-center gap-1 transition-colors ${
                          (isGKMode ? gkSort.key : filters.sortKey) === 'roleFit'
                            ? `${theme.goldText} font-semibold`
                            : 'hover:underline'
                        }`}
                      >
                        <span>Role Fit</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  )}
                  {(isGKMode ? GK_SORT_COLUMNS : SORT_COLUMNS).map((col) => (
                    <th key={col.key} className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => (isGKMode ? handleGkSort(col.key) : handleSort(col.key))}
                        className={`inline-flex items-center gap-1 transition-colors ${
                          (isGKMode ? gkSort.key : filters.sortKey) === col.key
                            ? `${theme.goldText} font-semibold`
                            : 'hover:underline'
                        }`}
                      >
                        <span>{col.label}</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                  ))}
                  <th className="py-2.5 pl-3 pr-5 text-right no-print">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${theme.divider}`}>
                {visibleRows.map((p) => {
                  const isComparing = p.id === activeCompareId;
                  const isPrimary = p.id === activePrimaryId;
                  const confidence = getSampleConfidence(p.minutes);
                  const confClass =
                    confidence.level === 'High'
                      ? theme.goldText
                      : confidence.level === 'Medium'
                        ? theme.muted
                        : darkMode
                          ? 'text-[#D4A259]'
                          : 'text-[#9A6B21]';
                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${
                        isComparing || isPrimary ? theme.surfaceElevated : theme.hover
                      }`}
                    >
                      <td className="py-2.5 pl-5 pr-3">
                        <div className="font-medium flex items-center gap-1.5">
                          <span className="truncate max-w-[185px]">{p.name}</span>
                          {isPrimary && (
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-semibold ${theme.goldBg}`}>
                              A
                            </span>
                          )}
                          {isComparing && (
                            <span className="px-1.5 py-0.5 rounded border border-[#5E90D8]/60 text-[#5E90D8] bg-[#5E90D8]/10 text-[10px] font-mono font-semibold">
                              B
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] ${theme.muted}`}>
                          {p.team} · {p.exactRole}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="flex items-center gap-1">
                          <span className={`font-mono text-[11px] font-medium ${theme.mutedStrong}`}>{p.position}</span>
                          {activePreset && !p._roleEligible && (
                            <span
                              className={`px-1 py-0.5 rounded text-[9px] font-mono ${
                                darkMode ? 'bg-[#2C2418] text-[#D4A259]' : 'bg-[#F5EBD6] text-[#9A6B21]'
                              }`}
                              title={`Evaluated out-of-position against Euro 2024 ${activePreset.positions.join('/')} cohort`}
                            >
                              OOP
                            </span>
                          )}
                        </div>
                      </td>
                      {activePreset && (
                        <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          <div className="inline-flex items-center gap-2 justify-end">
                            <div className={`hidden sm:block w-14 h-1.5 ${darkMode ? 'bg-[#222836]' : 'bg-[#E6E2D8]'}`}>
                              <div
                                className="h-full"
                                style={{
                                  width: `${p._roleFitScore}%`,
                                  backgroundColor: p._roleFitScore >= 80 ? theme.accentHex : darkMode ? '#94A3B8' : '#111318'
                                }}
                              />
                            </div>
                            <span className={`font-semibold ${theme.goldText}`}>
                              {p._roleFitScore}
                              <span className={`text-[10px] font-normal ${theme.muted}`}>/100</span>
                            </span>
                          </div>
                        </td>
                      )}
                      <td className="py-2.5 px-2.5 text-right font-mono whitespace-nowrap" title={confidence.note}>
                        <div className={theme.mutedStrong}>{p.minutes}</div>
                        <div className={`text-[10px] ${confClass}`}>
                          {confidence.shortLabel} · {confidence.nineties.toFixed(1)}×90
                        </div>
                      </td>
                      {isGKMode ? (
                        <>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.saves}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.shotsOnTargetFaced}</td>
                          <td className={`py-2.5 px-2.5 text-right font-mono font-semibold ${theme.goldText}`}>
                            {p.metrics.savePct.toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.goalsConceded}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.xgFaced.toFixed(2)}</td>
                          <td className={`py-2.5 px-2.5 text-right font-mono font-semibold ${p.metrics.xgPrevented >= 0 ? 'text-[#059669]' : 'text-[#D46A6A]'}`}>
                            {p.metrics.xgPrevented >= 0 ? '+' : ''}{p.metrics.xgPrevented.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.claimsPunchesPer90.toFixed(2)}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.sweeperActionsPer90.toFixed(2)}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.passPct.toFixed(1)}%</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.longPassPct.toFixed(1)}%</td>
                        </>
                      ) : (
                        <>
                          <td className={`py-2.5 px-2.5 text-right font-mono font-semibold ${theme.goldText}`}>
                            {p.metrics.xTPer90.toFixed(3)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.npXGPer90.toFixed(2)}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.xAPer90.toFixed(2)}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.progPassesPer90.toFixed(2)}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.progCarriesPer90.toFixed(2)}</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.pressResistPct.toFixed(1)}%</td>
                          <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.defActionsPer90.toFixed(2)}</td>
                        </>
                      )}
                      <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap no-print">
                        <div className="inline-flex items-center gap-1.5">
                          {onInspectFeatured && (
                            <button
                              onClick={() => onInspectFeatured(p.id)}
                              className={`p-1.5 rounded-xs border transition-colors ${
                                isPrimary ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover}`
                              }`}
                              title="Load as Player A (Event Pitch)"
                            >
                              <Crosshair className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onSendToComparison(p.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xs border text-[11px] font-medium transition-colors ${
                              isComparing
                                ? 'border-[#5E90D8]/60 text-[#5E90D8] bg-[#5E90D8]/10'
                                : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                            }`}
                          >
                            <GitCompare className="w-3 h-3" />
                            <span>{isComparing ? 'Active B' : 'Compare'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {matched.length > 20 && (
            <div className={`px-5 py-3 border-t flex justify-center ${theme.divider}`}>
              <button
                onClick={() => setShowAllRows((prev) => !prev)}
                className={`px-3.5 py-1.5 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                {showAllRows
                  ? 'Show Top 20 Only'
                  : `Show All ${matched.length} Matching Players`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
