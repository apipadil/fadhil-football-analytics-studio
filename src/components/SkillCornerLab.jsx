import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeftRight,
  ArrowUpDown,
  Crosshair,
  ExternalLink,
  GitCompare,
  Loader2,
  AlertTriangle,
  Search,
  RotateCcw
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { PlayerSearchPicker } from './PlayerSearchPicker';
import { NationalKitAvatar } from './PlayerVisuals';
import { fetchSkillCornerData, getCachedSkillCornerData } from '../services/skillcornerClient.js';

function getNestedValue(player, section, key) {
  const val = player?.[section]?.[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function computeRankInGroup(player, group, section, key) {
  const val = getNestedValue(player, section, key);
  if (val === null || !group.length) return null;
  let higher = 0;
  let total = 0;
  for (const peer of group) {
    const pVal = getNestedValue(peer, section, key);
    if (pVal === null) continue;
    total += 1;
    if (pVal > val) higher += 1;
  }
  return total > 0 ? { rank: higher + 1, total } : null;
}

const PHYSICAL_BAR_METRICS = [
  { key: 'psv99', label: 'Peak Sprint Velocity (PSV99)', unit: 'km/h', digits: 2, min: 24, max: 35 },
  { key: 'totalDistM', label: 'Total Distance / Match', unit: 'm', digits: 0, min: 7000, max: 13000 },
  { key: 'metersPerMin', label: 'Match Pace (m/min)', unit: 'm/min', digits: 1, min: 80, max: 130 },
  { key: 'hsrDistM', label: 'High-Speed Running (>20 km/h)', unit: 'm', digits: 0, min: 0, max: 1250 },
  { key: 'sprintDistM', label: 'Sprint Distance (>25 km/h)', unit: 'm', digits: 0, min: 0, max: 450 },
  { key: 'highAccel', label: 'High Accelerations / Match', unit: '', digits: 1, min: 0, max: 22 },
  { key: 'highDecel', label: 'High Decelerations / Match', unit: '', digits: 1, min: 0, max: 36 }
];

const OBR_BREAKDOWN = [
  { key: 'behindP30Tip', label: 'Runs in Behind' },
  { key: 'crossReceiverP30Tip', label: 'Cross Receiver Runs' },
  { key: 'halfSpaceP30Tip', label: 'Pulling Half-Space' },
  { key: 'wideP30Tip', label: 'Pulling Wide' },
  { key: 'overlapP30Tip', label: 'Overlaps' },
  { key: 'underlapP30Tip', label: 'Underlaps' },
  { key: 'supportP30Tip', label: 'Support Runs' },
  { key: 'comingShortP30Tip', label: 'Coming Short' }
];

const LEADERBOARD_COLS = [
  { key: 'matches', label: 'Matches', section: 'root' },
  { key: 'psv99', label: 'PSV99', section: 'physical' },
  { key: 'totalDistM', label: 'Dist (m)', section: 'physical' },
  { key: 'metersPerMin', label: 'm/min', section: 'physical' },
  { key: 'hsrDistM', label: 'HSR (m)', section: 'physical' },
  { key: 'sprintDistM', label: 'Sprint (m)', section: 'physical' },
  { key: 'runsP30Tip', label: 'OBR/30m', section: 'offBall' },
  { key: 'dangerousP30Tip', label: 'Dang/30m', section: 'offBall' }
];

export function SkillCornerLab() {
  const { theme, darkMode, showToast } = usePerformance();
  const [dataset, setDataset] = useState(() => getCachedSkillCornerData());
  const [loading, setLoading] = useState(() => !getCachedSkillCornerData());
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  const [primaryId, setPrimaryId] = useState(null);
  const [compareId, setCompareId] = useState(null);
  const [minMatches, setMinMatches] = useState(5);
  const [posFilter, setPosFilter] = useState('ALL');
  const [teamFilter, setTeamFilter] = useState('ALL');
  const [tableQuery, setTableQuery] = useState('');
  const [sortCol, setSortCol] = useState({ key: 'psv99', section: 'physical', dir: 'desc' });
  const [showAllRows, setShowAllRows] = useState(false);
  const [activeKpiKey, setActiveKpiKey] = useState('psv99');
  const [activeZone, setActiveZone] = useState('sprint'); // 'low' | 'hsr' | 'sprint'

  useEffect(() => {
    const cached = getCachedSkillCornerData();
    if (cached) {
      setDataset(cached);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchSkillCornerData(controller.signal)
      .then((payload) => {
        if (cancelled) return;
        setDataset(payload);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        setError('Unable to load SkillCorner Open Data (A-League 2024/25) aggregates.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [retryTick]);

  const players = useMemo(() => dataset?.players || [], [dataset]);

  const pickerPlayers = useMemo(
    () =>
      players.map((p) => ({
        ...p,
        metaText: `${p.matches}m · ${p.physical.psv99} km/h`
      })),
    [players]
  );

  // Pick strong defaults (two players with >=10 matches and OBR data)
  const defaultIds = useMemo(() => {
    const withObr = players.filter((p) => p.matches >= 10 && p.offBall);
    const wide = withObr.find((p) => p.position === 'W') || withObr[0] || players[0];
    const second =
      withObr.find((p) => p.position === wide?.position && p.id !== wide?.id) ||
      withObr[1] ||
      players[1] ||
      wide;
    return { a: wide?.id || null, b: second?.id || null };
  }, [players]);

  const activePrimaryId = primaryId || defaultIds.a;
  const activeCompareId = compareId || defaultIds.b;

  const primary = useMemo(
    () => players.find((p) => p.id === activePrimaryId) || players[0] || null,
    [players, activePrimaryId]
  );
  const compare = useMemo(
    () => players.find((p) => p.id === activeCompareId) || players[1] || players[0] || null,
    [players, activeCompareId]
  );

  const primaryPosCohort = useMemo(() => {
    if (!primary) return [];
    return players.filter((p) => p.position === primary.position);
  }, [players, primary]);

  const teams = useMemo(() => {
    const set = new Set(players.map((p) => p.team));
    return ['ALL', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [players]);

  const filteredTable = useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    const list = players.filter((p) => {
      if (p.matches < minMatches) return false;
      if (posFilter !== 'ALL' && p.position !== posFilter) return false;
      if (teamFilter !== 'ALL' && p.team !== teamFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.team} ${p.exactRole} ${p.position}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const dir = sortCol.dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const va =
        sortCol.section === 'root'
          ? a[sortCol.key] ?? -Infinity
          : getNestedValue(a, sortCol.section, sortCol.key) ?? -Infinity;
      const vb =
        sortCol.section === 'root'
          ? b[sortCol.key] ?? -Infinity
          : getNestedValue(b, sortCol.section, sortCol.key) ?? -Infinity;
      if (va !== vb) return (va - vb) * dir;
      return b.matches - a.matches;
    });
  }, [players, minMatches, posFilter, teamFilter, tableQuery, sortCol]);

  const visibleRows = showAllRows ? filteredTable : filteredTable.slice(0, 20);

  const handleSort = (col) => {
    setSortCol((prev) => ({
      key: col.key,
      section: col.section,
      dir: prev.key === col.key && prev.dir === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleSwap = () => {
    if (!primary || !compare || primary.id === compare.id) return;
    setPrimaryId(compare.id);
    setCompareId(primary.id);
    showToast(`Swapped SkillCorner comparison: ${compare.name} vs ${primary.name}.`, 'info');
  };

  if (loading) {
    return (
      <div className={`p-10 rounded-xs border flex flex-col items-center justify-center gap-3 ${theme.surface}`}>
        <Loader2 className="w-6 h-6 animate-spin text-[#E11D48]" />
        <div className={`text-xs font-mono ${theme.muted}`}>
          Loading SkillCorner Open Data (A-League 2024/25 Physical &amp; Off-Ball Runs)…
        </div>
      </div>
    );
  }

  if (error || !dataset || !primary || !compare) {
    return (
      <div className={`p-8 rounded-xs border flex flex-col items-center justify-center gap-3 text-center ${theme.surface}`}>
        <AlertTriangle className="w-6 h-6 text-[#E11D48]" />
        <p className={`text-sm font-medium ${theme.mutedStrong}`}>{error || 'Dataset unavailable.'}</p>
        <button
          type="button"
          onClick={() => setRetryTick((t) => t + 1)}
          className={`px-3.5 py-2 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
        >
          Retry Load
        </button>
      </div>
    );
  }

  const meta = dataset.metadata;
  const posAvg = dataset.positionAverages?.[primary.position] || {};

  const kpiCards = [
    {
      id: 'psv99',
      section: 'physical',
      unit: 'km/h',
      digits: 2,
      label: 'Top Sprint Speed (PSV99)',
      val: `${primary.physical.psv99.toFixed(2)} km/h`,
      rawA: primary.physical.psv99,
      rawB: compare.physical.psv99,
      sub: `Top-5 match peak: ${primary.physical.psv99Top5 ?? '—'} km/h`,
      rank: computeRankInGroup(primary, primaryPosCohort, 'physical', 'psv99'),
      accent: true,
      coachNote:
        'Measures ceiling transition & recovery velocity. Players ≥32 km/h stretch high defensive lines and recover transition space faster; monitor weekly >90% max-velocity exposures to protect hamstrings.'
    },
    {
      id: 'hsrDistM',
      section: 'physical',
      unit: 'm',
      digits: 0,
      label: 'Fast Running (>20 km/h)',
      val: `${Math.round(primary.physical.hsrDistM)} m`,
      rawA: primary.physical.hsrDistM,
      rawB: compare.physical.hsrDistM,
      sub: `In poss. ${Math.round(primary.physical.hsrTipM ?? 0)}m · Out of poss. ${Math.round(primary.physical.hsrOtipM ?? 0)}m`,
      rank: computeRankInGroup(primary, primaryPosCohort, 'physical', 'hsrDistM'),
      coachNote:
        'High-Speed Running (>20 km/h) captures repeated intense efforts both attacking and tracking back. Sudden spikes in HSR during 2-match weeks are a primary soft-tissue fatigue driver.'
    },
    {
      id: 'sprintDistM',
      section: 'physical',
      unit: 'm',
      digits: 0,
      label: 'All-Out Sprinting (>25 km/h)',
      val: `${Math.round(primary.physical.sprintDistM)} m`,
      rawA: primary.physical.sprintDistM,
      rawB: compare.physical.sprintDistM,
      sub: `${primary.physical.sprintCount ?? '—'} sprints per match`,
      rank: computeRankInGroup(primary, primaryPosCohort, 'physical', 'sprintDistM'),
      coachNote:
        'All-out sprint volume (>25 km/h) reflects explosive channel runs and recovery chases. Pair high sprint exposure with eccentric hamstring conditioning (NordBord) and adequate MD-2 taper.'
    },
    {
      id: 'totalDistM',
      section: 'physical',
      unit: 'm',
      digits: 0,
      label: 'Total Ground Covered',
      val: `${(primary.physical.totalDistM / 1000).toFixed(2)} km`,
      rawA: primary.physical.totalDistM,
      rawB: compare.physical.totalDistM,
      sub: `${primary.physical.metersPerMin} m/min · ${primary.avgMinutes}m avg`,
      rank: computeRankInGroup(primary, primaryPosCohort, 'physical', 'totalDistM'),
      coachNote:
        'Reflects aerobic match engine and sustained positional work-rate (m/min). Always interpret alongside team possession—lower-possession sides typically accumulate higher total distance.'
    },
    {
      id: 'runsP30Tip',
      section: 'offBall',
      unit: '/30m',
      digits: 1,
      label: 'Off-Ball Runs / 30m',
      val: primary.offBall ? `${primary.offBall.runsP30Tip.toFixed(1)}` : 'N/A',
      rawA: primary.offBall?.runsP30Tip ?? null,
      rawB: compare.offBall?.runsP30Tip ?? null,
      sub: primary.offBall
        ? `${primary.offBall.dangerousP30Tip} threatening · per 30m in poss.`
        : 'Not in off-ball run dataset',
      rank: primary.offBall ? computeRankInGroup(primary, primaryPosCohort, 'offBall', 'runsP30Tip') : null,
      coachNote:
        'Counts purposeful off-ball movements per 30 minutes of team possession (runs in behind, overlaps, half-space pulls)—revealing tactical intent that on-ball event data completely misses.'
    }
  ];

  const activeKpi = kpiCards.find((c) => c.id === activeKpiKey) || kpiCards[0];
  const cohortValues = primaryPosCohort
    .map((p) => getNestedValue(p, activeKpi.section, activeKpi.id))
    .filter((v) => typeof v === 'number');
  const cohortMin = cohortValues.length ? Math.min(...cohortValues) : 0;
  const cohortMax = cohortValues.length ? Math.max(...cohortValues) : 1;
  const cohortAvg = cohortValues.length
    ? cohortValues.reduce((s, v) => s + v, 0) / cohortValues.length
    : 0;
  const toTrackPct = (val) => {
    if (typeof val !== 'number' || cohortMax <= cohortMin) return 50;
    return Math.max(2, Math.min(98, ((val - cohortMin) / (cohortMax - cohortMin)) * 100));
  };

  // Plain-English Physical & Off-Ball comparison summary for coaches & general readers
  const physicalPlainRead = (() => {
    const speedDiff = primary.physical.psv99 - compare.physical.psv99;
    const hsrDiff = Math.round(primary.physical.hsrDistM - compare.physical.hsrDistM);
    const speedPart =
      Math.abs(speedDiff) < 0.35
        ? `${primary.name} and ${compare.name} hit nearly the same top sprint speed (${primary.physical.psv99.toFixed(1)} vs ${compare.physical.psv99.toFixed(1)} km/h)`
        : speedDiff > 0
          ? `${primary.name} hits a higher top sprint speed than ${compare.name} (${primary.physical.psv99.toFixed(1)} vs ${compare.physical.psv99.toFixed(1)} km/h)`
          : `${compare.name} reaches a higher top speed (${compare.physical.psv99.toFixed(1)} vs ${primary.physical.psv99.toFixed(1)} km/h)`;
    const hsrPart =
      Math.abs(hsrDiff) < 40
        ? `with similar fast-running volume (${Math.round(primary.physical.hsrDistM)}m vs ${Math.round(compare.physical.hsrDistM)}m per match).`
        : hsrDiff > 0
          ? `and covers ${hsrDiff}m more fast running (>20 km/h) per match (${Math.round(primary.physical.hsrDistM)}m vs ${Math.round(compare.physical.hsrDistM)}m).`
          : `while ${compare.name} covers ${Math.abs(hsrDiff)}m more fast running (>20 km/h) per match (${Math.round(compare.physical.hsrDistM)}m vs ${Math.round(primary.physical.hsrDistM)}m).`;
    const obrPart =
      primary.offBall && compare.offBall
        ? ` Without the ball, ${primary.name} makes ${primary.offBall.runsP30Tip.toFixed(1)} runs per 30 minutes of team possession (${primary.offBall.dangerousP30Tip} threatening) versus ${compare.offBall.runsP30Tip.toFixed(1)} for ${compare.name}.`
        : '';
    return `${speedPart}, ${hsrPart}${obrPart}`;
  })();

  const maxObrBar = Math.max(
    6,
    ...OBR_BREAKDOWN.flatMap((m) => [
      primary.offBall?.[m.key] ?? 0,
      compare.offBall?.[m.key] ?? 0
    ])
  );

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className={`pb-5 border-b-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
              <span className="w-2 h-2 bg-[#E11D48] inline-block" />
              {meta.source} · {meta.competition} {meta.season}
            </span>
            <span className={`text-xs font-mono tabular-nums ${theme.muted}`}>
              {meta.playerProfiles} player-role profiles · {meta.teamsCount} clubs · Broadcast Tracking
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl mt-1.5">Physical &amp; Off-Ball Tracking</h2>
          <p className={`text-sm mt-1.5 max-w-2xl ${theme.muted}`}>
            Broadcast camera tracking of top sprint speed, fast running, and movement without the ball — showing the physical work event data cannot see.
          </p>
        </div>

        <a
          href={meta.repositoryUrl}
          target="_blank"
          rel="noreferrer"
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium shrink-0 ${theme.surface} ${theme.hover}`}
        >
          <span>SkillCorner Open Data</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Player A vs Player B Search + Filter Selector */}
      <div className={`p-4 rounded-xs border grid grid-cols-1 md:grid-cols-12 gap-4 items-end ${theme.surface}`}>
        <div className="md:col-span-5">
          <PlayerSearchPicker
            players={pickerPlayers}
            value={primary.id}
            onChange={setPrimaryId}
            label={`Primary Player (${players.length} A-League 24/25 Profiles)`}
            accentHex={theme.accentHex}
            placeholder="Search A-League player, club, or position..."
            ariaLabel="Primary SkillCorner Player"
          />
        </div>

        <div className="md:col-span-2 flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            disabled={primary.id === compare.id}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium transition-colors ${
              primary.id !== compare.id
                ? `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                : `${theme.surfaceSubtle} opacity-45 cursor-not-allowed ${theme.muted}`
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>Swap</span>
          </button>
        </div>

        <div className="md:col-span-5">
          <PlayerSearchPicker
            players={pickerPlayers}
            value={compare.id}
            onChange={setCompareId}
            label={`Comparison Player (${players.length} A-League 24/25 Profiles)`}
            accentHex={theme.compareHex}
            placeholder="Search comparison player..."
            align="right"
            ariaLabel="Comparison SkillCorner Player"
          />
        </div>
      </div>

      {/* Interactive 5-Column Physical & Off-Ball KPI Strip (Click any metric to inspect cohort range) */}
      <section className={`border border-t-2 border-t-[#E11D48] overflow-hidden ${theme.surface}`}>
        <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x tabular-nums ${theme.divider}`}>
          {kpiCards.map((c) => {
            const isSelected = c.id === activeKpi.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveKpiKey(c.id)}
                className={`p-4 space-y-1 text-left transition-colors ${
                  isSelected
                    ? `${theme.surfaceElevated} ring-1 ring-inset ring-[#E11D48]/60`
                    : theme.hover
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className={`text-[11px] font-medium ${isSelected ? 'text-[#E11D48]' : theme.muted}`}>
                    {c.label}
                  </span>
                  {isSelected && (
                    <span className="text-[9px] font-mono uppercase tracking-wider px-1 py-0.5 bg-[#E11D48] text-white">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className={`font-mono text-xl font-semibold ${isSelected || c.accent ? theme.goldText : ''}`}>{c.val}</div>
                <div className={`text-[11px] font-mono ${theme.mutedStrong}`}>
                  {c.rank ? `Rank #${c.rank.rank} of ${c.rank.total} ${primary.position}` : '—'}
                </div>
                <div className={`text-[10px] font-mono ${theme.muted}`}>{c.sub}</div>
              </button>
            );
          })}
        </div>

        {/* Interactive Cohort Range & Coach Interpretation Bar */}
        <div className={`px-5 py-4 border-t space-y-3 ${theme.divider} ${theme.surfaceSubtle}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold">
              {activeKpi.label} — Position Benchmark ({primary.position} Cohort · n = {cohortValues.length})
            </div>
            {typeof activeKpi.rawA === 'number' && typeof activeKpi.rawB === 'number' && (
              <div className="font-mono text-xs tabular-nums flex items-center gap-2">
                <span style={{ color: theme.accentHex }} className="font-semibold">
                  {primary.name}: {activeKpi.rawA.toFixed(activeKpi.digits)} {activeKpi.unit}
                </span>
                <span className={theme.muted}>vs</span>
                <span style={{ color: theme.compareHex }} className="font-semibold">
                  {compare.name}: {activeKpi.rawB.toFixed(activeKpi.digits)} {activeKpi.unit}
                </span>
                <span className={`px-1.5 py-0.5 border text-[10px] ${theme.tag}`}>
                  Δ {activeKpi.rawA - activeKpi.rawB >= 0 ? '+' : ''}
                  {(activeKpi.rawA - activeKpi.rawB).toFixed(activeKpi.digits)} {activeKpi.unit}
                </span>
              </div>
            )}
          </div>

          {/* Interactive Position Distribution Track */}
          {cohortValues.length >= 2 && typeof activeKpi.rawA === 'number' && (
            <div className="space-y-1.5 pt-1">
              <div className="relative h-6 flex items-center">
                <div className={`w-full h-2 ${darkMode ? 'bg-white/10' : 'bg-black/10'}`} />
                {/* Position Average Marker */}
                <div
                  className="absolute top-0.5 bottom-0.5 w-0.5 bg-[#94A3B8]"
                  style={{ left: `${toTrackPct(cohortAvg)}%` }}
                  title={`${primary.position} Avg: ${cohortAvg.toFixed(activeKpi.digits)} ${activeKpi.unit}`}
                />
                {/* Compare B Pin */}
                {typeof activeKpi.rawB === 'number' && (
                  <div
                    className="absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm"
                    style={{ left: `${toTrackPct(activeKpi.rawB)}%`, backgroundColor: theme.compareHex }}
                    title={`${compare.name}: ${activeKpi.rawB.toFixed(activeKpi.digits)} ${activeKpi.unit}`}
                  />
                )}
                {/* Primary A Pin */}
                <div
                  className="absolute -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm"
                  style={{ left: `${toTrackPct(activeKpi.rawA)}%`, backgroundColor: theme.accentHex }}
                  title={`${primary.name}: ${activeKpi.rawA.toFixed(activeKpi.digits)} ${activeKpi.unit}`}
                />
              </div>
              <div className={`flex items-center justify-between text-[10px] font-mono tabular-nums ${theme.muted}`}>
                <span>Min: {cohortMin.toFixed(activeKpi.digits)} {activeKpi.unit}</span>
                <span>{primary.position} Avg: {cohortAvg.toFixed(activeKpi.digits)} {activeKpi.unit}</span>
                <span>Max: {cohortMax.toFixed(activeKpi.digits)} {activeKpi.unit}</span>
              </div>
            </div>
          )}

          <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>
            <strong className="text-[#E11D48] font-mono uppercase text-[10px] mr-1.5">Coach Read:</strong>
            {activeKpi.coachNote}
          </p>
        </div>
      </section>

      {/* Interactive Speedometer Arc Gauges & Running Intensity Zone Telemetry */}
      <section className={`border p-5 space-y-4 ${theme.surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="opta-kicker text-[#E11D48]">
              Locomotor Telemetry · Peak Speed &amp; Intensity Zones
            </div>
            <h3 className="font-serif text-xl mt-0.5">Peak Sprint Velocity (PSV99) &amp; Running Split</h3>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'low', label: '<20 km/h Aerobic' },
              { id: 'hsr', label: '20–25 km/h HSR' },
              { id: 'sprint', label: '>25 km/h Sprint' }
            ].map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setActiveZone(z.id)}
                className={`px-2 py-1 rounded-xs border text-[10px] font-mono transition-colors ${
                  activeZone === z.id ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Dual Speedometer Arc Gauges */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
            {[
              { p: primary, color: theme.accentHex, tag: 'Primary A' },
              { p: compare, color: theme.compareHex, tag: 'Compare B' }
            ].map(({ p, color, tag }) => {
              const speed = Number(p.physical.psv99 || 0);
              const pct = Math.max(0, Math.min(1, (speed - 22) / (35 - 22)));
              const arcLen = Math.PI * 46;
              const dashOff = arcLen * (1 - pct);
              return (
                <div key={`${tag}-${p.id}`} className={`p-3.5 border flex flex-col items-center text-center ${theme.surfaceSubtle}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <NationalKitAvatar player={p} size="sm" />
                    <span className="text-[10px] font-mono uppercase tracking-wider font-semibold" style={{ color }}>
                      {tag} · {p.position}
                    </span>
                  </div>
                  <svg viewBox="0 0 120 74" className="w-full max-w-[140px] h-auto">
                    <path
                      d="M 14 62 A 46 46 0 0 1 106 62"
                      fill="none"
                      stroke={darkMode ? 'rgba(244,242,236,0.12)' : 'rgba(17,19,24,0.12)'}
                      strokeWidth="9"
                      strokeLinecap="butt"
                    />
                    <path
                      d="M 14 62 A 46 46 0 0 1 106 62"
                      fill="none"
                      stroke={color}
                      strokeWidth="9"
                      strokeLinecap="butt"
                      strokeDasharray={arcLen}
                      strokeDashoffset={dashOff}
                      style={{ transition: 'stroke-dashoffset 450ms ease' }}
                    />
                    <text
                      x="60"
                      y="52"
                      textAnchor="middle"
                      fill={darkMode ? '#F4F2EC' : '#111318'}
                      fontSize="16"
                      fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                      fontWeight="700"
                    >
                      {speed.toFixed(1)}
                    </text>
                    <text
                      x="60"
                      y="65"
                      textAnchor="middle"
                      fill={darkMode ? '#9BA4B5' : '#5C6472'}
                      fontSize="8.5"
                      fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                    >
                      km/h PSV99
                    </text>
                  </svg>
                  <div className="text-xs font-semibold truncate w-full mt-0.5">{p.name}</div>
                  <div className={`text-[10px] font-mono truncate w-full ${theme.muted}`}>{p.team}</div>
                </div>
              );
            })}
          </div>

          {/* Running Intensity Zone Split Bars */}
          <div className="lg:col-span-6 space-y-3">
            {[
              { p: primary, color: theme.accentHex, label: 'Primary A' },
              { p: compare, color: theme.compareHex, label: 'Compare B' }
            ].map(({ p, color, label }) => {
              const total = Math.max(1, Number(p.physical.totalDistM || 1));
              const sprint = Math.max(0, Number(p.physical.sprintDistM || 0));
              const hsr = Math.max(0, Number(p.physical.hsrDistM || 0));
              const hsrOnly = Math.max(0, hsr - sprint);
              const lowMod = Math.max(0, total - hsr);
              const sprintPct = (sprint / total) * 100;
              const hsrPct = (hsrOnly / total) * 100;
              const lowPct = Math.max(0, 100 - sprintPct - hsrPct);
              return (
                <div key={`zone-${label}-${p.id}`} className={`p-3 border space-y-2 ${theme.surfaceSubtle}`}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold truncate">{p.name}</span>
                    <span className="font-mono text-[11px] tabular-nums" style={{ color }}>
                      {(total / 1000).toFixed(2)} km · {p.physical.metersPerMin} m/min
                    </span>
                  </div>
                  <div className="h-3.5 w-full flex overflow-hidden border border-black/10 dark:border-white/10">
                    <div
                      onClick={() => setActiveZone('low')}
                      style={{ width: `${lowPct}%`, opacity: activeZone === 'low' ? 1 : 0.45 }}
                      className={`cursor-pointer transition-opacity ${darkMode ? 'bg-[#3B4861]' : 'bg-[#B8B4A8]'}`}
                      title={`Low–Moderate (<20 km/h): ${Math.round(lowMod)}m (${lowPct.toFixed(1)}%)`}
                    />
                    <div
                      onClick={() => setActiveZone('hsr')}
                      style={{ width: `${hsrPct}%`, backgroundColor: '#D4A259', opacity: activeZone === 'hsr' ? 1 : 0.45 }}
                      className="cursor-pointer transition-opacity"
                      title={`High-Speed Running (20–25 km/h): ${Math.round(hsrOnly)}m (${hsrPct.toFixed(1)}%)`}
                    />
                    <div
                      onClick={() => setActiveZone('sprint')}
                      style={{ width: `${sprintPct}%`, backgroundColor: '#E11D48', opacity: activeZone === 'sprint' ? 1 : 0.45 }}
                      className="cursor-pointer transition-opacity"
                      title={`All-Out Sprint (>25 km/h): ${Math.round(sprint)}m (${sprintPct.toFixed(1)}%)`}
                    />
                  </div>
                  <div className={`flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono tabular-nums ${theme.muted}`}>
                    <span className={activeZone === 'low' ? 'font-bold text-current underline' : ''}>
                      &lt;20 km/h: {Math.round(lowMod)}m ({lowPct.toFixed(1)}%)
                    </span>
                    <span className={`text-[#D4A259] ${activeZone === 'hsr' ? 'font-bold underline' : 'font-semibold'}`}>
                      20–25 km/h: {Math.round(hsrOnly)}m ({hsrPct.toFixed(1)}%)
                    </span>
                    <span className={`text-[#E11D48] ${activeZone === 'sprint' ? 'font-bold underline' : 'font-semibold'}`}>
                      &gt;25 km/h: {Math.round(sprint)}m ({sprintPct.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Plain-English Physical & Off-Ball Read */}
      <section className={`px-5 py-4 border border-l-2 border-l-[#E11D48] ${theme.surface}`}>
        <div className="opta-kicker text-[#E11D48] mb-1">In Plain English</div>
        <p className={`font-editorial text-[15px] leading-relaxed ${theme.mutedStrong}`}>
          {physicalPlainRead}
        </p>
      </section>

      {/* Main Comparison Workspace: Physical Bars + Off-Ball Runs */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Physical Output Comparison */}
        <section className={`xl:col-span-6 rounded-xs border p-5 space-y-4 ${theme.surface}`}>
          <div className={`pb-3 border-b flex items-start justify-between gap-2 ${theme.divider}`}>
            <div>
              <h3 className="font-serif text-xl">Physical Tracking Comparison</h3>
              <p className={`text-xs font-mono mt-0.5 ${theme.muted}`}>
                Per-full-match optical tracking · {primary.position} Avg benchmarked (n = {primaryPosCohort.length})
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono shrink-0">
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: theme.accentHex }}>
                <span className="w-2 h-2 inline-block" style={{ backgroundColor: theme.accentHex }} />
                {primary.shortName}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: theme.compareHex }}>
                <span className="w-2 h-2 inline-block" style={{ backgroundColor: theme.compareHex }} />
                {compare.shortName}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {PHYSICAL_BAR_METRICS.map((m) => {
              const va = primary.physical[m.key];
              const vb = compare.physical[m.key];
              const avg = posAvg[m.key];
              const toPct = (v) =>
                typeof v === 'number'
                  ? Math.max(4, Math.min(100, ((v - m.min) / (m.max - m.min)) * 100))
                  : 0;
              const avgPct = toPct(avg);
              const fmt = (v) => (typeof v === 'number' ? v.toFixed(m.digits) : '—');
              return (
                <div key={m.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] tabular-nums">
                    <span className={`font-medium ${theme.mutedStrong}`}>{m.label}</span>
                    <span className="font-mono">
                      <strong style={{ color: theme.accentHex }}>{fmt(va)}</strong>
                      <span className={`mx-1 ${theme.muted}`}>vs</span>
                      <strong style={{ color: theme.compareHex }}>{fmt(vb)}</strong>
                      {m.unit ? <span className={`ml-1 ${theme.muted}`}>{m.unit}</span> : null}
                    </span>
                  </div>
                  <div className="relative space-y-1 py-0.5">
                    {avgPct > 0 && (
                      <div
                        className="absolute top-0 bottom-0 border-l border-dashed z-10 pointer-events-none"
                        style={{
                          left: `${avgPct}%`,
                          borderColor: darkMode ? 'rgba(244,242,236,0.4)' : 'rgba(17,19,24,0.4)'
                        }}
                        title={`${primary.position} Avg: ${fmt(avg)} ${m.unit}`}
                      />
                    )}
                    <div className={`h-2 w-full ${darkMode ? 'bg-[#1F2634]' : 'bg-[#EAE6DC]'}`}>
                      <div className="h-full" style={{ width: `${toPct(va)}%`, backgroundColor: theme.accentHex }} />
                    </div>
                    <div className={`h-1.5 w-full ${darkMode ? 'bg-[#1F2634]' : 'bg-[#EAE6DC]'}`}>
                      <div className="h-full" style={{ width: `${toPct(vb)}%`, backgroundColor: theme.compareHex }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TIP vs OTIP HSR Split */}
          <div className={`pt-3 border-t grid grid-cols-2 gap-4 text-xs tabular-nums ${theme.divider}`}>
            <div className={`p-3 rounded-xs border ${theme.surfaceSubtle}`}>
              <div className={`text-[11px] font-mono ${theme.muted}`}>In-Possession (TIP) HSR</div>
              <div className="font-mono text-sm font-semibold mt-1">
                <span style={{ color: theme.accentHex }}>{Math.round(primary.physical.hsrTipM ?? 0)} m</span>
                <span className={`mx-1.5 ${theme.muted}`}>vs</span>
                <span style={{ color: theme.compareHex }}>{Math.round(compare.physical.hsrTipM ?? 0)} m</span>
              </div>
              <div className={`text-[10px] mt-0.5 ${theme.muted}`}>Attacking &amp; off-ball vertical threat</div>
            </div>
            <div className={`p-3 rounded-xs border ${theme.surfaceSubtle}`}>
              <div className={`text-[11px] font-mono ${theme.muted}`}>Out-of-Possession (OTIP) HSR</div>
              <div className="font-mono text-sm font-semibold mt-1">
                <span style={{ color: theme.accentHex }}>{Math.round(primary.physical.hsrOtipM ?? 0)} m</span>
                <span className={`mx-1.5 ${theme.muted}`}>vs</span>
                <span style={{ color: theme.compareHex }}>{Math.round(compare.physical.hsrOtipM ?? 0)} m</span>
              </div>
              <div className={`text-[10px] mt-0.5 ${theme.muted}`}>Pressing &amp; recovery sprint demand</div>
            </div>
          </div>
        </section>

        {/* Off-Ball Runs Tactical Breakdown */}
        <section className={`xl:col-span-6 rounded-xs border p-5 space-y-4 ${theme.surface}`}>
          <div className={`pb-3 border-b ${theme.divider}`}>
            <h3 className="font-serif text-xl">Off-Ball Runs Profile (Per 30 min TIP)</h3>
            <p className={`text-xs font-mono mt-0.5 ${theme.muted}`}>
              Tactical run classification when team is in possession · Dashed/bar scale normalized to match pair
            </p>
          </div>

          {!primary.offBall && !compare.offBall ? (
            <div className={`p-8 text-center text-xs ${theme.muted}`}>
              Neither selected player has sufficient TIP minutes in the Off-Ball Runs aggregate file.
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {OBR_BREAKDOWN.map((m) => {
                  const va = primary.offBall?.[m.key] ?? 0;
                  const vb = compare.offBall?.[m.key] ?? 0;
                  return (
                    <div key={m.key} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] tabular-nums">
                        <span className={`font-medium ${theme.mutedStrong}`}>{m.label}</span>
                        <span className="font-mono">
                          <strong style={{ color: theme.accentHex }}>{va.toFixed(2)}</strong>
                          <span className={`mx-1 ${theme.muted}`}>vs</span>
                          <strong style={{ color: theme.compareHex }}>{vb.toFixed(2)}</strong>
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className={`h-2 w-full ${darkMode ? 'bg-[#1F2634]' : 'bg-[#EAE6DC]'}`}>
                          <div className="h-full" style={{ width: `${Math.min(100, (va / maxObrBar) * 100)}%`, backgroundColor: theme.accentHex }} />
                        </div>
                        <div className={`h-1.5 w-full ${darkMode ? 'bg-[#1F2634]' : 'bg-[#EAE6DC]'}`}>
                          <div className="h-full" style={{ width: `${Math.min(100, (vb / maxObrBar) * 100)}%`, backgroundColor: theme.compareHex }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`pt-3 border-t grid grid-cols-3 gap-3 text-xs tabular-nums ${theme.divider}`}>
                <div className={`p-2.5 rounded-xs border ${theme.surfaceSubtle}`}>
                  <div className={`text-[10px] font-mono ${theme.muted}`}>Dangerous / 30m</div>
                  <div className="font-mono text-sm font-semibold mt-0.5">
                    <span style={{ color: theme.accentHex }}>{primary.offBall?.dangerousP30Tip ?? '—'}</span>
                    <span className={`mx-1 ${theme.muted}`}>/</span>
                    <span style={{ color: theme.compareHex }}>{compare.offBall?.dangerousP30Tip ?? '—'}</span>
                  </div>
                </div>
                <div className={`p-2.5 rounded-xs border ${theme.surfaceSubtle}`}>
                  <div className={`text-[10px] font-mono ${theme.muted}`}>Above HSR / 30m</div>
                  <div className="font-mono text-sm font-semibold mt-0.5">
                    <span style={{ color: theme.accentHex }}>{primary.offBall?.aboveHsrP30Tip ?? '—'}</span>
                    <span className={`mx-1 ${theme.muted}`}>/</span>
                    <span style={{ color: theme.compareHex }}>{compare.offBall?.aboveHsrP30Tip ?? '—'}</span>
                  </div>
                </div>
                <div className={`p-2.5 rounded-xs border ${theme.surfaceSubtle}`}>
                  <div className={`text-[10px] font-mono ${theme.muted}`}>Shot &lt;10s / 30m</div>
                  <div className="font-mono text-sm font-semibold mt-0.5">
                    <span style={{ color: theme.accentHex }}>{primary.offBall?.shot10sP30Tip ?? '—'}</span>
                    <span className={`mx-1 ${theme.muted}`}>/</span>
                    <span style={{ color: theme.compareHex }}>{compare.offBall?.shot10sP30Tip ?? '—'}</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Full A-League 2024/25 Leaderboard */}
      <section className={`border border-t-2 ${darkMode ? 'border-t-[#F4F2EC]/30' : 'border-t-[#111318]'} overflow-hidden ${theme.surface}`}>
        <div className={`px-5 py-4 border-b flex flex-col md:flex-row md:items-center justify-between gap-3 ${theme.divider}`}>
          <div>
            <h3 className="font-serif text-lg">A-League 2024/25 Physical &amp; Off-Ball Screener</h3>
            <p className={`text-xs mt-0.5 ${theme.muted}`}>
              Sort by PSV99, HSR, Sprint Distance, or Off-Ball Runs. Click any player to load into Player A or B.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
            <span className={theme.muted}>
              <strong className={theme.mutedStrong}>{filteredTable.length}</strong> / {players.length} shown
            </span>
            {(posFilter !== 'ALL' || teamFilter !== 'ALL' || tableQuery || minMatches !== 5) && (
              <button
                type="button"
                onClick={() => {
                  setPosFilter('ALL');
                  setTeamFilter('ALL');
                  setTableQuery('');
                  setMinMatches(5);
                }}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar (Zero <select> — Live Search + Chips) */}
        <div className={`px-5 py-3.5 border-b space-y-3 ${theme.divider} ${theme.surfaceSubtle}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-4 flex flex-wrap gap-1">
              {['ALL', 'CB', 'FB', 'CM', 'W', 'ST'].map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosFilter(pos)}
                  className={`px-2.5 py-1 rounded-md border text-xs font-mono font-medium transition-colors ${
                    posFilter === pos ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.mutedStrong}`
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
            <div className="lg:col-span-5 relative">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${theme.muted}`} />
              <input
                type="text"
                value={tableQuery}
                onChange={(e) => setTableQuery(e.target.value)}
                placeholder="Search A-League player, club, or role..."
                className={`w-full pl-8 pr-3 py-1.5 rounded-xs border text-xs outline-none ${theme.input}`}
              />
            </div>
            <div className="lg:col-span-3 flex items-center gap-2 text-xs">
              <span className={`shrink-0 ${theme.muted}`}>Min Matches:</span>
              <input
                type="range"
                min="1"
                max="20"
                step="1"
                value={minMatches}
                onChange={(e) => setMinMatches(Number(e.target.value))}
                className="w-full"
              />
              <span className="font-mono font-semibold tabular-nums w-6 text-right">{minMatches}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {teams.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTeamFilter(t)}
                className={`px-2.5 py-1 rounded-full border text-[11px] whitespace-nowrap shrink-0 transition-colors ${
                  teamFilter === t ? theme.goldButton : `${theme.surface} ${theme.hover} ${theme.muted}`
                }`}
              >
                {t === 'ALL' ? `All Clubs (${teams.length - 1})` : t.replace(' Football Club', '').replace(' FC', '')}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr className={`border-b text-[11px] font-medium ${theme.divider} ${theme.muted}`}>
                <th className="py-2.5 pl-5 pr-3">Player</th>
                <th className="py-2.5 px-2">Pos</th>
                {LEADERBOARD_COLS.map((col) => (
                  <th key={col.key} className="py-2.5 px-2.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort(col)}
                      className={`inline-flex items-center gap-1 ${
                        sortCol.key === col.key ? `${theme.goldText} font-semibold` : 'hover:underline'
                      }`}
                    >
                      <span>{col.label}</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                ))}
                <th className="py-2.5 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme.divider}`}>
              {visibleRows.map((p) => {
                const isA = p.id === primary.id;
                const isB = p.id === compare.id;
                return (
                  <tr key={p.id} className={isA || isB ? theme.surfaceElevated : theme.hover}>
                    <td className="py-2.5 pl-5 pr-3">
                      <div className="font-medium flex items-center gap-1.5">
                        <span className="truncate max-w-[180px]">{p.name}</span>
                        {isA && <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-semibold ${theme.goldBg}`}>A</span>}
                        {isB && <span className="px-1.5 py-0.5 rounded border border-[#5E90D8]/60 text-[#5E90D8] bg-[#5E90D8]/10 text-[10px] font-mono font-semibold">B</span>}
                      </div>
                      <div className={`text-[11px] ${theme.muted}`}>{p.team} · {p.exactRole}</div>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-[11px] font-medium">{p.position}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{p.matches}</td>
                    <td className={`py-2.5 px-2.5 text-right font-mono font-semibold ${theme.goldText}`}>
                      {p.physical.psv99.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{Math.round(p.physical.totalDistM)}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{p.physical.metersPerMin}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{Math.round(p.physical.hsrDistM)}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{Math.round(p.physical.sprintDistM)}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{p.offBall ? p.offBall.runsP30Tip.toFixed(1) : '—'}</td>
                    <td className="py-2.5 px-2.5 text-right font-mono">{p.offBall ? p.offBall.dangerousP30Tip.toFixed(1) : '—'}</td>
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPrimaryId(p.id)}
                          title="Load as Player A"
                          className={`p-1.5 rounded-md border ${isA ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover}`}`}
                        >
                          <Crosshair className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompareId(p.id)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-medium ${
                            isB
                              ? 'border-[#5E90D8]/60 text-[#5E90D8] bg-[#5E90D8]/10'
                              : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                          }`}
                        >
                          <GitCompare className="w-3 h-3" />
                          <span>{isB ? 'Active B' : 'Compare'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredTable.length > 20 && (
          <div className={`px-5 py-3 border-t flex justify-center ${theme.divider}`}>
            <button
              type="button"
              onClick={() => setShowAllRows((prev) => !prev)}
              className={`px-3.5 py-1.5 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              {showAllRows ? 'Show Top 20 Only' : `Show All ${filteredTable.length} Matching Profiles`}
            </button>
          </div>
        )}
      </section>

      {/* SkillCorner Open Data Credit & Methodology Footer */}
      <section className={`p-5 rounded-xs border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${theme.surface}`}>
        <div className="space-y-1 max-w-3xl">
          <div className="text-xs font-semibold">Attribution &amp; Data Provenance — SkillCorner Open Data</div>
          <p className={`text-xs leading-relaxed ${theme.muted}`}>
            {meta.licenseNote} {meta.physicalUnitNote} {meta.offBallUnitNote} Kept strictly separate from UEFA Euro 2024 (Hudl StatsBomb Open Data) event metrics.
          </p>
        </div>
        <a
          href={meta.repositoryUrl}
          target="_blank"
          rel="noreferrer"
          className={`px-3.5 py-2 rounded-xs border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 ${theme.surfaceSubtle} ${theme.hover}`}
        >
          <span>SkillCorner GitHub</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </section>
    </div>
  );
}
