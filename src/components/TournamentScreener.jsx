import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  GitCompare,
  Crosshair,
  RotateCcw,
  Filter
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import {
  DEFAULT_SCREENER_FILTERS,
  filterAndSortScreener
} from '../services/screenerUtils.js';

const POSITIONS = ['ALL', 'CB', 'FB', 'CM', 'W', 'ST'];

const SORT_COLUMNS = [
  { key: 'minutes', label: 'Min' },
  { key: 'xTPer90', label: 'xT / 90' },
  { key: 'npXGPer90', label: 'npXG / 90' },
  { key: 'xAPer90', label: 'xA / 90' },
  { key: 'progPassesPer90', label: 'Prog Pass' },
  { key: 'progCarriesPer90', label: 'Prog Carry' },
  { key: 'pressResistPct', label: 'Press Res %' },
  { key: 'defActionsPer90', label: 'Def Act' }
];

export function TournamentScreener({
  players = [],
  activeCompareId,
  activePrimaryId,
  onSendToComparison,
  onInspectFeatured
}) {
  const { theme } = usePerformance();
  const [filters, setFilters] = useState(DEFAULT_SCREENER_FILTERS);
  const [showAllRows, setShowAllRows] = useState(false);

  const teams = useMemo(() => {
    const set = new Set(players.map((p) => p.team));
    return ['ALL', ...Array.from(set).sort()];
  }, [players]);

  const matched = useMemo(() => filterAndSortScreener(players, filters), [players, filters]);
  const visibleRows = showAllRows ? matched : matched.slice(0, 20);

  const handleSort = (key) => {
    setFilters((prev) => ({
      ...prev,
      sortKey: key,
      sortDir: prev.sortKey === key && prev.sortDir === 'desc' ? 'asc' : 'desc'
    }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_SCREENER_FILTERS);
    setShowAllRows(false);
  };

  const isFiltered =
    filters.position !== 'ALL' ||
    filters.team !== 'ALL' ||
    filters.query.trim() !== '' ||
    Number(filters.minMinutes) > 270 ||
    Number(filters.minXT) > 0 ||
    Number(filters.minNpXG) > 0 ||
    Number(filters.minPressResist) > 0;

  return (
    <section className={`p-6 sm:p-7 rounded-3xl border space-y-5 ${theme.surface}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-emerald-400">
            <Filter className="w-3.5 h-3.5" />
            <span>Full Tournament Recruitment Screener · {players.length} Qualified Outfield Players (≥270 min)</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl mt-1">
            UEFA Euro 2024 Multi-Metric Player Screener
          </h3>
          <p className={`text-xs mt-1 max-w-2xl ${theme.muted}`}>
            Filter all {players.length} real StatsBomb Open Data outfield players by position, nation, minutes, Expected Threat, npXG, and under-pressure retention — then send any player directly to the Head-to-Head Comparison Radar.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-3 py-1.5 rounded-full border text-xs font-mono ${theme.surfaceSubtle}`}>
            Showing <strong className={theme.goldText}>{matched.length}</strong> / {players.length}
          </span>
          {isFiltered && (
            <button
              onClick={resetFilters}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Position Pills + Search + Nation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-5 flex flex-wrap gap-1.5">
          {POSITIONS.map((pos) => (
            <button
              key={pos}
              onClick={() => setFilters((prev) => ({ ...prev, position: pos }))}
              className={`px-3 py-1.5 rounded-full border text-xs font-mono font-semibold transition-all ${
                filters.position === pos ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
              }`}
            >
              {pos}
            </button>
          ))}
        </div>

        <div className="lg:col-span-4 relative">
          <Search className={`w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 ${theme.muted}`} />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
            placeholder="Search player, team, or role..."
            className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none ${theme.input}`}
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={filters.team}
            onChange={(e) => setFilters((prev) => ({ ...prev, team: e.target.value }))}
            className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold outline-none ${theme.input}`}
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

      {/* Numeric Threshold Controls */}
      <div className={`p-4 rounded-2xl border grid grid-cols-2 lg:grid-cols-4 gap-4 ${theme.surfaceSubtle}`}>
        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className={theme.muted}>Min Minutes</span>
            <span className={`font-mono font-semibold ${theme.goldText}`}>{filters.minMinutes}m</span>
          </div>
          <input
            type="range"
            min="270"
            max="600"
            step="30"
            value={filters.minMinutes}
            onChange={(e) => setFilters((prev) => ({ ...prev, minMinutes: Number(e.target.value) }))}
            className="w-full accent-[#D4AF6A]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className={theme.muted}>Min xT / 90</span>
            <span className={`font-mono font-semibold ${theme.goldText}`}>{Number(filters.minXT || 0).toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="0.50"
            step="0.05"
            value={filters.minXT}
            onChange={(e) => setFilters((prev) => ({ ...prev, minXT: Number(e.target.value) }))}
            className="w-full accent-[#D4AF6A]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className={theme.muted}>Min npXG / 90</span>
            <span className={`font-mono font-semibold ${theme.goldText}`}>{Number(filters.minNpXG || 0).toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="0.50"
            step="0.05"
            value={filters.minNpXG}
            onChange={(e) => setFilters((prev) => ({ ...prev, minNpXG: Number(e.target.value) }))}
            className="w-full accent-[#D4AF6A]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-[11px]">
            <span className={theme.muted}>Min Press Resist %</span>
            <span className={`font-mono font-semibold ${theme.goldText}`}>{filters.minPressResist}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="95"
            step="5"
            value={filters.minPressResist}
            onChange={(e) => setFilters((prev) => ({ ...prev, minPressResist: Number(e.target.value) }))}
            className="w-full accent-[#D4AF6A]"
          />
        </div>
      </div>

      {/* Results Table or Clean Empty State */}
      {matched.length === 0 ? (
        <div className={`p-8 rounded-2xl border text-center space-y-3 ${theme.surfaceElevated}`}>
          <SlidersHorizontal className={`w-6 h-6 mx-auto ${theme.muted}`} />
          <div className="font-serif text-base">No Euro 2024 players match these combined thresholds.</div>
          <p className={`text-xs ${theme.muted}`}>
            Relax one of the numeric filters (xT/90, npXG/90, Press Resistance, or Nation) to inspect candidates.
          </p>
          <button
            onClick={resetFilters}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${theme.goldButton}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Screener Filters</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b text-[10px] uppercase tracking-wider ${theme.divider} ${theme.muted}`}>
                  <th className="py-2.5 pr-3">Player & Nation</th>
                  <th className="py-2.5 px-2">Pos</th>
                  {SORT_COLUMNS.map((col) => (
                    <th key={col.key} className="py-2.5 px-2 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1 hover:underline ${
                          filters.sortKey === col.key ? theme.goldText : ''
                        }`}
                      >
                        <span>{col.label}</span>
                        <ArrowUpDown className="w-2.5 h-2.5" />
                      </button>
                    </th>
                  ))}
                  <th className="py-2.5 pl-3 text-right no-print">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {visibleRows.map((p) => {
                  const isComparing = p.id === activeCompareId;
                  const isPrimary = p.id === activePrimaryId;
                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${
                        isComparing || isPrimary ? theme.surfaceElevated : theme.hover
                      }`}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold flex items-center gap-1.5">
                          <span className="truncate max-w-[180px]">{p.name}</span>
                          {p.featured && (
                            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono border ${theme.goldBg}`}>
                              PITCH
                            </span>
                          )}
                        </div>
                        <div className={`text-[10px] ${theme.muted}`}>
                          {p.team} · {p.exactRole}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${theme.surfaceSubtle}`}>
                          {p.position}
                        </span>
                      </td>
                      <td className={`py-2.5 px-2 text-right font-mono ${theme.mutedStrong}`}>{p.minutes}</td>
                      <td className={`py-2.5 px-2 text-right font-mono font-semibold ${theme.goldText}`}>
                        {p.metrics.xTPer90.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono">{p.metrics.npXGPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{p.metrics.xAPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{p.metrics.progPassesPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{p.metrics.progCarriesPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2 text-right font-mono text-emerald-400">
                        {p.metrics.pressResistPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono">{p.metrics.defActionsPer90.toFixed(2)}</td>
                      <td className="py-2.5 pl-3 text-right whitespace-nowrap no-print">
                        <div className="inline-flex items-center gap-1.5">
                          {p.featured && onInspectFeatured && (
                            <button
                              onClick={() => onInspectFeatured(p.id)}
                              className={`p-1.5 rounded-lg border text-[10px] ${
                                isPrimary ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover}`
                              }`}
                              title="Load player onto 4-layer event pitch"
                            >
                              <Crosshair className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onSendToComparison(p.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-semibold transition-all ${
                              isComparing
                                ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                                : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                            }`}
                          >
                            <GitCompare className="w-3 h-3" />
                            <span>{isComparing ? 'Comparing' : 'Compare'}</span>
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
            <div className="flex justify-center pt-1">
              <button
                onClick={() => setShowAllRows((prev) => !prev)}
                className={`px-4 py-2 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
              >
                {showAllRows
                  ? 'Show Top 20 Only'
                  : `Show All ${matched.length} Matching Euro 2024 Players`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
