import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowUpRight,
  ArrowLeftRight,
  Printer,
  MessageSquare,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Zap,
  Flame,
  Target,
  Activity
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { DATA_PROVENANCE_NOTICE, GITHUB_REPO_URL } from '../data/footballData.js';
import statsbombData from '../data/statsbombEuro2024.json';
import {
  FORMATION_KEYS,
  FORMATIONS,
  buildDefaultFormationLineup,
  buildPresetLineup,
  getSlotRoleFitLevel,
  getRecommendedPlayersForSlot
} from '../services/formations.js';
import {
  computePositionAveragesFromPool,
  generateScoutingVerdict
} from '../utils/scoutingIntelligence.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';
import { NationalKitAvatar, getPlayerPortraitUrl, getKitColors } from './PlayerVisuals';

const OVERLAY_MODES = [
  { id: 'role_fit', label: 'Role Fit' },
  { id: 'xt', label: 'xT / 90' },
  { id: 'pressing', label: 'Pressing' },
  { id: 'minutes', label: 'Minutes' }
];

const FEATURED_NATIONS = [
  'Spain',
  'England',
  'France',
  'Germany',
  'Netherlands',
  'Portugal',
  'Switzerland',
  'Turkey',
  'Italy',
  'Austria'
];

function FormationPitchSelector({
  formation,
  lineup,
  playersById,
  activeSlotId,
  swapSourceSlotId,
  overlayMode,
  onSelectSlot,
  darkMode,
  accentHex
}) {
  const pitchFill = darkMode ? '#0F1513' : '#EEF3EE';
  const pitchStripe = darkMode ? '#121A17' : '#E6EEE6';
  const lineStroke = darkMode ? 'rgba(244,242,236,0.2)' : 'rgba(17,19,24,0.22)';

  return (
    <svg viewBox="0 0 500 326" className={`w-full h-auto border ${darkMode ? 'border-[#262C3C]' : 'border-[#D5D0C4]'}`}>
      <defs>
        {formation.slots.map((slot) => {
          const cx = 18 + (slot.x / 100) * 464;
          const cy = 18 + (slot.y / 68) * 284;
          return (
            <clipPath key={`clip-${slot.slotId}`} id={`pitch-avatar-clip-${slot.slotId}`}>
              <circle cx={cx} cy={cy} r="15.5" />
            </clipPath>
          );
        })}
      </defs>

      <rect x="0" y="0" width="500" height="326" fill={pitchFill} />
      {[0, 2, 4, 6, 8].map((idx) => (
        <rect
          key={`stripe-${idx}`}
          x={18 + idx * 46.4}
          y="18"
          width="46.4"
          height="284"
          fill={pitchStripe}
          fillOpacity="0.65"
        />
      ))}
      <rect x="18" y="18" width="464" height="284" fill="none" stroke={lineStroke} strokeWidth="1.3" />
      <line x1="250" y1="18" x2="250" y2="302" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="250" cy="160" r="36" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="250" cy="160" r="2" fill={lineStroke} />
      <rect x="18" y="78" width="68" height="164" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="414" y="78" width="68" height="164" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <line x1="18" y1="82" x2="482" y2="82" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.4" />
      <line x1="18" y1="238" x2="482" y2="238" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.4" />

      {formation.slots.map((slot) => {
        const cx = 18 + (slot.x / 100) * 464;
        const cy = 18 + (slot.y / 68) * 284;
        const assignedId = lineup[slot.slotId];
        const player = playersById.get(assignedId);
        const active = slot.slotId === activeSlotId;
        const isSwapSrc = slot.slotId === swapSourceSlotId;
        const fit = getSlotRoleFitLevel(slot, player);
        const portraitUrl = getPlayerPortraitUrl(player?.id);
        const kit = getKitColors(player?.team);
        const shortName = (player?.shortName || assignedId || slot.label).slice(0, 11);

        const fitRingColor =
          fit === 'natural' ? '#1E8E5A' : fit === 'compatible' ? '#D4A259' : '#E11D48';

        const ringColor = isSwapSrc
          ? '#2563EB'
          : active
            ? accentHex
            : overlayMode === 'role_fit'
              ? fitRingColor
              : darkMode
                ? '#475569'
                : '#64748B';

        let metricPill = slot.label;
        if (overlayMode === 'xt') {
          metricPill =
            player?.position === 'GK'
              ? `${Number(player?.metrics?.savePct || 0).toFixed(0)}% Sv`
              : `${Number(player?.metrics?.xTPer90 || 0).toFixed(2)} xT`;
        } else if (overlayMode === 'pressing') {
          metricPill =
            player?.position === 'GK'
              ? `${Number(player?.metrics?.sweeperActionsPer90 || 0).toFixed(1)} Sw`
              : `${Number(player?.metrics?.pressuresPer90 || 0).toFixed(1)} Pr`;
        } else if (overlayMode === 'minutes') {
          metricPill = `${player?.minutes || 0}m`;
        }

        return (
          <g
            key={slot.slotId}
            onClick={() => onSelectSlot(slot.slotId, assignedId)}
            className="cursor-pointer"
          >
            {/* Active / Swap Halo */}
            {(active || isSwapSrc) && (
              <circle
                cx={cx}
                cy={cy}
                r="20.5"
                fill="none"
                stroke={isSwapSrc ? '#2563EB' : accentHex}
                strokeWidth="1.8"
                strokeDasharray={isSwapSrc ? '3 2' : undefined}
              />
            )}

            {/* Avatar Circle Base */}
            <circle
              cx={cx}
              cy={cy}
              r="16"
              fill={kit.primary}
              stroke={ringColor}
              strokeWidth={active || isSwapSrc ? '2.6' : '2.1'}
            />

            {/* Real Face Portrait inside Pitch Node */}
            {portraitUrl ? (
              <image
                href={portraitUrl}
                x={cx - 16}
                y={cy - 16}
                width="32"
                height="32"
                clipPath={`url(#pitch-avatar-clip-${slot.slotId})`}
                preserveAspectRatio="xMidYMin slice"
              />
            ) : (
              <text
                x={cx}
                y={cy + 3.5}
                textAnchor="middle"
                fill={kit.text}
                fontSize="8.5"
                fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                fontWeight="700"
              >
                {slot.label}
              </text>
            )}

            {/* Slot Role / Live Metric Micro-Badge */}
            <rect
              x={cx - 16}
              y={cy + 11}
              width="32"
              height="10.5"
              rx="2"
              fill={active ? accentHex : darkMode ? '#14181F' : '#111318'}
              stroke={ringColor}
              strokeWidth="0.7"
            />
            <text
              x={cx}
              y={cy + 18.6}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="7"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
              fontWeight="700"
            >
              {metricPill}
            </text>

            {/* Player Name */}
            <text
              x={cx}
              y={cy + 31}
              textAnchor="middle"
              fill={active ? accentHex : darkMode ? '#ECEAE4' : '#111318'}
              stroke={pitchFill}
              strokeWidth="3.2"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontSize="8.4"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
              fontWeight="700"
            >
              {shortName}
            </text>
          </g>
        );
      })}

      <text
        x="480"
        y="319"
        textAnchor="end"
        fill={darkMode ? '#7B8496' : '#646C7A'}
        fontSize="8.2"
        fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
      >
        {swapSourceSlotId
          ? `SWAP MODE: CLICK TARGET SLOT TO SWAP WITH ${swapSourceSlotId}`
          : `CLICK ANY PLAYER TO INSPECT OR ASSIGN · ${formation.label} ATTACK →`}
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
    applyPresetLineup,
    swapFormationSlots,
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
    () => activeFormation.slots.find((s) => s.slotId === 'CAM')?.slotId || activeFormation.slots[activeFormation.slots.length - 1]?.slotId || 'GK'
  );
  const [overlayMode, setOverlayMode] = useState('role_fit');
  const [swapMode, setSwapMode] = useState(false);
  const [swapSourceSlotId, setSwapSourceSlotId] = useState(null);
  const [selectedNationPreset, setSelectedNationPreset] = useState('');

  useEffect(() => {
    const valid = activeFormation.slots.some((s) => s.slotId === selectedSlotId);
    if (!valid) {
      const targetSlot =
        activeFormation.slots.find((s) => activeLineup[s.slotId] === selectedAthleteId) ||
        activeFormation.slots.find((s) => s.slotId === 'CAM') ||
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

  const slotFitLevel = useMemo(
    () => getSlotRoleFitLevel(activeSlot, slotPlayer),
    [activeSlot, slotPlayer]
  );

  const recommendedForSlot = useMemo(
    () => getRecommendedPlayersForSlot(activeSlot, euroOnlyRoster, activeLineup, 5),
    [activeSlot, euroOnlyRoster, activeLineup]
  );

  const handleSelectSlot = (slotId, playerId) => {
    if (swapMode) {
      if (!swapSourceSlotId) {
        setSwapSourceSlotId(slotId);
        setSelectedSlotId(slotId);
        return;
      }
      if (swapSourceSlotId === slotId) {
        setSwapSourceSlotId(null);
        return;
      }
      swapFormationSlots(activeFormation.id, swapSourceSlotId, slotId, activeLineup);
      setSwapSourceSlotId(null);
      setSwapMode(false);
      setSelectedSlotId(slotId);
      return;
    }
    setSelectedSlotId(slotId);
    if (playerId) setSelectedAthleteId(playerId);
  };

  const handleFormationChange = (nextKey) => {
    setFormationKey(nextKey);
    setSwapMode(false);
    setSwapSourceSlotId(null);
    setSelectedNationPreset('');
    const nextForm = FORMATIONS[nextKey];
    if (nextForm?.slots?.length) {
      const targetSlot = nextForm.slots.find((s) => s.slotId === 'CAM') || nextForm.slots[nextForm.slots.length - 1];
      setSelectedSlotId(targetSlot.slotId);
      const nextDefaults = buildDefaultFormationLineup(nextForm.id, euroOnlyRoster);
      const nextPid = nextDefaults[targetSlot.slotId];
      if (nextPid) setSelectedAthleteId(nextPid);
    }
  };

  const handleApplyPreset = (mode, label) => {
    const nextLineup = buildPresetLineup(activeFormation.id, euroOnlyRoster, mode);
    applyPresetLineup(activeFormation.id, nextLineup, label);
    const nextPid = nextLineup[activeSlot.slotId];
    if (nextPid) setSelectedAthleteId(nextPid);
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

  // 100% Real Aggregated Metrics + Positional Fit Count across the active XI
  const xiAggregates = useMemo(() => {
    let naturalCount = 0;
    let outOfPosCount = 0;
    for (const s of activeFormation.slots) {
      const p = playersById.get(activeLineup[s.slotId]);
      const fit = getSlotRoleFitLevel(s, p);
      if (fit === 'natural') naturalCount += 1;
      if (fit === 'out_of_position') outOfPosCount += 1;
    }

    const members = activeFormation.slots
      .filter((s) => s.posGroup !== 'GK')
      .map((s) => playersById.get(activeLineup[s.slotId]))
      .filter((p) => p && p.metrics && p.position !== 'GK');
    const gkMember = playersById.get(activeLineup.GK) || null;
    if (!members.length) {
      return {
        avgXT: 0,
        avgPressures: 0,
        avgCounterPress: 0,
        totalGoals: 0,
        totalNpXG: 0,
        totalXA: 0,
        avgPressRes: 0,
        avgPassPct: 0,
        gkMember,
        naturalCount,
        outOfPosCount
      };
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
      gkMember,
      naturalCount,
      outOfPosCount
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
              Interactive Tactical Builder · {FORMATION_KEYS.length} Formations · {euroOnlyRoster.length} Real Euro 2024 Players
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">Squad Overview &amp; Tactical Formations</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Build and stress-test real Euro 2024 XIs across 7 modern shapes (including 4-2-3-1 CAM, 3-4-2-1 Box Midfield, and 4-4-2 Diamond), auto-pick Nation or tactical presets, swap slots, and inspect live XI balance.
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

      {/* Quick Auto-Pick Presets & Nation XI Bar */}
      <div className={`p-3.5 border flex flex-wrap items-center justify-between gap-3 no-print ${theme.surface}`}>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider mr-1 ${theme.muted}`}>
            <Sparkles className="w-3 h-3 text-[#E11D48]" />
            Auto-Pick XI:
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedNationPreset('');
              handleApplyPreset('default', 'Euro 2024 All-Star XI');
            }}
            className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
          >
            All-Star XI
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedNationPreset('');
              handleApplyPreset('best_xt', 'Max xT/90 Attacking XI');
            }}
            className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
          >
            Max xT XI
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedNationPreset('');
              handleApplyPreset('best_press', 'High-Press Intensity XI');
            }}
            className={`px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
          >
            High-Press XI
          </button>
          <select
            value={selectedNationPreset}
            onChange={(e) => {
              const nation = e.target.value;
              setSelectedNationPreset(nation);
              if (nation) handleApplyPreset(`nation:${nation}`, `${nation} Euro 2024 XI`);
            }}
            aria-label="Load Nation XI"
            className={`px-2.5 py-1 rounded-xs border text-xs font-mono outline-none ${theme.input}`}
          >
            <option value="">Load Nation XI…</option>
            {FEATURED_NATIONS.map((n) => (
              <option key={n} value={n}>
                {n} XI
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSwapMode((prev) => !prev);
              setSwapSourceSlotId(null);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors ${
              swapMode ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>{swapMode ? 'Cancel Swap' : 'Swap 2 Slots'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedNationPreset('');
              resetFormationLineup(activeFormation.id);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xs border text-xs font-mono ${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`}
            title="Restore default Euro 2024 XI for this formation"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Formation Switcher + Interactive 11-Slot Face Pitch + Slot Inspector */}
      <section className={`border border-t-2 border-t-[#E11D48] overflow-visible ${theme.surface}`}>
        <div className={`grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x ${theme.divider}`}>
          {/* Left: Formation Switcher + Overlay Modes + Pitch */}
          <div className="xl:col-span-7 p-5 space-y-3.5">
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
                    {FORMATIONS[fKey].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold">
                {activeFormation.label} · <span className={theme.muted}>{activeFormation.style}</span>
              </span>
              <div className="flex items-center gap-1">
                {OVERLAY_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setOverlayMode(m.id)}
                    className={`px-2 py-0.5 rounded-xs border text-[10px] font-mono transition-colors ${
                      overlayMode === m.id ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <FormationPitchSelector
              formation={activeFormation}
              lineup={activeLineup}
              playersById={playersById}
              activeSlotId={activeSlot.slotId}
              swapSourceSlotId={swapSourceSlotId}
              overlayMode={overlayMode}
              onSelectSlot={handleSelectSlot}
              darkMode={darkMode}
              accentHex={theme.accentHex}
            />

            {/* Role Fit Legend */}
            <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono ${theme.muted}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1E8E5A] inline-block" />
                  Natural Role ({xiAggregates.naturalCount}/11)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4A259] inline-block" />
                  Compatible
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48] inline-block" />
                  Out of Position ({xiAggregates.outOfPosCount})
                </span>
              </div>
              <span>Active: <strong className={theme.goldText}>{activeSlot.label}</strong></span>
            </div>
          </div>

          {/* Right: Active Slot Inspector + Top 5 Best-Fit Candidates */}
          <div className="xl:col-span-5 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              {/* Active Slot Header with Real Face Avatar */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <NationalKitAvatar player={slotPlayer} size="md" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#E11D48] text-white">
                        {activeSlot.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 border text-[10px] font-mono ${
                          slotFitLevel === 'natural'
                            ? 'border-[#1E8E5A]/50 text-[#1E8E5A]'
                            : slotFitLevel === 'compatible'
                              ? 'border-[#D4A259]/50 text-[#D4A259]'
                              : 'border-[#E11D48]/50 text-[#E11D48]'
                        }`}
                      >
                        {slotFitLevel === 'natural' ? (
                          <CheckCircle2 className="w-2.5 h-2.5" />
                        ) : (
                          <AlertTriangle className="w-2.5 h-2.5" />
                        )}
                        <span>
                          {slotFitLevel === 'natural'
                            ? 'Natural Fit'
                            : slotFitLevel === 'compatible'
                              ? 'Compatible'
                              : 'Out of Position'}
                        </span>
                      </span>
                    </div>
                    <h3 className="font-serif text-xl truncate mt-1">{slotPlayer.name}</h3>
                    <p className={`text-xs font-mono ${theme.muted}`}>
                      {slotPlayer.team} · {slotPlayer.exactRole} · {slotPlayer.minutes}m
                    </p>
                  </div>
                </div>
              </div>

              {/* Search Any Player for This Slot */}
              <PlayerSearchPicker
                players={activeSlot.posGroup === 'GK' ? gkOnlyRoster : euroOnlyRoster}
                value={slotPlayer.id}
                onChange={(pid) => assignPlayerToSlot(activeFormation.id, activeSlot.slotId, pid)}
                label={`Assign Player to ${activeSlot.label} (${activeSlot.posGroup === 'GK' ? `${gkOnlyRoster.length} GKs` : `${euroOnlyRoster.length} Euro 2024 Pool`})`}
                accentHex={theme.accentHex}
                placeholder={`Search player for ${activeSlot.label}...`}
                compact
              />

              {/* Quick-Assign Top 5 Natural Fits for Active Slot */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="uppercase tracking-wider text-[#E11D48] font-semibold">
                    Best-Fit Euro 2024 {activeSlot.label} Options
                  </span>
                  <span className={theme.muted}>1-Click Assign</span>
                </div>
                <div className={`border divide-y ${theme.divider}`}>
                  {recommendedForSlot.map(({ player: cand, fit, isCurrent, inLineup }) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => assignPlayerToSlot(activeFormation.id, activeSlot.slotId, cand.id)}
                      className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                        isCurrent ? theme.surfaceElevated : theme.hover
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <NationalKitAvatar player={cand} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                            <span>{cand.name}</span>
                            {isCurrent && (
                              <span className="text-[9px] font-mono px-1 py-0.5 bg-[#E11D48]/15 text-[#E11D48]">
                                ACTIVE
                              </span>
                            )}
                            {inLineup && (
                              <span className={`text-[9px] font-mono px-1 py-0.5 border ${theme.tag}`}>
                                IN XI
                              </span>
                            )}
                          </div>
                          <div className={`text-[10px] font-mono truncate ${theme.muted}`}>
                            {cand.team} · {cand.exactRole}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 font-mono tabular-nums">
                        <div className="text-xs font-semibold">
                          {cand.position === 'GK'
                            ? `${Number(cand.metrics?.savePct || 0).toFixed(1)}% Sv`
                            : `${Number(cand.metrics?.xTPer90 || 0).toFixed(3)} xT`}
                        </div>
                        <div
                          className="text-[9px] uppercase"
                          style={{ color: fit === 'natural' ? '#1E8E5A' : '#D4A259' }}
                        >
                          {fit === 'natural' ? 'Natural' : 'Compat'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Jump to Full Scouting Profile */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 dark:border-white/10">
              <div className={`text-xs font-mono ${theme.muted}`}>
                Role Fit: <strong className={theme.goldText}>{slotVerdict.roleFitScore}/100</strong> ({slotVerdict.rolePreset.shortLabel})
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedAthleteId(slotPlayer.id);
                  navigateTo('scouting');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-semibold ${theme.goldButton}`}
              >
                <span>Open Full Scouting Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Aggregated XI Telemetry Strip with Visual Balance Meters */}
      <section className={`border grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x tabular-nums ${theme.surface} ${theme.divider}`}>
        <div className="p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className={`text-[11px] font-mono uppercase ${theme.muted}`}>Positional Fit</span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#1E8E5A]" />
          </div>
          <div className="font-mono text-2xl font-semibold text-[#1E8E5A]">
            {xiAggregates.naturalCount} / 11
          </div>
          <div className={`h-1.5 w-full ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}>
            <div className="h-full bg-[#1E8E5A]" style={{ width: `${(xiAggregates.naturalCount / 11) * 100}%` }} />
          </div>
          <div className={`text-[11px] ${theme.muted}`}>
            {xiAggregates.outOfPosCount === 0 ? 'Zero out-of-position' : `${xiAggregates.outOfPosCount} out-of-position`}
          </div>
        </div>

        <div className="p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className={`text-[11px] font-mono uppercase ${theme.muted}`}>XI Avg xT / 90</span>
            <Zap className="w-3.5 h-3.5 text-[#E11D48]" />
          </div>
          <div className={`font-mono text-2xl font-semibold ${theme.goldText}`}>
            {xiAggregates.avgXT.toFixed(3)}
          </div>
          <div className={`h-1.5 w-full ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}>
            <div className="h-full bg-[#E11D48]" style={{ width: `${Math.min(100, (xiAggregates.avgXT / 0.35) * 100)}%` }} />
          </div>
          <div className={`text-[11px] ${theme.muted}`}>10 outfield real average</div>
        </div>

        <div className="p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className={`text-[11px] font-mono uppercase ${theme.muted}`}>XI Pressing / 90</span>
            <Flame className="w-3.5 h-3.5 text-[#D4A259]" />
          </div>
          <div className="font-mono text-2xl font-semibold">
            {xiAggregates.avgPressures.toFixed(1)}
          </div>
          <div className={`h-1.5 w-full ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}>
            <div className="h-full bg-[#D4A259]" style={{ width: `${Math.min(100, (xiAggregates.avgPressures / 22) * 100)}%` }} />
          </div>
          <div className={`text-[11px] ${theme.muted}`}>
            Counter-press: {xiAggregates.avgCounterPress.toFixed(1)}/90
          </div>
        </div>

        <div className="p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className={`text-[11px] font-mono uppercase ${theme.muted}`}>Build-Up Pass %</span>
            <Activity className={`w-3.5 h-3.5 ${theme.muted}`} />
          </div>
          <div className="font-mono text-2xl font-semibold">
            {xiAggregates.avgPassPct.toFixed(1)}%
          </div>
          <div className={`h-1.5 w-full ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}>
            <div className="h-full bg-[#2563EB]" style={{ width: `${Math.min(100, xiAggregates.avgPassPct)}%` }} />
          </div>
          <div className={`text-[11px] ${theme.muted}`}>
            Under press: {xiAggregates.avgPressRes.toFixed(1)}%
          </div>
        </div>

        <div className="p-4 col-span-2 lg:col-span-1 space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className={`text-[11px] font-mono uppercase ${theme.muted}`}>XI Goals / npXG</span>
            <Target className="w-3.5 h-3.5 text-[#E11D48]" />
          </div>
          <div className="font-mono text-2xl font-semibold">
            {xiAggregates.totalGoals} <span className={`text-sm font-normal ${theme.muted}`}>({xiAggregates.totalNpXG.toFixed(1)})</span>
          </div>
          <div className={`h-1.5 w-full ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}>
            <div className="h-full bg-[#1E8E5A]" style={{ width: `${Math.min(100, (xiAggregates.totalGoals / 20) * 100)}%` }} />
          </div>
          <div className={`text-[11px] ${theme.muted}`}>
            Total xA: {xiAggregates.totalXA.toFixed(1)} · GK {xiAggregates.gkMember?.shortName || '—'}
          </div>
        </div>
      </section>

      {/* Provenance Footer */}
      <div className={`px-4 py-3 border text-[11px] flex flex-wrap items-center justify-between gap-2 ${theme.surfaceSubtle} ${theme.muted}`}>
        <span>{DATA_PROVENANCE_NOTICE} · Portraits via Wikimedia Commons public thumbnails with kit fallback.</span>
        <a href={GITHUB_REPO_URL} target="_blank" rel="noreferrer" className={`font-mono underline ${theme.mutedStrong}`}>
          Source &amp; Attribution
        </a>
      </div>
    </div>
  );
}
