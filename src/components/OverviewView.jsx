import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowUpRight,
  Printer,
  MessageSquare,
  RotateCcw
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { DATA_PROVENANCE_NOTICE, GITHUB_REPO_URL } from '../data/footballData.js';
import statsbombData from '../data/statsbombEuro2024.json';
import { FORMATION_KEYS, FORMATIONS, buildDefaultFormationLineup } from '../services/formations.js';
import {
  computePositionAveragesFromPool,
  generateScoutingVerdict
} from '../utils/scoutingIntelligence.js';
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
        const shortName = (player?.shortName || assignedId || slot.label).slice(0, 11);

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
        fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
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
    euroPlayers,
    goalkeepers,
    allRealPlayers,
    selectedAthleteId,
    setSelectedAthleteId,
    formationKey,
    setFormationKey,
    activeFormation,
    activeLineup,
    assignPlayerToSlot,
    resetFormationLineup,
    navigateTo,
    openCopilotWithQuestion
  } = usePerformance();

  const euroOnlyRoster = useMemo(
    () => allRealPlayers.filter((p) => p.sourceType === 'euro2024' || p.sourceType === 'euro2024_gk'),
    [allRealPlayers]
  );
  const gkOnlyRoster = useMemo(
    () => allRealPlayers.filter((p) => p.sourceType === 'euro2024_gk'),
    [allRealPlayers]
  );

  const [selectedSlotId, setSelectedSlotId] = useState(
    () => activeFormation.slots[activeFormation.slots.length - 1]?.slotId || activeFormation.slots[0].slotId
  );

  useEffect(() => {
    const valid = activeFormation.slots.some((s) => s.slotId === selectedSlotId);
    if (!valid) {
      const targetSlot =
        activeFormation.slots.find((s) => activeLineup[s.slotId] === selectedAthleteId) ||
        activeFormation.slots[activeFormation.slots.length - 1] ||
        activeFormation.slots[0];
      if (targetSlot) {
        setSelectedSlotId(targetSlot.slotId);
        const slotPid = activeLineup[targetSlot.slotId];
        if (slotPid) setSelectedAthleteId(slotPid);
      }
    }
  }, [activeFormation, selectedSlotId, activeLineup, selectedAthleteId, setSelectedAthleteId]);

  const playersById = useMemo(
    () => new Map(euroOnlyRoster.map((p) => [p.id, p])),
    [euroOnlyRoster]
  );

  const activeSlot = useMemo(
    () => activeFormation.slots.find((s) => s.slotId === selectedSlotId) || activeFormation.slots[0],
    [activeFormation, selectedSlotId]
  );

  const slotPlayerId = activeLineup[activeSlot.slotId] || selectedAthleteId;
  const slotPlayer = useMemo(
    () => playersById.get(slotPlayerId) || euroOnlyRoster[0] || null,
    [playersById, slotPlayerId, euroOnlyRoster]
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
      const nextDefaults = buildDefaultFormationLineup(nextForm.id, euroOnlyRoster);
      const nextPid = nextDefaults[targetSlot.slotId];
      if (nextPid) setSelectedAthleteId(nextPid);
    }
  };

  const isSlotGK = slotPlayer?.position === 'GK';
  const slotVerdict = useMemo(() => {
    if (!slotPlayer) return null;
    const pool = isSlotGK ? goalkeepers : euroPlayers;
    return generateScoutingVerdict(slotPlayer, null, pool);
  }, [slotPlayer, isSlotGK, goalkeepers, euroPlayers]);

  const posAvg = useMemo(() => {
    if (!slotPlayer) return null;
    if (isSlotGK) return statsbombData.gkAverages || null;
    return computePositionAveragesFromPool(euroPlayers, slotPlayer.position);
  }, [slotPlayer, isSlotGK, euroPlayers]);

  // 100% Real Aggregated Metrics across the 10 outfield players + selected GK in the formation
  const xiAggregates = useMemo(() => {
    const members = activeFormation.slots
      .filter((s) => s.posGroup !== 'GK')
      .map((s) => playersById.get(activeLineup[s.slotId]))
      .filter((p) => p && p.metrics && p.position !== 'GK');
    const gkMember = playersById.get(activeLineup.GK) || null;
    if (!members.length) {
      return { avgXT: 0, avgPressures: 0, avgCounterPress: 0, totalGoals: 0, totalNpXG: 0, totalXA: 0, avgPressRes: 0, avgPassPct: 0, gkMember };
    }
    const avg = (fn) => members.reduce((acc, p) => acc + fn(p), 0) / members.length;
    const sum = (fn) => members.reduce((acc, p) => acc + fn(p), 0);
    return {
      avgXT: avg((p) => p.metrics.xTPer90),
      avgPressures: avg((p) => p.metrics.pressuresPer90),
      avgCounterPress: avg((p) => p.metrics.counterpressPer90),
      totalGoals: sum((p) => p.totals?.goals || 0),
      totalNpXG: sum((p) => p.totals?.npXG || 0),
      totalXA: sum((p) => p.totals?.xA || 0),
      avgPressRes: avg((p) => p.metrics.pressResistPct),
      avgPassPct: avg((p) => p.metrics.passPct),
      gkMember
    };
  }, [activeFormation.slots, activeLineup, playersById]);

  if (!slotPlayer || !slotVerdict) return null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className={`pb-5 border-b-2 flex flex-col md:flex-row md:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
              <span className="w-2 h-2 bg-[#E11D48] inline-block" />
              100% Real Data · UEFA Euro 2024 ({statsbombData.metadata.qualifiedOutfieldPlayers} Outfield + {goalkeepers.length} Goalkeepers)
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">Squad Overview &amp; Tactical Formations</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Switch dynamically across 5 tactical formations, assign any of the {euroOnlyRoster.length} real Euro 2024 players to any slot, and inspect live aggregated XI event output from Hudl StatsBomb Open Data.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            onClick={() => window.print()}
            className={`px-3 py-2 rounded-xs border text-xs font-medium flex items-center gap-1.5 ${theme.surface} ${theme.hover}`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <button
            onClick={() =>
              openCopilotWithQuestion(
                `Summarize real UEFA Euro 2024 metrics for ${slotPlayer.name} (${slotPlayer.exactRole}).`
              )
            }
            className={`px-3 py-2 rounded-xs border text-xs font-medium flex items-center gap-1.5 ${theme.surface} ${theme.hover}`}
          >
            <MessageSquare className={`w-3.5 h-3.5 ${theme.goldText}`} />
            <span>Analyst Notes</span>
          </button>
        </div>
      </div>

      {/* Main Formation Switcher + Interactive 10-Slot Pitch + Slot Player Brief */}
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
                title="Restore default Euro 2024 XI for this formation"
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

            {/* Slot Assignment Picker (GK slot filters to all Euro 2024 GKs; outfield slots show full Euro 2024 pool) */}
            <div className={`pt-2 border-t ${theme.divider}`}>
              <PlayerSearchPicker
                players={activeSlot.posGroup === 'GK' ? gkOnlyRoster : euroOnlyRoster}
                value={slotPlayer.id}
                onChange={(nextPlayerId) => assignPlayerToSlot(activeFormation.id, activeSlot.slotId, nextPlayerId)}
                label={
                  activeSlot.posGroup === 'GK'
                    ? `Assign Real Goalkeeper to Slot GK (${gkOnlyRoster.length} Euro 2024 GKs)`
                    : `Assign Real Player to Slot ${activeSlot.label} (${activeSlot.posGroup})`
                }
                accentHex={theme.accentHex}
                placeholder={
                  activeSlot.posGroup === 'GK'
                    ? 'Search Euro 2024 Goalkeepers (Mamardashvili, Unai Simón, Maignan, Pickford)...'
                    : 'Search any of 166 UEFA Euro 2024 players...'
                }
                ariaLabel={`Assign player to ${activeSlot.label}`}
              />
            </div>
          </div>

          {/* Right Panel: 100% Real StatsBomb Euro 2024 Player Brief */}
          <div className="xl:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`font-mono text-xs font-semibold ${theme.goldText}`}>
                  {slotPlayer.name} · {slotPlayer.exactRole} ({slotPlayer.position})
                </span>
                <span className={`px-2 py-0.5 rounded border text-[11px] font-mono ${theme.tag}`}>
                  StatsBomb · {slotVerdict.sampleConfidence.level} ({slotVerdict.sampleConfidence.nineties.toFixed(1)}×90)
                </span>
              </div>

              <div>
                <h3 className="font-serif text-2xl tabular-nums">
                  {slotVerdict.rolePreset.label} Fit:{' '}
                  <span className={theme.goldText}>{slotVerdict.roleFitScore}/100</span>
                </h3>
                <p className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
                  {isSlotGK
                    ? `${slotPlayer.team} · ${slotPlayer.matches} matches · ${slotPlayer.minutes} min · Saves: ${slotPlayer.metrics.saves}/${slotPlayer.metrics.shotsOnTargetFaced} (${slotPlayer.metrics.savePct}%) · GC: ${slotPlayer.metrics.goalsConceded}`
                    : `${slotPlayer.team} · ${slotPlayer.matches} matches · ${slotPlayer.minutes} min · Goals: ${slotPlayer.totals.goals} (npXG ${slotPlayer.totals.npXG.toFixed(2)}) · xA: ${slotPlayer.totals.xA.toFixed(2)}`}
                </p>
              </div>

              <div className="space-y-1.5 text-xs leading-relaxed">
                {slotVerdict.strengths.map((s) => (
                  <div key={s} className={theme.mutedStrong}>· {s}</div>
                ))}
              </div>
              <p className={`text-xs ${theme.muted}`}>{slotVerdict.tacticalFit}</p>
            </div>

            {/* Real Euro 2024 Strip (Automatically GK-specific vs Outfield-specific) */}
            {isSlotGK ? (
              <div className={`pt-4 border-t grid grid-cols-3 gap-4 tabular-nums ${theme.divider}`}>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>Save % (SoT Faced)</div>
                  <div className={`font-mono text-base font-semibold mt-0.5 ${theme.goldText}`}>
                    {slotPlayer.metrics.savePct.toFixed(1)}%
                  </div>
                  <div className={`text-[11px] font-mono ${theme.muted}`}>
                    {slotPlayer.metrics.saves} / {slotPlayer.metrics.shotsOnTargetFaced} · GK Avg {posAvg?.savePct ?? '—'}%
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>xG Prevented</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {slotPlayer.metrics.xgPrevented >= 0 ? '+' : ''}{slotPlayer.metrics.xgPrevented.toFixed(2)}
                  </div>
                  <div className={`text-[11px] font-mono ${theme.muted}`}>
                    xG Faced {slotPlayer.metrics.xgFaced.toFixed(2)} · GC {slotPlayer.metrics.goalsConceded}
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>Distribution (Long %)</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {slotPlayer.metrics.passPct.toFixed(1)}%
                  </div>
                  <div className={`text-[11px] font-mono ${theme.muted}`}>
                    Long: {slotPlayer.metrics.longPassPct.toFixed(1)}% · Swp {slotPlayer.metrics.sweeperActions}
                  </div>
                </div>
              </div>
            ) : (
              <div className={`pt-4 border-t grid grid-cols-3 gap-4 tabular-nums ${theme.divider}`}>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>Expected Threat (xT/90)</div>
                  <div className={`font-mono text-base font-semibold mt-0.5 ${theme.goldText}`}>
                    {slotPlayer.metrics.xTPer90.toFixed(3)}
                  </div>
                  <div className={`text-[11px] font-mono ${theme.muted}`}>
                    Euro {slotPlayer.position} Avg: {posAvg?.xTPer90?.toFixed(3) ?? '—'}
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>Pressures / 90</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {slotPlayer.metrics.pressuresPer90.toFixed(1)}
                  </div>
                  <div className={`text-[11px] font-mono ${theme.muted}`}>
                    Counter: {slotPlayer.metrics.counterpressPer90.toFixed(1)}/90
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>Press Retention %</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {slotPlayer.metrics.pressResistPct.toFixed(1)}%
                  </div>
                  <div className={`text-[11px] font-mono ${theme.muted}`}>
                    Pass Acc: {slotPlayer.metrics.passPct.toFixed(1)}%
                  </div>
                </div>
              </div>
            )}

            {/* Plain-English Slot Read */}
            <p className={`font-editorial text-[14.5px] leading-relaxed pt-3 border-t ${theme.divider} ${theme.mutedStrong}`}>
              {slotVerdict.plainSummary}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => navigateTo('scouting')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs text-xs font-semibold ${theme.goldButton}`}
              >
                <span>Open 195-Player Event Pitch</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => navigateTo('physical')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <span>SkillCorner Physical &amp; Off-Ball</span>
              </button>
              <button
                onClick={() => navigateTo('coachlab')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <span>Coach Lab (CSV Import)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Head Coach Collective XI Tactical Read */}
      <section className={`px-5 py-3.5 rounded-xs border border-l-2 border-l-[#E11D48] ${theme.surface}`}>
        <div className="opta-kicker text-[#E11D48] mb-0.5">Head Coach XI Read · {activeFormation.label}</div>
        <p className={`font-editorial text-[14.5px] leading-relaxed ${theme.mutedStrong}`}>
          This {activeFormation.label} lineup averages{' '}
          <strong>{xiAggregates.avgPressures.toFixed(1)} pressures/90</strong> (
          {xiAggregates.avgPressures >= 16
            ? 'high-pressing setup'
            : xiAggregates.avgPressures >= 13
              ? 'balanced mid-to-high press'
              : 'measured mid-block'}
          ),{' '}
          <strong>{xiAggregates.avgXT.toFixed(3)} Expected Threat/90</strong>, and{' '}
          <strong>{xiAggregates.avgPressRes.toFixed(1)}%</strong> pass retention under pressure
          {xiAggregates.gkMember?.metrics
            ? ` — backed in goal by ${xiAggregates.gkMember.name} (${xiAggregates.gkMember.metrics.savePct.toFixed(1)}% save rate, ${xiAggregates.gkMember.metrics.xgPrevented >= 0 ? '+' : ''}${xiAggregates.gkMember.metrics.xgPrevented.toFixed(2)} goals saved vs expected).`
            : '.'}
        </p>
      </section>

      {/* 4 Live Real Aggregated XI Metrics (Computed Directly from the 10 Players on the Pitch) */}
      <section className={`rounded-xs border grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x ${theme.surface} ${theme.divider}`}>
        <button
          onClick={() => navigateTo('scouting')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>Selected {activeFormation.label} Avg xT/90</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className={`font-mono text-2xl font-semibold tabular-nums mt-2 ${theme.goldText}`}>
            {xiAggregates.avgXT.toFixed(3)}
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            10 outfield slots · Hudl StatsBomb
          </div>
        </button>

        <button
          onClick={() => navigateTo('scouting')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>Selected XI Avg Pressures/90</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums mt-2">
            {xiAggregates.avgPressures.toFixed(1)}
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            Avg Counter-Press: {xiAggregates.avgCounterPress.toFixed(2)}/90
          </div>
        </button>

        <button
          onClick={() => navigateTo('scouting')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>Selected XI Euro 2024 Output</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums mt-2">
            {xiAggregates.totalGoals} G
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            {xiAggregates.totalNpXG.toFixed(2)} npXG · {xiAggregates.totalXA.toFixed(2)} xA
          </div>
        </button>

        <button
          onClick={() => navigateTo('physical')}
          className={`text-left p-5 transition-colors ${theme.hover}`}
        >
          <div className="flex items-center justify-between text-xs">
            <span className={theme.muted}>Selected XI Press Retention</span>
            <ArrowUpRight className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className="font-mono text-2xl font-semibold tabular-nums mt-2">
            {xiAggregates.avgPressRes.toFixed(1)}%
          </div>
          <div className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
            Avg Pass Completion: {xiAggregates.avgPassPct.toFixed(1)}%
          </div>
        </button>
      </section>

      {/* Provenance & Repo Bar */}
      <section className={`p-5 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${theme.surface}`}>
        <div className="space-y-1 max-w-3xl">
          <div className="text-xs font-semibold">100% Real-Data Provenance Policy</div>
          <p className={`text-xs leading-relaxed ${theme.muted}`}>{DATA_PROVENANCE_NOTICE}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <button
            onClick={() => navigateTo('dossier')}
            className={`px-3.5 py-2 rounded-xs border text-xs font-medium inline-flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>Reference Library</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`px-3.5 py-2 rounded-xs border text-xs font-medium inline-flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>GitHub Repo</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    </div>
  );
}
