import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, X, RotateCcw } from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';

const POSITION_ORDER = ['GK', 'CB', 'FB', 'CM', 'W', 'ST'];

/**
 * Reusable Search + Filter Player Picker (replaces native <select> dropdowns).
 * Supports live text search + quick Position chips + quick Team filter pills.
 */
export function PlayerSearchPicker({
  players = [],
  value,
  onChange,
  label,
  accentHex,
  placeholder = 'Search player, team, or role...',
  compact = false,
  align = 'left',
  dropdownClassName = '',
  ariaLabel
}) {
  const { theme, darkMode } = usePerformance();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState('ALL');
  const [teamFilter, setTeamFilter] = useState('ALL');
  const rootRef = useRef(null);
  const inputRef = useRef(null);

  const selected = useMemo(
    () => players.find((p) => p.id === value) || players[0] || null,
    [players, value]
  );

  const positions = useMemo(() => {
    const set = new Set(players.map((p) => p.position).filter(Boolean));
    const ordered = POSITION_ORDER.filter((p) => set.has(p));
    for (const p of set) {
      if (!ordered.includes(p)) ordered.push(p);
    }
    return ['ALL', ...ordered];
  }, [players]);

  const teams = useMemo(() => {
    const set = new Set(players.map((p) => p.team).filter(Boolean));
    return ['ALL', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [players]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players.filter((p) => {
      if (posFilter !== 'ALL' && p.position !== posFilter) return false;
      if (teamFilter !== 'ALL' && p.team !== teamFilter) return false;
      if (q) {
        const hay = `${p.name || ''} ${p.shortName || ''} ${p.team || ''} ${p.exactRole || ''} ${p.position || ''} ${p.id || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [players, query, posFilter, teamFilter]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      clearTimeout(focusTimer);
    };
  }, [open]);

  const hasActiveFilters = query.trim() !== '' || posFilter !== 'ALL' || teamFilter !== 'ALL';

  const resetFilters = () => {
    setQuery('');
    setPosFilter('ALL');
    setTeamFilter('ALL');
  };

  const handleSelect = (id) => {
    onChange?.(id);
    setOpen(false);
  };

  const formatMeta = (p) => {
    if (!p) return '';
    if (p.metaText) return p.metaText;
    if (typeof p.minutes === 'number') return `${p.minutes}m`;
    if (typeof p.matches === 'number') return `${p.matches} matches`;
    return '';
  };

  return (
    <div ref={rootRef} className="relative space-y-1.5 min-w-0">
      {label && (
        <div className="flex items-center gap-2 text-xs font-medium">
          {accentHex && (
            <span className="w-2.5 h-2.5 rounded-xs inline-block shrink-0" style={{ backgroundColor: accentHex }} />
          )}
          <span className="truncate">{label}</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel || label || 'Select player'}
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 text-left rounded-xs border transition-colors outline-none ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs'
        } ${theme.input} ${theme.hover}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {selected?.position && (
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold shrink-0 ${
                darkMode ? 'bg-[#1F2634] text-[#F4F2EC]' : 'bg-[#EAE6DC] text-[#111318]'
              }`}
            >
              {selected.position}
            </span>
          )}
          <span className="font-medium truncate">
            {selected ? selected.name : 'Select player...'}
          </span>
          {selected?.team && (
            <span className={`hidden sm:inline truncate text-[11px] ${theme.muted}`}>
              · {selected.team}
              {formatMeta(selected) ? ` (${formatMeta(selected)})` : ''}
            </span>
          )}
          {selected?.badge && (
            <span
              className={`px-1.5 py-0.5 rounded border text-[9px] font-mono shrink-0 ${
                selected.badgeTone === 'demo'
                  ? darkMode
                    ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                    : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                  : theme.tag
              }`}
            >
              {selected.badge}
            </span>
          )}
        </div>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''} ${theme.muted}`} />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 w-full rounded-xs border shadow-sm overflow-hidden ${
            dropdownClassName || 'min-w-[300px] sm:min-w-[360px] max-w-[440px]'
          } ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${theme.surface}`}
        >
          {/* Search Input */}
          <div className={`p-2.5 border-b space-y-2 ${theme.divider} ${theme.surfaceSubtle}`}>
            <div className="relative">
              <Search className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 ${theme.muted}`} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                aria-label="Search players"
                className={`w-full pl-8 pr-7 py-1.5 rounded-md border text-xs outline-none ${theme.input}`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded ${theme.muted} hover:opacity-80`}
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Position Filter Chips */}
            <div className="flex flex-wrap items-center gap-1">
              {positions.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosFilter(pos)}
                  className={`px-2 py-0.5 rounded border text-[10px] font-mono font-semibold transition-colors ${
                    posFilter === pos
                      ? theme.goldButton
                      : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                  }`}
                >
                  {pos}
                </button>
              ))}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className={`ml-auto inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono ${theme.muted} hover:underline`}
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Quick Team Filter Chips */}
            {teams.length > 2 && (
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {teams.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTeamFilter(t)}
                    className={`px-2 py-0.5 rounded-full border text-[10px] whitespace-nowrap transition-colors shrink-0 ${
                      teamFilter === t
                        ? theme.goldButton
                        : `${theme.surface} ${theme.hover} ${theme.muted}`
                    }`}
                  >
                    {t === 'ALL' ? `All Teams (${teams.length - 1})` : t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Match Summary Bar */}
          <div className={`px-3 py-1.5 border-b flex items-center justify-between text-[10px] font-mono ${theme.divider} ${theme.muted}`}>
            <span>
              {filtered.length} / {players.length} players
            </span>
            <span>Click to select</span>
          </div>

          {/* Scrollable Player List */}
          <div className="max-h-[260px] overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
            {filtered.length === 0 ? (
              <div className={`p-5 text-center text-xs ${theme.muted}`}>
                No players match &ldquo;{query || teamFilter}&rdquo;.
              </div>
            ) : (
              filtered.map((p) => {
                const isSelected = p.id === selected?.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelect(p.id)}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                      isSelected ? theme.surfaceElevated : theme.hover
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1 py-0.5 rounded text-[9px] font-mono font-semibold shrink-0 ${
                            isSelected
                              ? theme.goldBg
                              : darkMode
                                ? 'bg-[#1F2634] text-[#D8DDE6]'
                                : 'bg-[#EAE6DC] text-[#262B36]'
                          }`}
                        >
                          {p.position}
                        </span>
                        <span className="text-xs font-medium truncate">{p.name}</span>
                        {p.badge && (
                          <span
                            className={`px-1 py-0.5 rounded border text-[9px] font-mono shrink-0 ${
                              p.badgeTone === 'demo'
                                ? darkMode
                                  ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                                  : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                                : theme.tag
                            }`}
                          >
                            {p.badge}
                          </span>
                        )}
                      </div>
                      <div className={`text-[10px] truncate mt-0.5 ${theme.muted}`}>
                        {p.team}
                        {p.exactRole ? ` · ${p.exactRole}` : ''}
                        {formatMeta(p) ? ` · ${formatMeta(p)}` : ''}
                      </div>
                    </div>
                    {isSelected && <Check className={`w-3.5 h-3.5 shrink-0 ${theme.goldText}`} />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
