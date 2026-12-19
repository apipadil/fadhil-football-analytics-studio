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

const POSITIONS = ['ALL', 'CB', 'FB', 'CM', 'W', 'ST'];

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
    <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
      {/* Header Bar */}
      <div className={`px-5 py-4 border-b flex flex-col md:flex-row md:items-center justify-between gap-3 ${theme.divider}`}>
        <div>
          <h3 className="font-serif text-lg">UEFA Euro 2024 Player Screener</h3>
          <p className={`text-xs mt-0.5 ${theme.muted}`}>
            All {players.length} outfield players with ≥270 minutes (Hudl StatsBomb Open Data). Sort any column or send a player to Head-to-Head comparison.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-mono tabular-nums ${theme.muted}`}>
            <strong className={theme.mutedStrong}>{matched.length}</strong> / {players.length} shown
          </span>
          {isFiltered && (
            <button
              onClick={resetFilters}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Controls Strip (Flat Hairline, No Nested Cards) */}
      <div className={`px-5 py-4 border-b space-y-4 ${theme.divider} ${theme.surfaceSubtle}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 flex flex-wrap gap-1">
            {POSITIONS.map((pos) => (
              <button
                key={pos}
                onClick={() => setFilters((prev) => ({ ...prev, position: pos }))}
                className={`px-2.5 py-1.5 rounded-md border text-xs font-mono font-medium transition-colors ${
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
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs outline-none ${theme.input}`}
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={filters.team}
              onChange={(e) => setFilters((prev) => ({ ...prev, team: e.target.value }))}
              className={`w-full px-3 py-1.5 rounded-lg border text-xs font-medium outline-none ${theme.input}`}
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
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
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
                  {SORT_COLUMNS.map((col) => (
                    <th key={col.key} className="py-2.5 px-2.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleSort(col.key)}
                        className={`inline-flex items-center gap-1 transition-colors ${
                          filters.sortKey === col.key ? `${theme.goldText} font-semibold` : 'hover:underline'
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
                  return (
                    <tr
                      key={p.id}
                      className={`transition-colors ${
                        isComparing || isPrimary ? theme.surfaceElevated : theme.hover
                      }`}
                    >
                      <td className="py-2.5 pl-5 pr-3">
                        <div className="font-medium flex items-center gap-1.5">
                          <span className="truncate max-w-[190px]">{p.name}</span>
                          {p.featured && (
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${theme.tag}`}>
                              Pitch
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] ${theme.muted}`}>
                          {p.team} · {p.exactRole}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <span className={`font-mono text-[11px] font-medium ${theme.mutedStrong}`}>{p.position}</span>
                      </td>
                      <td className={`py-2.5 px-2.5 text-right font-mono ${theme.mutedStrong}`}>{p.minutes}</td>
                      <td className={`py-2.5 px-2.5 text-right font-mono font-semibold ${theme.goldText}`}>
                        {p.metrics.xTPer90.toFixed(3)}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.npXGPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.xAPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.progPassesPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.progCarriesPer90.toFixed(2)}</td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.pressResistPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-2.5 text-right font-mono">{p.metrics.defActionsPer90.toFixed(2)}</td>
                      <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap no-print">
                        <div className="inline-flex items-center gap-1.5">
                          {p.featured && onInspectFeatured && (
                            <button
                              onClick={() => onInspectFeatured(p.id)}
                              className={`p-1.5 rounded-md border transition-colors ${
                                isPrimary ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover}`
                              }`}
                              title="Inspect player event pitch"
                            >
                              <Crosshair className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => onSendToComparison(p.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                              isComparing
                                ? 'border-[#5E90D8]/60 text-[#5E90D8] bg-[#5E90D8]/10'
                                : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                            }`}
                          >
                            <GitCompare className="w-3 h-3" />
                            <span>{isComparing ? 'Active' : 'Compare'}</span>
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
                className={`px-3.5 py-1.5 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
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
