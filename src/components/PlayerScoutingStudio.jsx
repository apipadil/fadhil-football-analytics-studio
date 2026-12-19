import React, { useState, useMemo, useRef } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip
} from 'recharts';
import {
  Crosshair,
  Layers,
  GitCompare,
  FileText,
  Database,
  Activity,
  ArrowUpRight,
  ExternalLink,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import statsbombData from '../data/statsbombEuro2024.json';
import { POSITION_BENCHMARKS } from '../data/footballData.js';
import { resolveComparisonPlayer } from '../services/screenerUtils.js';
import { TournamentScreener } from './TournamentScreener';

function RealStatsBombPitch({ player, layer, darkMode }) {
  const sx = (x) => 20 + (x / 100) * 560;
  const sy = (y) => 20 + (y / 68) * 340;
  const pitchFill = darkMode ? '#0B1413' : '#ECF5EE';
  const lineStroke = darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.22)';
  const { heatmapNorm, heatmapRaw, carries, passes, pressZones, shots } = player.pitch;

  const cellW = 560 / 6;
  const cellH = 340 / 4;

  return (
    <svg viewBox="0 0 600 380" className="w-full h-auto rounded-2xl border border-white/[0.08]">
      <defs>
        <marker id="sbGoldArr" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#D4AF6A" />
        </marker>
        <marker id="sbSkyArr" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#38BDF8" />
        </marker>
      </defs>

      <rect x="0" y="0" width="600" height="380" fill={pitchFill} />

      {/* Layer 1: Real StatsBomb Touch Heatmap (6x4 actual event counts) */}
      {layer === 'heatmap' &&
        heatmapNorm.map((row, rIdx) =>
          row.map((normVal, cIdx) => {
            const rawCount = heatmapRaw[rIdx][cIdx];
            if (!rawCount) return null;
            const alpha = Math.max(0.08, normVal * 0.52);
            const isHot = normVal >= 0.6;
            return (
              <g key={`${rIdx}-${cIdx}`}>
                <rect
                  x={20 + cIdx * cellW + 2}
                  y={20 + rIdx * cellH + 2}
                  width={cellW - 4}
                  height={cellH - 4}
                  rx="8"
                  fill={isHot ? '#D4AF6A' : '#34D399'}
                  fillOpacity={alpha}
                  stroke={isHot ? '#D4AF6A' : '#34D399'}
                  strokeOpacity={Math.min(0.85, alpha + 0.18)}
                  strokeWidth="1"
                />
                <text
                  x={20 + cIdx * cellW + cellW / 2}
                  y={20 + rIdx * cellH + cellH / 2 + 4}
                  textAnchor="middle"
                  fill={darkMode ? '#F4F1EA' : '#0F172A'}
                  fillOpacity={0.85}
                  fontSize="10"
                  fontFamily="JetBrains Mono"
                  fontWeight="600"
                >
                  {rawCount}
                </text>
              </g>
            );
          })
        )}

      {/* Pitch Geometry */}
      <rect x="20" y="20" width="560" height="340" fill="none" stroke={lineStroke} strokeWidth="1.5" />
      <line x1="300" y1="20" x2="300" y2="360" stroke={lineStroke} strokeWidth="1.4" />
      <circle cx="300" cy="190" r="46" fill="none" stroke={lineStroke} strokeWidth="1.4" />
      <circle cx="300" cy="190" r="2.5" fill={lineStroke} />
      <rect x="20" y="92" width="90" height="196" fill="none" stroke={lineStroke} strokeWidth="1.4" />
      <rect x="20" y="142" width="32" height="96" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="490" y="92" width="90" height="196" fill="none" stroke={lineStroke} strokeWidth="1.4" />
      <rect x="548" y="142" width="32" height="96" fill="none" stroke={lineStroke} strokeWidth="1.2" />

      {/* Half-space guides */}
      <line x1="20" y1={sy(13)} x2="580" y2={sy(13)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />
      <line x1="20" y1={sy(25)} x2="580" y2={sy(25)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />
      <line x1="20" y1={sy(43)} x2="580" y2={sy(43)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />
      <line x1="20" y1={sy(55)} x2="580" y2={sy(55)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />

      {/* Layer 2: Real Top-xT Progressive Carries & Passes */}
      {layer === 'progression' && (
        <g>
          {passes.map((p, i) => (
            <g key={`pass-${i}`}>
              <line
                x1={sx(p.x1)}
                y1={sy(p.y1)}
                x2={sx(p.x2)}
                y2={sy(p.y2)}
                stroke="#38BDF8"
                strokeWidth="2.1"
                strokeDasharray="5 3"
                strokeOpacity="0.88"
                markerEnd="url(#sbSkyArr)"
              />
              <circle cx={sx(p.x1)} cy={sy(p.y1)} r="3.2" fill="#38BDF8" />
            </g>
          ))}
          {carries.map((c, i) => {
            const mx = (sx(c.x1) + sx(c.x2)) / 2;
            const my = (sy(c.y1) + sy(c.y2)) / 2 - 10;
            return (
              <g key={`carry-${i}`}>
                <path
                  d={`M ${sx(c.x1)} ${sy(c.y1)} Q ${mx} ${my} ${sx(c.x2)} ${sy(c.y2)}`}
                  fill="none"
                  stroke="#D4AF6A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  markerEnd="url(#sbGoldArr)"
                />
                <circle cx={sx(c.x1)} cy={sy(c.y1)} r="4" fill="#D4AF6A" stroke="#090A0E" strokeWidth="1.2" />
                {i < 2 && (
                  <text
                    x={mx}
                    y={my - 4}
                    fill="#E5C98B"
                    fontSize="8.5"
                    fontFamily="JetBrains Mono"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    {c.label} (+{c.xt} xT)
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* Layer 3: Real Pressure Clusters */}
      {layer === 'pressing' &&
        pressZones.map((z, i) => (
          <g key={`press-${i}`}>
            <circle
              cx={sx(z.x)}
              cy={sy(z.y)}
              r={z.r * 3.4}
              fill="rgba(52, 211, 153, 0.18)"
              stroke="#34D399"
              strokeWidth="1.6"
              strokeDasharray="5 3"
            />
            <circle cx={sx(z.x)} cy={sy(z.y)} r="4.5" fill="#34D399" />
            <text
              x={sx(z.x)}
              y={sy(z.y) - z.r * 3.4 - 5}
              fill="#6EE7B7"
              fontSize="9"
              fontFamily="JetBrains Mono"
              fontWeight="600"
              textAnchor="middle"
            >
              {z.label}
            </text>
          </g>
        ))}

      {/* Layer 4: Real Non-Penalty Shot Map (statsbomb_xg) */}
      {layer === 'shots' && (
        <g>
          {shots.length === 0 ? (
            <text
              x="300"
              y="195"
              textAnchor="middle"
              fill={darkMode ? '#8E95A8' : '#64748B'}
              fontSize="12"
              fontFamily="JetBrains Mono"
            >
              0 non-penalty shots logged in UEFA Euro 2024
            </text>
          ) : (
            shots.map((s, i) => {
              const isGoal = s.outcome === 'Goal';
              const isSaved = s.outcome === 'Saved';
              const color = isGoal ? '#D4AF6A' : isSaved ? '#38BDF8' : '#FB7185';
              const radius = Math.max(5.5, Math.min(18, 4 + s.xg * 28));
              return (
                <g key={`shot-${i}`}>
                  <circle
                    cx={sx(s.x)}
                    cy={sy(s.y)}
                    r={radius}
                    fill={color}
                    fillOpacity={isGoal ? 0.45 : 0.24}
                    stroke={color}
                    strokeWidth={isGoal ? 2.4 : 1.5}
                  />
                  {i < 3 && (
                    <text
                      x={sx(s.x) - radius - 4}
                      y={sy(s.y) + 3}
                      textAnchor="end"
                      fill={color}
                      fontSize="8.5"
                      fontFamily="JetBrains Mono"
                      fontWeight="600"
                    >
                      {s.label}
                    </text>
                  )}
                </g>
              );
            })
          )}
        </g>
      )}

      {/* Real Mean Event Position */}
      <g>
        <circle
          cx={sx(player.avgPos.x)}
          cy={sy(player.avgPos.y)}
          r="11"
          fill="#D4AF6A"
          fillOpacity="0.22"
          stroke="#D4AF6A"
          strokeWidth="1.6"
        />
        <text
          x={sx(player.avgPos.x)}
          y={sy(player.avgPos.y) + 3}
          textAnchor="middle"
          fill={darkMode ? '#F4F1EA' : '#0F172A'}
          fontSize="8.5"
          fontFamily="JetBrains Mono"
          fontWeight="700"
        >
          AVG
        </text>
      </g>

      <text
        x="576"
        y="374"
        textAnchor="end"
        fill={darkMode ? '#8E95A8' : '#64748B'}
        fontSize="8.8"
        fontFamily="JetBrains Mono"
      >
        HUDL STATSBOMB OPEN DATA · UEFA EURO 2024 (120×80 → 105×68m) · ATTACK →
      </text>
    </svg>
  );
}

export function PlayerScoutingStudio() {
  const { theme, darkMode, navigateTo, showToast } = usePerformance();
  const realPlayers = statsbombData.players;
  const screenerPlayers = statsbombData.screenerPlayers || [];
  const meta = statsbombData.metadata;
  const comparisonTopRef = useRef(null);

  const [primaryId, setPrimaryId] = useState(realPlayers[6]?.id || realPlayers[0].id);
  const [compareId, setCompareId] = useState(realPlayers[7]?.id || realPlayers[1].id);
  const [pitchLayer, setPitchLayer] = useState('progression');

  const primary = useMemo(
    () => realPlayers.find((p) => p.id === primaryId) || realPlayers[0],
    [realPlayers, primaryId]
  );
  const compare = useMemo(
    () => resolveComparisonPlayer(compareId, realPlayers, screenerPlayers) || realPlayers[1],
    [compareId, realPlayers, screenerPlayers]
  );

  const posSpec = POSITION_BENCHMARKS[primary.position] || POSITION_BENCHMARKS.CM;
  const posAvg = statsbombData.positionAverages[primary.position] || statsbombData.positionAverages.CM;

  const handleSendToComparison = (playerId) => {
    setCompareId(playerId);
    const chosen = resolveComparisonPlayer(playerId, realPlayers, screenerPlayers);
    if (chosen) {
      showToast(`Comparing ${primary.name} vs ${chosen.name} (${chosen.team}, ${chosen.position}).`, 'info');
    }
    comparisonTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInspectFeatured = (playerId) => {
    setPrimaryId(playerId);
    comparisonTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Build H2H radar using Primary player's position-specific axes & real empirical Euro 2024 percentiles
  const radarData = useMemo(() => {
    return primary.radar.map((axis) => {
      const compPct = compare.percentiles?.[axis.key];
      const compAxis = compare.radar?.find((r) => r.key === axis.key);
      const compVal =
        typeof compPct === 'number'
          ? compPct
          : compAxis
            ? compAxis.percentile
            : Math.max(
                10,
                Math.min(
                  99,
                  Math.round(
                    ((compare.metrics?.[axis.key] ?? 0) /
                      Math.max(0.01, posAvg[axis.key] || primary.metrics[axis.key] || 1)) *
                      55
                  )
                )
              );
      return {
        metric: axis.metric,
        primary: axis.percentile,
        compare: compVal,
        median: 50
      };
    });
  }, [primary, compare, posAvg]);

  const corePhysicalTests = useMemo(() => {
    return Object.entries(posSpec.testPriorities || {})
      .filter(([, cfg]) => cfg.priority === 'Core')
      .map(([testKey, cfg]) => {
        const [name, unit] = testKey.split('|');
        const range = posSpec.tests?.[testKey]?.pro;
        return { name, unit, range, rationale: cfg.rationale };
      });
  }, [posSpec]);

  const handleExportDossier = () => {
    const md = [
      `# Football Scouting Report — ${primary.name} (${primary.team})`,
      `Competition: ${meta.competition} (Real Public Event Data · ${primary.matches} matches · ${primary.minutes} min)`,
      `Position: ${primary.exactRole} (${primary.position}) | Peer Pool: n = ${primary.peerPoolSize} Euro 2024 ${primary.position} players (≥${meta.minMinutesFilter} min)`,
      `Data Attribution: ${meta.licenseNote} (${meta.repositoryUrl})`,
      ``,
      `## Real Per-90 Event Profile (vs Euro 2024 ${primary.position} Avg)`,
      `- Expected Threat (xT/90): ${primary.metrics.xTPer90} (Pos Avg: ${posAvg.xTPer90})`,
      `- Progressive Passes/90: ${primary.metrics.progPassesPer90} (Pos Avg: ${posAvg.progPassesPer90})`,
      `- Progressive Carries/90: ${primary.metrics.progCarriesPer90} (Pos Avg: ${posAvg.progCarriesPer90})`,
      `- Box Entries/90: ${primary.metrics.boxEntriesPer90} (Pos Avg: ${posAvg.boxEntriesPer90})`,
      `- Non-Penalty xG/90: ${primary.metrics.npXGPer90} | Goals: ${primary.totals.goals} | Total npXG: ${primary.totals.npXG}`,
      `- Expected Assists (xA/90): ${primary.metrics.xAPer90} (Total xA: ${primary.totals.xA})`,
      `- Pass Completion: ${primary.metrics.passPct}% | Under-Pressure Pass Retention: ${primary.metrics.pressResistPct}%`,
      `- Pressures/90: ${primary.metrics.pressuresPer90} | Counter-Pressures/90: ${primary.metrics.counterpressPer90}`,
      `- Tackles + Interceptions + Recoveries / 90: ${primary.metrics.defActionsPer90}`,
      ``,
      `## Core Physical Components Required to Sustain This Role (${posSpec.label})`,
      ...corePhysicalTests.map((t) => `- ${t.name} (${t.unit}) · Pro Norm ${t.range?.join('–')} ${t.unit}: ${t.rationale}`),
      ``,
      `## Supporting Physiological Determinants`,
      ...(posSpec.supportingComponents || []).map((s) => `- ${s}`)
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${primary.name.replace(/\s+/g, '_')}_Euro2024_Scouting_Report.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported verified StatsBomb Scouting Report for ${primary.name}.`, 'success');
  };

  const h2hRows = [
    { label: 'Minutes Played (Matches)', a: `${primary.minutes}m (${primary.matches})`, b: `${compare.minutes}m (${compare.matches})`, avg: '≥270m' },
    { label: 'Expected Threat (xT / 90)', a: primary.metrics.xTPer90, b: compare.metrics.xTPer90, avg: posAvg.xTPer90 },
    { label: 'Progressive Passes / 90', a: primary.metrics.progPassesPer90, b: compare.metrics.progPassesPer90, avg: posAvg.progPassesPer90 },
    { label: 'Progressive Carries / 90', a: primary.metrics.progCarriesPer90, b: compare.metrics.progCarriesPer90, avg: posAvg.progCarriesPer90 },
    { label: 'Box Entries / 90', a: primary.metrics.boxEntriesPer90, b: compare.metrics.boxEntriesPer90, avg: posAvg.boxEntriesPer90 },
    { label: 'Non-Penalty xG / 90', a: primary.metrics.npXGPer90, b: compare.metrics.npXGPer90, avg: posAvg.npXGPer90 },
    { label: 'Expected Assists (xA / 90)', a: primary.metrics.xAPer90, b: compare.metrics.xAPer90, avg: posAvg.xAPer90 },
    { label: 'Pass Completion %', a: `${primary.metrics.passPct}%`, b: `${compare.metrics.passPct}%`, avg: `${posAvg.passPct}%` },
    { label: 'Under-Pressure Retention %', a: `${primary.metrics.pressResistPct}%`, b: `${compare.metrics.pressResistPct}%`, avg: '—' },
    { label: 'Pressures / 90 (Counter)', a: `${primary.metrics.pressuresPer90} (${primary.metrics.counterpressPer90})`, b: `${compare.metrics.pressuresPer90} (${compare.metrics.counterpressPer90})`, avg: posAvg.pressuresPer90 },
    { label: 'Def. Actions / 90 (T+I+R)', a: primary.metrics.defActionsPer90, b: compare.metrics.defActionsPer90, avg: posAvg.defActionsPer90 },
    { label: '1v1 Dribbles Won / 90', a: primary.metrics.dribblesWonPer90, b: compare.metrics.dribblesWonPer90, avg: '—' }
  ];

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] font-semibold text-emerald-400">
            <Database className="w-3.5 h-3.5" />
            <span>100% Real Event Data · Hudl StatsBomb Open Data · {meta.competition}</span>
          </div>
          <h2 className="font-serif text-3xl mt-1">Player Scouting & Recruitment Lab</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Empirical scouting analytics computed directly from <strong>{meta.totalEventsProcessed.toLocaleString()}</strong> real events across all <strong>{meta.matchesProcessed}</strong> UEFA Euro 2024 matches (peer percentile pool: <strong>{meta.qualifiedOutfieldPlayers}</strong> players ≥270 min).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <a
            href={meta.repositoryUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>StatsBomb Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={handleExportDossier}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${theme.goldButton}`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Scouting Report (.md)</span>
          </button>
        </div>
      </div>

      {/* Real Euro 2024 Player A vs Player B Selector */}
      <div
        ref={comparisonTopRef}
        className={`p-4 sm:p-5 rounded-3xl border grid grid-cols-1 md:grid-cols-12 gap-4 items-center scroll-mt-6 ${theme.surface}`}
      >
        <div className="md:col-span-5 space-y-1.5">
          <label className={`block text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.goldText}`}>
            Primary Scout Target (Gold · Full 4-Layer Pitch)
          </label>
          <select
            value={primary.id}
            onChange={(e) => setPrimaryId(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold outline-none ${theme.input}`}
          >
            {realPlayers.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.position}] {p.name} — {p.team} ({p.minutes} min)
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 flex justify-center">
          <div className={`w-10 h-10 rounded-full border flex items-center justify-center ${theme.surfaceElevated}`}>
            <GitCompare className={`w-4 h-4 ${theme.goldText}`} />
          </div>
        </div>

        <div className="md:col-span-5 space-y-1.5">
          <label className="block text-[10px] uppercase tracking-[0.16em] font-semibold text-sky-400">
            Comparison Player (Sky · All {screenerPlayers.length || realPlayers.length} Euro 2024 Players)
          </label>
          <select
            value={compare.id}
            onChange={(e) => setCompareId(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold outline-none ${theme.input}`}
          >
            {(screenerPlayers.length ? screenerPlayers : realPlayers).map((p) => (
              <option key={p.id} value={p.id}>
                [{p.position}] {p.name} — {p.team} ({p.minutes} min)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Stage: Real 4-Layer Event Pitch + Real Empirical Positional Radar */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-7 p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                Real Event Coordinates · {primary.team} ({primary.matches} matches · {primary.minutes} min)
              </div>
              <h3 className="font-serif text-lg mt-0.5 flex items-center gap-2">
                <Layers className={`w-4 h-4 ${theme.goldText}`} />
                <span>{primary.name} · {primary.exactRole}</span>
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'progression', label: 'Top xT Carries/Passes' },
                { id: 'heatmap', label: 'Touch Heatmap' },
                { id: 'pressing', label: 'Pressure Zones' },
                { id: 'shots', label: `npXG Shots (${primary.pitch.shots.length})` }
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setPitchLayer(b.id)}
                  className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-all ${
                    pitchLayer === b.id ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <RealStatsBombPitch player={primary} layer={pitchLayer} darkMode={darkMode} />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            <div className={`p-3 rounded-2xl border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] uppercase ${theme.muted}`}>xT / 90</div>
              <div className={`font-mono text-base font-bold mt-0.5 ${theme.goldText}`}>{primary.metrics.xTPer90}</div>
            </div>
            <div className={`p-3 rounded-2xl border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] uppercase ${theme.muted}`}>Goals (npXG)</div>
              <div className="font-mono text-base font-bold mt-0.5">{primary.totals.goals} ({primary.totals.npXG})</div>
            </div>
            <div className={`p-3 rounded-2xl border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] uppercase ${theme.muted}`}>Total xA</div>
              <div className="font-mono text-base font-bold mt-0.5">{primary.totals.xA}</div>
            </div>
            <div className={`p-3 rounded-2xl border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] uppercase ${theme.muted}`}>Press Resist</div>
              <div className="font-mono text-base font-bold mt-0.5 text-emerald-400">{primary.metrics.pressResistPct}%</div>
            </div>
          </div>
        </div>

        {/* Real Positional Percentile Radar + H2H Ledger */}
        <div className={`xl:col-span-5 p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
          <div className="flex items-center justify-between">
            <div>
              <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
                Empirical Euro 2024 Percentiles (vs n = {primary.peerPoolSize} {primary.position}s)
              </div>
              <h3 className="font-serif text-lg mt-0.5">{primary.name} vs {compare.name}</h3>
            </div>
            <Crosshair className={`w-4 h-4 ${theme.goldText}`} />
          </div>

          <div className="h-[255px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke={theme.gridStroke} />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: theme.tickColor }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.tooltipBg,
                    borderColor: theme.tooltipBorder,
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Radar name={`${primary.name} (%ile)`} dataKey="primary" stroke="#D4AF6A" fill="#D4AF6A" fillOpacity={0.34} strokeWidth={2.2} />
                <Radar name={`${compare.name} (%ile)`} dataKey="compare" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.18} strokeWidth={1.8} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1 text-xs max-h-[260px] overflow-y-auto pr-1">
            <div className={`grid grid-cols-12 pb-1.5 border-b text-[10px] font-mono uppercase ${theme.divider} ${theme.muted}`}>
              <span className="col-span-5">Real Event KPI</span>
              <span className={`col-span-3 text-right truncate ${theme.goldText}`}>{primary.name.split(' ')[0]}</span>
              <span className="col-span-2 text-right truncate text-sky-400">{compare.name.split(' ')[0]}</span>
              <span className="col-span-2 text-right">{primary.position} Avg</span>
            </div>
            {h2hRows.map((row) => (
              <div key={row.label} className="grid grid-cols-12 py-1.5 border-b border-white/[0.04]">
                <span className={`col-span-5 truncate pr-1 ${theme.mutedStrong}`}>{row.label}</span>
                <span className="col-span-3 text-right font-mono font-semibold">{row.a}</span>
                <span className="col-span-2 text-right font-mono text-sky-400">{row.b}</span>
                <span className={`col-span-2 text-right font-mono ${theme.muted}`}>{row.avg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Full 166-Player UEFA Euro 2024 Tournament Screener */}
      <TournamentScreener
        players={screenerPlayers}
        activeCompareId={compare.id}
        activePrimaryId={primary.id}
        onSendToComparison={handleSendToComparison}
        onInspectFeatured={handleInspectFeatured}
      />

      {/* Physical-to-Tactical Bridge: Position-Specific Core & Supporting Components Required */}
      <div className={`p-6 sm:p-7 rounded-3xl border space-y-5 ${theme.surface}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
              Physical-to-Tactical Demand Bridge · {posSpec.label} ({primary.position})
            </div>
            <h3 className="font-serif text-xl mt-0.5 flex items-center gap-2">
              <Activity className={`w-4 h-4 ${theme.goldText}`} />
              <span>Core Test Battery & Supporting Components Needed for This Role</span>
            </h3>
          </div>
          <button
            onClick={() => navigateTo('testing')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>Open Club S&C Testing Lab</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Core Position Tests */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {corePhysicalTests.map((t) => (
              <div key={t.name} className={`p-4 rounded-2xl border space-y-1.5 ${theme.surfaceElevated}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">{t.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${theme.goldBg}`}>
                    Pro {t.range?.join('–')} {t.unit}
                  </span>
                </div>
                <p className={`text-[11px] leading-relaxed ${theme.mutedStrong}`}>{t.rationale}</p>
              </div>
            ))}
          </div>

          {/* Supporting Physiological Components & FIFA Match GPS */}
          <div className={`lg:col-span-5 p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${theme.surfaceSubtle}`}>
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Supporting Physiological Determinants ({primary.position})
              </div>
              <ul className={`space-y-1.5 text-xs leading-relaxed ${theme.mutedStrong}`}>
                {(posSpec.supportingComponents || []).map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>

            <div className={`pt-3 border-t text-[11px] space-y-1 ${theme.divider}`}>
              <div className="font-mono">
                <span className={theme.muted}>FIFA {primary.position} GPS:</span>{' '}
                <strong>{posSpec.matchGPS.totalDistanceKm.join('–')} km</strong> · HSR{' '}
                <strong className={theme.goldText}>{posSpec.matchGPS.hsrM.join('–')} m</strong> · Sprint{' '}
                <strong>{posSpec.matchGPS.sprintM.join('–')} m</strong>
              </div>
              <div className={`flex items-start gap-1.5 pt-1 ${theme.muted}`}>
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                <span>
                  Scientific Integrity: Clubs do not publish private force-plate/NordBord data for Euro 2024 players; these are peer-reviewed positional requirements, not imputed player scores.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
