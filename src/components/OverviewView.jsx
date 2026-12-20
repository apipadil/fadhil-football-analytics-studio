import React, { useRef, useState, useMemo, useEffect } from 'react';
import {
  ArrowUpRight,
  Upload,
  Printer,
  MessageSquare,
  RotateCcw
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { DATA_PROVENANCE_NOTICE, GITHUB_REPO_URL } from '../data/footballData.js';
import statsbombData from '../data/statsbombEuro2024.json';
import { formatNum } from '../services/footballAnalytics.js';
import { FORMATION_KEYS, FORMATIONS, buildDefaultFormationLineup } from '../services/playerLabSynthesis.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';

function FormationPitchSelector({
  formation,
  lineup,
  playersById,
  activeSlotId,
  onSelectSlot,
  darkMode,
  accentHex
}) {
  const pitchFill = darkMode ? '#101514' : '#EEF3EE';
  const pitchStripe = darkMode ? '#121A17' : '#E6EEE6';
  const lineStroke = darkMode ? 'rgba(244,242,236,0.2)' : 'rgba(17,19,24,0.22)';

  return (
    <svg viewBox="0 0 460 296" className={`w-full h-auto rounded-xs border ${darkMode ? 'border-[#262C3C]' : 'border-[#D5D0C4]'}`}>
      <rect x="0" y="0" width="460" height="296" fill={pitchFill} />
      {[0, 2, 4, 6, 8].map((idx) => (
        <rect
          key={`stripe-${idx}`}
          x={16 + idx * 42.8}
          y="16"
          width="42.8"
          height="264"
          fill={pitchStripe}
          fillOpacity="0.65"
        />
      ))}
      <rect x="16" y="16" width="428" height="264" fill="none" stroke={lineStroke} strokeWidth="1.3" />
      <line x1="230" y1="16" x2="230" y2="280" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="230" cy="148" r="34" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="230" cy="148" r="2" fill={lineStroke} />
      <rect x="16" y="72" width="64" height="152" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="380" y="72" width="64" height="152" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <line x1="16" y1="76" x2="444" y2="76" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.4" />
      <line x1="16" y1="220" x2="444" y2="220" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.4" />

      {formation.slots.map((slot) => {
        const cx = 16 + (slot.x / 100) * 428;
        const cy = 16 + (slot.y / 68) * 264;
        const assignedId = lineup[slot.slotId];
        const player = playersById.get(assignedId);
        const active = slot.slotId === activeSlotId;
        const shortName = (player?.shortName || player?.name?.split(' ').slice(-1)[0] || assignedId || slot.label).slice(0, 11);

        return (
          <g
            key={slot.slotId}
            onClick={() => onSelectSlot(slot.slotId, assignedId)}
            className="cursor-pointer"
          >
            <circle
              cx={cx}
              cy={cy}
              r="14.5"
              fill={active ? accentHex : darkMode ? '#14181F' : '#FFFFFF'}
              stroke={active ? (darkMode ? '#F4F2EC' : '#111318') : darkMode ? '#3A4252' : '#949087'}
              strokeWidth={active ? '2.1' : '1.4'}
            />
            <text
              x={cx}
              y={cy + 3.2}
              textAnchor="middle"
              fill={active ? '#FFFFFF' : darkMode ? '#ECEAE4' : '#111318'}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {slot.label}
            </text>
            <text
              x={cx}
              y={cy + 24}
              textAnchor="middle"
              fill={active ? accentHex : darkMode ? '#CBD5E1' : '#1E293B'}
              stroke={pitchFill}
              strokeWidth="3"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontSize="8.2"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {shortName}
            </text>
          </g>
        );
      })}

      <text
        x="440"
        y="291"
        textAnchor="end"
        fill={darkMode ? '#7B8496' : '#646C7A'}
        fontSize="8.2"
        fontFamily="JetBrains Mono"
      >
        CLICK ANY SLOT TO INSPECT OR SWAP · {formation.label} ATTACK →
      </text>
    </svg>
  );
}

export function OverviewView() {
  const {
    theme,
    darkMode,
    allStudioPlayers,
    selectedAthleteId,
    setSelectedAthleteId,
    activePlayer,
    activePositionSpec,
    benchmarkCard,
    workloadData,
    benchmarkTier,
    setBenchmarkTier,
    formationKey,
    setFormationKey,
    activeFormation,
    activeLineup,
    assignPlayerToSlot,
    resetFormationLineup,
    importCSVText,
    navigateTo,
    openCopilotWithQuestion
  } = usePerformance();

  const fileInputRef = useRef(null);
  const [selectedSlotId, setSelectedSlotId] = useState(() => activeFormation.slots[9]?.slotId || activeFormation.slots[0].slotId);

  // Keep selectedSlotId valid whenever user switches formation
  useEffect(() => {
    const valid = activeFormation.slots.some((s) => s.slotId === selectedSlotId);
    if (!valid) {
      const matchedSlot =
        activeFormation.slots.find((s) => activeLineup[s.slotId] === selectedAthleteId) ||
        activeFormation.slots[activeFormation.slots.length - 1] ||
        activeFormation.slots[0];
      if (matchedSlot) {
        setSelectedSlotId(matchedSlot.slotId);
        const slotPlayerId = activeLineup[matchedSlot.slotId];
        if (slotPlayerId) setSelectedAthleteId(slotPlayerId);
      }
    }
  }, [activeFormation, selectedSlotId, activeLineup, selectedAthleteId, setSelectedAthleteId]);

  const playersById = useMemo(
    () => new Map(allStudioPlayers.map((p) => [p.id, p])),
    [allStudioPlayers]
  );

  const activeSlot = useMemo(
    () => activeFormation.slots.find((s) => s.slotId === selectedSlotId) || activeFormation.slots[0],
    [activeFormation, selectedSlotId]
  );

  const handleSelectSlot = (slotId, playerId) => {
    setSelectedSlotId(slotId);
    if (playerId) setSelectedAthleteId(playerId);
  };

  const handleFormationChange = (nextKey) => {
    setFormationKey(nextKey);
    const nextForm = FORMATIONS[nextKey];
    if (nextForm?.slots?.length) {
      const targetSlot = nextForm.slots[nextForm.slots.length - 1];
      setSelectedSlotId(targetSlot.slotId);
      const nextDefaults = buildDefaultFormationLineup(nextForm.id, allStudioPlayers);
      const nextPlayerId = nextDefaults[targetSlot.slotId];
      if (nextPlayerId) setSelectedAthleteId(nextPlayerId);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importCSVText(String(reader.result || ''), file.name);
      navigateTo('testing');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const sprint10 = benchmarkCard.items.find((i) => i.key === '10 m Sprint|s');
  const cmj = benchmarkCard.items.find((i) => i.key === 'Countermovement Jump|cm');
  const peakWl = workloadData.last7Peak || workloadData.latest;
  const peakAcwr = peakWl?.acwr ?? 1.0;
  const peakAcwrStatus = peakWl?.status || { shortLabel: 'Optimal', tone: 'good' };
  const devGaps = benchmarkCard.items.filter((i) => i.tone === 'caution');
  const acwrColor =
    peakAcwrStatus.tone === 'risk'
      ? 'text-[#D46A6A]'
      : peakAcwrStatus.tone === 'caution'
        ? 'text-[#D49B42]'
        : theme.goldText;

  return (
    <div className="space-y-6">
      <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />

      {/* Page Header */}
      <div className={`pb-5 border-b-2 flex flex-col md:flex-row md:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2 py-0.5 rounded border text-[11px] font-mono ${theme.goldBg}`}>
              Full Pool: {allStudioPlayers.length} Players (166 Euro 2024 + S&amp;C Templates)
            </span>
            {activePlayer.isSimulatedBenchmark && (
              <span
                className={`px-2 py-0.5 rounded border text-[11px] font-mono ${
                  darkMode
                    ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                    : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                }`}
              >
                Lab Metrics: Benchmark / Demo
              </span>
            )}
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">Squad Overview &amp; Tactical Formations</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Switch dynamically across 5 tactical formations, assign any of the {allStudioPlayers.length} players to any slot, and inspect position-calibrated FIFA GPS &amp; S&amp;C benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className={`inline-flex p-0.5 rounded-lg border ${theme.surfaceSubtle}`}>
            <button
              onClick={() => setBenchmarkTier('pro')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium ${
                benchmarkTier === 'pro' ? theme.goldButton : theme.muted
              }`}
            >
              Pro Norms
            </button>
            <button
              onClick={() => setBenchmarkTier('academy')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium ${
                benchmarkTier === 'academy' ? theme.goldButton : theme.muted
              }`}
            >
              U19/U21
            </button>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${theme.surface} ${theme.hover}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload CSV</span>
          </button>
          <button
            onClick={() => window.print()}
            className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${theme.surface} ${theme.hover}`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <button
            onClick={() =>
              openCopilotWithQuestion(
                `Give an executive football scouting & physical benchmark brief for ${activePlayer.name} (${activePlayer.exactRole}).`
              )
            }
            className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${theme.surface} ${theme.hover}`}
          >
            <MessageSquare className={`w-3.5 h-3.5 ${theme.goldText}`} />
            <span>Analyst Notes</span>
          </button>
        </div>
      </div>

      {/* Main Formation Switcher + Interactive 10-Slot Pitch + Slot Player Picker */}
      <section className={`rounded-xs border border-t-2 border-t-[#E11D48] overflow-visible ${theme.surface}`}>
        <div className={`grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x ${theme.divider}`}>
          <div className="xl:col-span-6 p-5 space-y-3.5">
            {/* Formation Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Formation Switcher">
                {FORMATION_KEYS.map((fKey) => (
                  <button
                    key={fKey}
                    type="button"
                    onClick={() => handleFormationChange(fKey)}
                    className={`px-2.5 py-1 rounded-xs border text-xs font-mono font-semibold transition-colors ${
                      activeFormation.id === fKey
                        ? theme.goldButton
                        : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                    }`}
                  >
                    {fKey}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => resetFormationLineup(activeFormation.id)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-xs border text-[11px] font-mono ${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`}
                title="Restore default XI for this formation"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset XI</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">
                {activeFormation.label} Tactical Map · <span className={theme.muted}>{activeFormation.style}</span>
              </span>
              <span className={`font-mono ${theme.muted}`}>
                Active Slot: <strong className={theme.goldText}>{activeSlot.label}</strong> ({activeSlot.posGroup})
              </span>
            </div>

            <FormationPitchSelector
              formation={activeFormation}
              lineup={activeLineup}
              playersById={playersById}
              activeSlotId={activeSlot.slotId}
              onSelectSlot={handleSelectSlot}
              darkMode={darkMode}
              accentHex={theme.accentHex}
            />

            {/* Slot Assignment Picker (Search + Filter across ALL 172 players) */}
            <div className={`pt-2 border-t ${theme.divider}`}>
              <PlayerSearchPicker
                players={allStudioPlayers}
                value={activeLineup[activeSlot.slotId] || selectedAthleteId}
                onChange={(nextPlayerId) => assignPlayerToSlot(activeFormation.id, activeSlot.slotId, nextPlayerId)}
                label={`Assign Player to Slot ${activeSlot.label} (${activeSlot.posGroup})`}
                accentHex={theme.accentHex}
                placeholder="Search any of 166 Euro 2024 or template players..."
                ariaLabel={`Assign player to ${activeSlot.label}`}
              />
            </div>
          </div>

          <div className="xl:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-mono text-xs font-semibold ${theme.goldText}`}>
                  {activePlayer.name} · {activePlayer.exactRole} ({activePlayer.position})
                </span>
                <span
                  className={`px-2 py-0.5 rounded border text-[11px] font-mono font-medium ${
                    activePlayer.isSimulatedBenchmark
                      ? darkMode
                        ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                        : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                      : theme.tag
                  }`}
                >
                  {activePlayer.dataOrigin}
                </span>
              </div>

              <div>
                <h3 className="font-serif text-2xl tabular-nums">
                  Physical Benchmark Fit: <span className={theme.goldText}>{benchmarkCard.roleFitScore}/100</span>
                </h3>
                <p className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
                  {activePlayer.team} · {activePlayer.tier}
                  {typeof activePlayer.minutes === 'number' ? ` · ${activePlayer.minutes} min (${activePlayer.matches} matches)` : ''}
                </p>
              </div>

              <p className={`font-editorial text-[15px] leading-relaxed ${theme.mutedStrong}`}>
                {activePlayer.summary}
              </p>
              <p className={`text-xs ${theme.muted}`}>{activePlayer.scoutVerdict}</p>

              {(devGaps.length > 0 || benchmarkCard.nordbordAsym.pct >= 10) && (
                <div className={`px-3 py-2 rounded-lg border text-xs leading-snug ${
                  darkMode
                    ? 'bg-[#251E12] border-[#594420] text-[#E6C07B]'
                    : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                }`}>
                  <strong className="font-mono text-[11px] uppercase mr-1.5">Coach Flags:</strong>
                  {[
                    ...devGaps.map((g) => `${g.test} (${formatNum(g.latestValue)} ${g.unit} vs ${g.range?.[0]}–${g.range?.[1]})`),
                    ...(benchmarkCard.nordbordAsym.pct >= 10 ? [`NordBord Asym ${benchmarkCard.nordbordAsym.pct}%`] : [])
                  ].join(' · ')}
                </div>
              )}
            </div>

            {/* Flat Divided FIFA GPS Row */}
            <div className={`pt-4 border-t grid grid-cols-3 gap-4 tabular-nums ${theme.divider}`}>
              <div>
                <div className={`text-[11px] ${theme.muted}`}>Match Distance</div>
                <div className="font-mono text-base font-semibold mt-0.5">{activePlayer.matchGPS.totalDistanceKm} km</div>
                <div className={`text-[11px] font-mono ${theme.muted}`}>
                  FIFA {activePositionSpec.matchGPS.totalDistanceKm[0]}–{activePositionSpec.matchGPS.totalDistanceKm[1]}
                </div>
              </div>
              <div>
                <div className={`text-[11px] ${theme.muted}`}>HSR (&gt;20 km/h)</div>
                <div className={`font-mono text-base font-semibold mt-0.5 ${theme.goldText}`}>{activePlayer.matchGPS.hsrM} m</div>
                <div className={`text-[11px] font-mono ${theme.muted}`}>
                  Norm {activePositionSpec.matchGPS.hsrM[0]}–{activePositionSpec.matchGPS.hsrM[1]}
                </div>
              </div>
              <div>
                <div className={`text-[11px] ${theme.muted}`}>Sprint (&gt;25 km/h)</div>
                <div className="font-mono text-base font-semibold mt-0.5">{activePlayer.matchGPS.sprintM} m</div>
                <div className={`text-[11px] font-mono ${theme.muted}`}>
                  Norm {activePositionSpec.matchGPS.sprintM[0]}–{activePositionSpec.matchGPS.sprintM[1]}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => navigateTo('scouting')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
              >
                <span>Open Euro 2024 Scouting</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => navigateTo('physical')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <span>SkillCorner Physical &amp; Off-Ball</span>
              </button>
              <button
                onClick={() => navigateTo('testing')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <span>Audit {activePlayer.position} Benchmarks</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Key Operational Metrics */}
      <section className={`rounded-xs border grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x ${theme.surface} ${theme.divider}`}>
        <button
          onClick={() => navigateTo('testing')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>10m Sprint · COD Deficit</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums mt-2">
            {formatNum(sprint10?.latestValue)} s
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            COD {benchmarkCard.codDeficit ?? '—'} s · CMJ {formatNum(cmj?.latestValue)} cm
          </div>
        </button>

        <button
          onClick={() => navigateTo('scouting')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>Euro 2024 Scouting Pool</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className={`font-mono text-2xl font-semibold tabular-nums mt-2 ${theme.goldText}`}>
            {statsbombData.metadata.qualifiedOutfieldPlayers} players
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            {statsbombData.metadata.matchesProcessed} matches · {statsbombData.metadata.totalEventsProcessed.toLocaleString()} events
          </div>
        </button>

        <button
          onClick={() => navigateTo('load', 'workload')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>Peak 7d EWMA ACWR</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className={`font-mono text-2xl font-semibold tabular-nums mt-2 ${acwrColor}`}>
            {peakAcwr.toFixed(2)}
            <span className={`ml-2 text-xs font-sans font-medium ${acwrColor}`}>
              {peakAcwrStatus.shortLabel}
            </span>
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            Peak {peakWl?.mdTag || 'MD'} · End {workloadData.latest?.mdTag}: {workloadData.latest?.acwr.toFixed(2)}
          </div>
        </button>

        <button
          onClick={() => navigateTo('load', 'nordbord')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>NordBord Asymmetry</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums mt-2">
            {benchmarkCard.nordbordAsym.pct}%
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            L {activePlayer.nordbord.leftN} N · R {activePlayer.nordbord.rightN} N
          </div>
        </button>
      </section>

      {/* Provenance & Repo Bar */}
      <section className={`p-5 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${theme.surface}`}>
        <div className="space-y-1 max-w-3xl">
          <div className="text-xs font-semibold">Data Provenance &amp; Methodology Notice</div>
          <p className={`text-xs leading-relaxed ${theme.muted}`}>{DATA_PROVENANCE_NOTICE}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <button
            onClick={() => navigateTo('dossier')}
            className={`px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>Reference Library</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>GitHub Repo</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
