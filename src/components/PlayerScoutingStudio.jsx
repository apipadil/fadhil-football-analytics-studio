import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  GitCompare,
  ArrowLeftRight,
  FileText,
  ArrowUpRight,
  ExternalLink,
  Copy,
  Check,
  Printer,
  AlertTriangle,
  HelpCircle,
  Loader2
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import statsbombData from '../data/statsbombEuro2024.json';
import { resolveComparisonPlayer } from '../services/screenerUtils.js';
import {
  ROLE_PRESETS,
  GK_ROLE_PRESETS,
  getRolePresetGroups,
  computeEmpiricalPercentilesAgainstPool,
  computeMetricRankInPool,
  computePositionAveragesFromPool,
  findSimilarPlayers,
  generateScoutingVerdict,
  getRoleFitBreakdown,
  getSampleConfidence,
  inferDefaultRolePreset
} from '../utils/scoutingIntelligence.js';
import { TournamentScreener } from './TournamentScreener';
import { PlayerSearchPicker } from './PlayerSearchPicker';
import {
  NationalKitAvatar,
  RoleFitGaugeRing,
  ScoutingQuadrantScatter
} from './PlayerVisuals';

// Module-level in-memory cache for on-demand per-player Event Pitch JSON files
const EVENT_PITCH_CACHE = new Map();

function buildEventPitchUrl(playerId) {
  const rawBase = import.meta.env.BASE_URL || './';
  const baseUrl = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${baseUrl}data/events/${encodeURIComponent(playerId)}.json`;
}

function RealStatsBombPitch({ eventData, layer, darkMode, accentHex, compareHex }) {
  const [hoveredTip, setHoveredTip] = useState(null);
  const sx = (x) => 20 + (x / 100) * 560;
  const sy = (y) => 20 + (y / 68) * 340;
  const pitchFill = darkMode ? '#0F1513' : '#EEF3EE';
  const pitchStripe = darkMode ? '#121A17' : '#E6EEE6';
  const lineStroke = darkMode ? 'rgba(244,242,236,0.22)' : 'rgba(17,19,24,0.24)';
  const {
    heatmapNorm = [],
    heatmapRaw = [],
    carries = [],
    passes = [],
    pressZones = [],
    shots = [],
    gkActions = [],
    sweeperActions = []
  } = eventData?.pitch || {};
  const avgPos = eventData?.avgPos || { x: 50, y: 34 };
  const isGK = Boolean(eventData?.isGoalkeeper);

  const cellW = 560 / 6;
  const cellH = 340 / 4;
  const zoneColNames = ['Def Box', 'Def 3rd', 'Mid Def', 'Mid Att', 'Att 3rd', 'Final Box'];
  const zoneRowNames = ['Left Wing', 'Left Half-Space', 'Right Half-Space', 'Right Wing'];

  return (
    <div className="space-y-2">
    <svg
      viewBox="0 0 600 380"
      onMouseLeave={() => setHoveredTip(null)}
      className={`w-full h-auto rounded-xs border ${darkMode ? 'border-[#262C3C]' : 'border-[#D5D0C4]'}`}
    >
      <defs>
        <marker id="sbPrimaryArr" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill={accentHex} />
        </marker>
        <marker id="sbPassArr" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill={compareHex} />
        </marker>
      </defs>

      <rect x="0" y="0" width="600" height="380" fill={pitchFill} />
      {/* Subtle Opta editorial turf stripes */}
      {[0, 2, 4, 6, 8].map((idx) => (
        <rect
          key={`stripe-${idx}`}
          x={20 + idx * 56}
          y="20"
          width="56"
          height="340"
          fill={pitchStripe}
          fillOpacity="0.65"
        />
      ))}

      {/* Layer 1: Touch Heatmap */}
      {layer === 'heatmap' &&
        heatmapNorm.map((row, rIdx) =>
          row.map((normVal, cIdx) => {
            const rawCount = heatmapRaw[rIdx][cIdx];
            if (!rawCount) return null;
            const alpha = Math.max(0.08, normVal * 0.48);
            return (
              <g
                key={`${rIdx}-${cIdx}`}
                style={{ cursor: 'crosshair' }}
                onMouseEnter={() =>
                  setHoveredTip(
                    `Touch Zone: ${zoneColNames[cIdx] || `Col ${cIdx + 1}`} · ${zoneRowNames[rIdx] || `Row ${rIdx + 1}`} — ${rawCount} events (${Math.round(normVal * 100)}% of peak cell)`
                  )
                }
              >
                <rect
                  x={20 + cIdx * cellW + 1.5}
                  y={20 + rIdx * cellH + 1.5}
                  width={cellW - 3}
                  height={cellH - 3}
                  rx="4"
                  fill={accentHex}
                  fillOpacity={alpha}
                  stroke={accentHex}
                  strokeOpacity={Math.min(0.75, alpha + 0.14)}
                  strokeWidth="0.8"
                />
                <text
                  x={20 + cIdx * cellW + cellW / 2}
                  y={20 + rIdx * cellH + cellH / 2 + 4}
                  textAnchor="middle"
                  fill={darkMode ? '#ECEAE4' : '#14171C'}
                  fontSize="10"
                  fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                  fontWeight="600"
                >
                  {rawCount}
                </text>
              </g>
            );
          })
        )}

      {/* Pitch Lines */}
      <rect x="20" y="20" width="560" height="340" fill="none" stroke={lineStroke} strokeWidth="1.4" />
      <line x1="300" y1="20" x2="300" y2="360" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="300" cy="190" r="46" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="300" cy="190" r="2.2" fill={lineStroke} />
      <rect x="20" y="92" width="90" height="196" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="20" y="142" width="32" height="96" fill="none" stroke={lineStroke} strokeWidth="1" />
      <rect x="490" y="92" width="90" height="196" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="548" y="142" width="32" height="96" fill="none" stroke={lineStroke} strokeWidth="1" />

      {/* Half-space guides */}
      <line x1="20" y1={sy(13)} x2="580" y2={sy(13)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />
      <line x1="20" y1={sy(25)} x2="580" y2={sy(25)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />
      <line x1="20" y1={sy(43)} x2="580" y2={sy(43)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />
      <line x1="20" y1={sy(55)} x2="580" y2={sy(55)} stroke={lineStroke} strokeDasharray="3 5" strokeOpacity="0.4" />

      {/* Layer 2: Top xT Carries & Passes */}
      {layer === 'progression' && (
        <g>
          {passes.map((p, i) => (
            <g
              key={`pass-${i}`}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() =>
                setHoveredTip(
                  `Progressive Pass: ${p.label || 'High-value pass'}${typeof p.xt === 'number' ? ` (+${p.xt} xT)` : ''} · (${Math.round(p.x1)},${Math.round(p.y1)}) → (${Math.round(p.x2)},${Math.round(p.y2)})`
                )
              }
            >
              <line
                x1={sx(p.x1)}
                y1={sy(p.y1)}
                x2={sx(p.x2)}
                y2={sy(p.y2)}
                stroke={compareHex}
                strokeWidth="2"
                strokeDasharray="5 3"
                strokeOpacity="0.88"
                markerEnd="url(#sbPassArr)"
              />
              <circle cx={sx(p.x1)} cy={sy(p.y1)} r="3" fill={compareHex} />
            </g>
          ))}
          {(() => {
            const placedLabels = [];
            return carries.map((c, i) => {
              const mx = (sx(c.x1) + sx(c.x2)) / 2;
              const my = (sy(c.y1) + sy(c.y2)) / 2 - 10;
              let labelX = Math.max(85, Math.min(505, mx));
              let labelY = Math.max(36, Math.min(350, my - 6));

              if (i < 2) {
                for (const prev of placedLabels) {
                  if (Math.abs(labelX - prev.x) < 165 && Math.abs(labelY - prev.y) < 20) {
                    labelY = prev.y > 200 ? Math.max(36, prev.y - 22) : Math.min(350, prev.y + 24);
                  }
                }
                placedLabels.push({ x: labelX, y: labelY });
              }

              return (
                <g
                  key={`carry-${i}`}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() =>
                    setHoveredTip(
                      `Ball Carry: ${c.label || 'Progressive carry'} (+${c.xt} xT) · (${Math.round(c.x1)},${Math.round(c.y1)}) → (${Math.round(c.x2)},${Math.round(c.y2)})`
                    )
                  }
                >
                  <path
                    d={`M ${sx(c.x1)} ${sy(c.y1)} Q ${mx} ${my} ${sx(c.x2)} ${sy(c.y2)}`}
                    fill="none"
                    stroke={accentHex}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    markerEnd="url(#sbPrimaryArr)"
                  />
                  <circle cx={sx(c.x1)} cy={sy(c.y1)} r="3.5" fill={accentHex} stroke={darkMode ? '#101514' : '#FFFFFF'} strokeWidth="1.2" />
                  {i < 2 && (
                    <text
                      x={labelX}
                      y={labelY}
                      fill={darkMode ? '#CBEAD9' : '#15593D'}
                      stroke={pitchFill}
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                      paintOrder="stroke"
                      fontSize="8.5"
                      fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {c.label} (+{c.xt} xT)
                    </text>
                  )}
                </g>
              );
            });
          })()}
        </g>
      )}

      {/* Layer 3: Pressure Clusters */}
      {layer === 'pressing' &&
        pressZones.map((z, i) => (
          <g
            key={`press-${i}`}
            style={{ cursor: 'pointer' }}
            onMouseEnter={() =>
              setHoveredTip(`Pressure Cluster: ${z.label} · Center (${Math.round(z.x)}, ${Math.round(z.y)})`)
            }
          >
            <circle
              cx={sx(z.x)}
              cy={sy(z.y)}
              r={z.r * 3.4}
              fill={accentHex}
              fillOpacity="0.16"
              stroke={accentHex}
              strokeWidth="1.4"
              strokeDasharray="4 3"
            />
            <circle cx={sx(z.x)} cy={sy(z.y)} r="4" fill={accentHex} />
            <text
              x={sx(z.x)}
              y={sy(z.y) - z.r * 3.4 - 5}
              fill={darkMode ? '#CBEAD9' : '#15593D'}
              fontSize="9"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
              fontWeight="600"
              textAnchor="middle"
            >
              {z.label}
            </text>
          </g>
        ))}

      {/* Layer 4: Non-Penalty Shot Map */}
      {layer === 'shots' && (
        <g>
          {shots.length === 0 ? (
            <text
              x="300"
              y="195"
              textAnchor="middle"
              fill={darkMode ? '#868F9E' : '#5E6673'}
              fontSize="11.5"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
            >
              0 non-penalty shots logged in UEFA Euro 2024
            </text>
          ) : (
            shots.map((s, i) => {
              const isGoal = s.outcome === 'Goal';
              const isSaved = s.outcome === 'Saved';
              const color = isGoal ? accentHex : isSaved ? compareHex : '#C96A6A';
              const radius = Math.max(5.5, Math.min(18, 4 + s.xg * 28));
              return (
                <g
                  key={`shot-${i}`}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() =>
                    setHoveredTip(
                      `Shot #${i + 1}: ${s.outcome || 'Attempt'} · ${Number(s.xg || 0).toFixed(2)} xG${s.label ? ` · ${s.label}` : ''}`
                    )
                  }
                >
                  <circle
                    cx={sx(s.x)}
                    cy={sy(s.y)}
                    r={radius}
                    fill={color}
                    fillOpacity={isGoal ? 0.45 : 0.22}
                    stroke={color}
                    strokeWidth={isGoal ? 2.2 : 1.4}
                  />
                  {i < 3 && (
                    <text
                      x={sx(s.x) - radius - 4}
                      y={sy(s.y) + 3}
                      textAnchor="end"
                      fill={color}
                      fontSize="8.5"
                      fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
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

      {/* GK Layer 1: Distribution Map (Long vs Short Passes) */}
      {layer === 'distribution' && (
        <g>
          {passes.length === 0 ? (
            <text
              x="300"
              y="195"
              textAnchor="middle"
              fill={darkMode ? '#868F9E' : '#5E6673'}
              fontSize="11.5"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
            >
              0 completed distribution passes logged in UEFA Euro 2024
            </text>
          ) : (
            (() => {
              const placedLabels = [];
              return passes.map((p, i) => {
                const isLong = Boolean(p.isLong);
                const strokeColor = isLong ? accentHex : compareHex;
                const mx = (sx(p.x1) + sx(p.x2)) / 2;
                const my = (sy(p.y1) + sy(p.y2)) / 2 - (isLong ? 12 : 4);
                let labelX = Math.max(95, Math.min(505, mx));
                let labelY = Math.max(36, Math.min(350, my - 6));

                if (isLong && i < 2) {
                  for (const prev of placedLabels) {
                    if (Math.abs(labelX - prev.x) < 175 && Math.abs(labelY - prev.y) < 20) {
                      labelY = prev.y > 200 ? Math.max(36, prev.y - 22) : Math.min(350, prev.y + 24);
                    }
                  }
                  placedLabels.push({ x: labelX, y: labelY });
                }

                return (
                  <g key={`gk-pass-${i}`}>
                    <path
                      d={`M ${sx(p.x1)} ${sy(p.y1)} Q ${mx} ${my} ${sx(p.x2)} ${sy(p.y2)}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={isLong ? 2.2 : 1.7}
                      strokeDasharray={isLong ? undefined : '4 3'}
                      strokeOpacity={isLong ? 0.92 : 0.82}
                      markerEnd={isLong ? 'url(#sbPrimaryArr)' : 'url(#sbPassArr)'}
                    />
                    <circle cx={sx(p.x1)} cy={sy(p.y1)} r="3" fill={strokeColor} />
                    {isLong && i < 2 && (
                      <text
                        x={labelX}
                        y={labelY}
                        fill={darkMode ? '#CBEAD9' : '#15593D'}
                        stroke={pitchFill}
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                        paintOrder="stroke"
                        fontSize="8.5"
                        fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                        fontWeight="600"
                        textAnchor="middle"
                      >
                        {p.label}
                      </text>
                    )}
                  </g>
                );
              });
            })()
          )}
        </g>
      )}

      {/* GK Layer 2: Goalkeeper Box Actions (Saves, Claims, Punches, Conceded) */}
      {layer === 'gkActions' && (
        <g>
          {gkActions.length === 0 ? (
            <text
              x="300"
              y="195"
              textAnchor="middle"
              fill={darkMode ? '#868F9E' : '#5E6673'}
              fontSize="11.5"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
            >
              0 shot-stopping or box claim actions logged in UEFA Euro 2024
            </text>
          ) : (
            gkActions.map((a, i) => {
              const color =
                a.kind === 'save'
                  ? accentHex
                  : a.kind === 'claim'
                    ? compareHex
                    : a.kind === 'punch'
                      ? '#D4A259'
                      : '#E11D48';
              const r = a.kind === 'conceded' ? 7 : a.kind === 'save' ? 6.5 : 5.5;
              return (
                <g key={`gk-act-${i}`}>
                  <circle
                    cx={sx(a.x)}
                    cy={sy(a.y)}
                    r={r}
                    fill={color}
                    fillOpacity={a.kind === 'conceded' ? 0.35 : 0.28}
                    stroke={color}
                    strokeWidth={a.kind === 'conceded' ? 2.1 : 1.5}
                  />
                  {a.kind === 'conceded' && (
                    <path
                      d={`M ${sx(a.x) - 3} ${sy(a.y) - 3} L ${sx(a.x) + 3} ${sy(a.y) + 3} M ${sx(a.x) + 3} ${sy(a.y) - 3} L ${sx(a.x) - 3} ${sy(a.y) + 3}`}
                      stroke={color}
                      strokeWidth="1.6"
                    />
                  )}
                </g>
              );
            })
          )}
          {gkActions.length > 0 && (
            <text
              x="124"
              y="40"
              fill={darkMode ? '#CBEAD9' : '#15593D'}
              fontSize="9"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
              fontWeight="600"
            >
              {gkActions.filter((a) => a.kind === 'save').length} Saves · {gkActions.filter((a) => a.kind === 'claim' || a.kind === 'punch').length} Claims/Punches · {gkActions.filter((a) => a.kind === 'conceded').length} Conceded
            </text>
          )}
        </g>
      )}

      {/* GK Layer 3: Sweeper Actions (Outside Penalty Box) */}
      {layer === 'sweeper' && (
        <g>
          {sweeperActions.length === 0 ? (
            <text
              x="300"
              y="195"
              textAnchor="middle"
              fill={darkMode ? '#868F9E' : '#5E6673'}
              fontSize="11.5"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
            >
              0 outside-box sweeper actions logged in UEFA Euro 2024
            </text>
          ) : (
            sweeperActions.map((s, i) => (
              <g key={`gk-swp-${i}`}>
                <circle
                  cx={sx(s.x)}
                  cy={sy(s.y)}
                  r="11"
                  fill={accentHex}
                  fillOpacity="0.16"
                  stroke={accentHex}
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
                <circle cx={sx(s.x)} cy={sy(s.y)} r="4" fill={accentHex} />
                {i < 3 && (
                  <text
                    x={Math.min(500, sx(s.x) + 14)}
                    y={Math.max(36, Math.min(350, sy(s.y) + 3 + (i === 1 ? 10 : 0)))}
                    fill={darkMode ? '#CBEAD9' : '#15593D'}
                    stroke={pitchFill}
                    strokeWidth="3"
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    fontSize="8.5"
                    fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                    fontWeight="600"
                  >
                    {s.label}
                  </text>
                )}
              </g>
            ))
          )}
        </g>
      )}

      {/* Mean Event Anchor */}
      <g>
        <circle
          cx={sx(avgPos.x)}
          cy={sy(avgPos.y)}
          r="10.5"
          fill={darkMode ? '#14181F' : '#FFFFFF'}
          stroke={accentHex}
          strokeWidth="1.6"
        />
        <text
          x={sx(avgPos.x)}
          y={sy(avgPos.y) + 3}
          textAnchor="middle"
          fill={darkMode ? '#ECEAE4' : '#14171C'}
          fontSize="8"
          fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
          fontWeight="700"
        >
          AVG
        </text>
      </g>

      <text
        x="576"
        y="374"
        textAnchor="end"
        fill={darkMode ? '#7B8496' : '#646C7A'}
        fontSize="8.5"
        fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
      >
        HUDL STATSBOMB OPEN DATA · UEFA EURO 2024 · {isGK ? 'GOALKEEPER DEFENDS LEFT · DISTRIBUTION →' : 'ATTACK →'}
      </text>
    </svg>

    <div
      className={`px-3 py-1.5 border text-[11px] font-mono flex items-center justify-between gap-2 ${
        darkMode
          ? 'bg-[#12161E] border-[#262C3C] text-[#D8DDE6]'
          : 'bg-[#F8F6F0] border-[#D5D0C4] text-[#262B36]'
      }`}
    >
      <span className="truncate">
        {hoveredTip || 'Interactive Pitch: Hover any zone, carry, pass, pressure cluster, or shot marker to inspect telemetry.'}
      </span>
      <span className="text-[10px] uppercase tracking-wider text-[#E11D48] shrink-0">
        {hoveredTip ? 'LIVE INSPECT' : 'HOVER'}
      </span>
    </div>
    </div>
  );
}

export function PlayerScoutingStudio() {
  const {
    theme,
    darkMode,
    navigateTo,
    showToast,
    selectedAthleteId,
    setSelectedAthleteId
  } = usePerformance();
  const realPlayers = statsbombData.players;
  const screenerPlayers = statsbombData.screenerPlayers || [];
  const goalkeepers = statsbombData.goalkeepers || [];
  const allPlayers = useMemo(
    () => (screenerPlayers.length ? [...screenerPlayers, ...goalkeepers] : realPlayers),
    [screenerPlayers, goalkeepers, realPlayers]
  );
  const meta = statsbombData.metadata;
  const comparisonTopRef = useRef(null);

  const defaultPrimaryId = realPlayers[6]?.id || allPlayers[0]?.id;
  const defaultCompareId = realPlayers[7]?.id || allPlayers[1]?.id;

  const initialPrimaryId = useMemo(() => {
    const resolved = resolveComparisonPlayer(selectedAthleteId, realPlayers, screenerPlayers, goalkeepers);
    return resolved?.id || defaultPrimaryId;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [primaryId, setPrimaryId] = useState(initialPrimaryId);
  const [compareId, setCompareId] = useState(defaultCompareId);
  const [pitchLayer, setPitchLayer] = useState('progression');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [verdictRoleId, setVerdictRoleId] = useState(null);
  const [similarScope, setSimilarScope] = useState('same'); // 'same' | 'adjacent'
  const [compareViz, setCompareViz] = useState('bars'); // 'bars' (Opta bars) | 'radar'
  const [showGlossary, setShowGlossary] = useState(false);

  const [eventPitchState, setEventPitchState] = useState(() => {
    const cached = EVENT_PITCH_CACHE.get(defaultPrimaryId) || null;
    return {
      data: cached,
      loading: !cached,
      error: null
    };
  });
  const [eventRetryTick, setEventRetryTick] = useState(0);

  const primary = useMemo(
    () => resolveComparisonPlayer(primaryId, realPlayers, screenerPlayers, goalkeepers) || allPlayers[0],
    [primaryId, realPlayers, screenerPlayers, goalkeepers, allPlayers]
  );
  const isPrimaryGK = primary?.position === 'GK';

  const pickDefaultPeerGK = (excludeId) => {
    const preferred = ['SB-11748', 'SB-3761', 'SB-102371', 'SB-3468'];
    for (const id of preferred) {
      if (id !== excludeId && goalkeepers.some((g) => g.id === id)) return id;
    }
    return goalkeepers.find((g) => g.id !== excludeId)?.id || excludeId;
  };

  useEffect(() => {
    if (!selectedAthleteId || selectedAthleteId === primaryId) return;
    const resolved = resolveComparisonPlayer(selectedAthleteId, realPlayers, screenerPlayers, goalkeepers);
    if (!resolved) return;
    setPrimaryId(resolved.id);
    setVerdictRoleId(null);
  }, [selectedAthleteId, primaryId, realPlayers, screenerPlayers, goalkeepers]);

  useEffect(() => {
    const gkLayers = ['distribution', 'gkActions', 'sweeper', 'heatmap'];
    const outfieldLayers = ['progression', 'heatmap', 'pressing', 'shots'];
    if (isPrimaryGK && !gkLayers.includes(pitchLayer)) {
      setPitchLayer('distribution');
    } else if (!isPrimaryGK && !outfieldLayers.includes(pitchLayer)) {
      setPitchLayer('progression');
    }
  }, [isPrimaryGK, pitchLayer]);

  useEffect(() => {
    const targetId = primary?.id;
    if (!targetId) return undefined;

    const cached = EVENT_PITCH_CACHE.get(targetId);
    if (cached) {
      setEventPitchState({ data: cached, loading: false, error: null });
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setEventPitchState((prev) => ({
      data: prev.data?.id === targetId ? prev.data : null,
      loading: true,
      error: null
    }));

    fetch(buildEventPitchUrl(targetId), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((payload) => {
        if (cancelled) return;
        if (!payload?.pitch) throw new Error('Invalid event pitch payload');
        EVENT_PITCH_CACHE.set(targetId, payload);
        setEventPitchState({ data: payload, loading: false, error: null });
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        setEventPitchState({
          data: null,
          loading: false,
          error: `Unable to load event pitch data for ${primary.name}.`
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [primary?.id, primary?.name, eventRetryTick]);

  const activeEventData = eventPitchState.data?.id === primary.id ? eventPitchState.data : null;

  const compare = useMemo(() => {
    const resolved = resolveComparisonPlayer(compareId, realPlayers, screenerPlayers, goalkeepers);
    if (resolved && (resolved.position === 'GK') === isPrimaryGK) {
      return resolved;
    }
    if (isPrimaryGK) {
      const peerId = pickDefaultPeerGK(primary.id);
      return resolveComparisonPlayer(peerId, realPlayers, screenerPlayers, goalkeepers) || goalkeepers[0] || primary;
    }
    return resolveComparisonPlayer(defaultCompareId, realPlayers, screenerPlayers, goalkeepers) || screenerPlayers[1] || allPlayers[1];
  }, [compareId, realPlayers, screenerPlayers, goalkeepers, isPrimaryGK, primary, defaultCompareId, allPlayers]);

  const activePool = isPrimaryGK ? goalkeepers : screenerPlayers;

  const defaultRolePreset = useMemo(
    () => inferDefaultRolePreset(primary, activePool),
    [primary, activePool]
  );
  const activeVerdictRoleId = verdictRoleId || defaultRolePreset.id;

  const verdict = useMemo(
    () => generateScoutingVerdict(primary, activeVerdictRoleId, activePool),
    [primary, activeVerdictRoleId, activePool]
  );
  const roleBreakdown = useMemo(
    () => getRoleFitBreakdown(primary, activeVerdictRoleId, activePool),
    [primary, activeVerdictRoleId, activePool]
  );
  const similarPlayers = useMemo(
    () => findSimilarPlayers(primary, activePool, 3, { scope: isPrimaryGK ? 'same' : similarScope }),
    [primary, activePool, isPrimaryGK, similarScope]
  );

  const canSwap = compare.id !== primary.id && (compare.position === 'GK') === isPrimaryGK;

  const handleSelectPrimary = (nextId) => {
    const nextPlayer = resolveComparisonPlayer(nextId, realPlayers, screenerPlayers, goalkeepers);
    setPrimaryId(nextId);
    setSelectedAthleteId(nextId);
    setVerdictRoleId(null);
    if (nextPlayer?.position === 'GK') {
      if (compare.position !== 'GK' || compare.id === nextId) {
        setCompareId(pickDefaultPeerGK(nextId));
      }
    } else if (compare.position === 'GK') {
      setCompareId(defaultCompareId === nextId ? defaultPrimaryId : defaultCompareId);
    }
  };

  const handleSelectCompare = (nextId) => {
    const chosen = resolveComparisonPlayer(nextId, realPlayers, screenerPlayers, goalkeepers);
    if (!chosen) {
      setCompareId(nextId);
      return;
    }
    if ((chosen.position === 'GK') !== isPrimaryGK) {
      if (chosen.position === 'GK') {
        const peerId = pickDefaultPeerGK(chosen.id);
        setPrimaryId(peerId);
        setSelectedAthleteId(peerId);
        setCompareId(chosen.id);
        setVerdictRoleId(null);
        const peer = goalkeepers.find((g) => g.id === peerId);
        showToast(`Switched to Goalkeeper comparison: ${peer?.name || 'GK peer'} vs ${chosen.name}.`, 'info');
      } else {
        const nextPrimaryId = defaultPrimaryId === chosen.id ? defaultCompareId : defaultPrimaryId;
        setPrimaryId(nextPrimaryId);
        setSelectedAthleteId(nextPrimaryId);
        setCompareId(chosen.id);
        setVerdictRoleId(null);
        showToast(`Switched to Outfield comparison with ${chosen.name} (${chosen.team}, ${chosen.position}).`, 'info');
      }
      return;
    }
    setCompareId(nextId);
  };

  const handleSwapPlayers = () => {
    if (!canSwap) return;
    const prevPrimary = primary.id;
    setPrimaryId(compare.id);
    setSelectedAthleteId(compare.id);
    setCompareId(prevPrimary);
    setVerdictRoleId(null);
    showToast(`Swapped Target (A) and Comparison (B): ${compare.name} vs ${primary.name}.`, 'info');
  };

  const handleCopySummary = async () => {
    const text = verdict.summaryText;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedSummary(true);
      showToast(`Copied scouting summary for ${primary.name}.`, 'success');
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      showToast('Clipboard blocked by browser; export .md report instead.', 'info');
    }
  };

  const primaryPosCohort = useMemo(
    () =>
      isPrimaryGK
        ? goalkeepers.filter((g) => g.qualifiedMinutes)
        : screenerPlayers.filter((p) => p.position === primary.position),
    [isPrimaryGK, goalkeepers, screenerPlayers, primary.position]
  );
  const poolPosAvg = useMemo(
    () => (isPrimaryGK ? statsbombData.gkAverages || {} : computePositionAveragesFromPool(screenerPlayers, primary.position)),
    [isPrimaryGK, screenerPlayers, primary.position]
  );
  const posAvg = useMemo(
    () =>
      isPrimaryGK
        ? statsbombData.gkAverages || {}
        : {
            ...(statsbombData.positionAverages[primary.position] || statsbombData.positionAverages.CM),
            ...poolPosAvg
          },
    [isPrimaryGK, primary.position, poolPosAvg]
  );
  const isCrossPosition = compare.position !== primary.position;

  const handleSendToComparison = (playerId) => {
    const chosen = resolveComparisonPlayer(playerId, realPlayers, screenerPlayers, goalkeepers);
    if (!chosen) return;
    if ((chosen.position === 'GK') !== isPrimaryGK) {
      if (chosen.position === 'GK') {
        const peerId = pickDefaultPeerGK(chosen.id);
        setPrimaryId(chosen.id);
        setSelectedAthleteId(chosen.id);
        setCompareId(peerId);
        setVerdictRoleId(null);
        const peer = goalkeepers.find((g) => g.id === peerId);
        showToast(`Switched to Goalkeeper view: ${chosen.name} vs ${peer?.name || 'GK peer'}.`, 'info');
      } else {
        const nextPrimaryId = defaultPrimaryId === chosen.id ? defaultCompareId : defaultPrimaryId;
        setPrimaryId(nextPrimaryId);
        setSelectedAthleteId(nextPrimaryId);
        setCompareId(chosen.id);
        setVerdictRoleId(null);
        showToast(`Switched to Outfield view with ${chosen.name} (${chosen.team}, ${chosen.position}).`, 'info');
      }
    } else {
      setCompareId(playerId);
      showToast(`Comparing ${primary.name} vs ${chosen.name} (${chosen.team}, ${chosen.position}).`, 'info');
    }
    comparisonTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInspectFeatured = (playerId) => {
    handleSelectPrimary(playerId);
    comparisonTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const radarData = useMemo(() => {
    const axisKeys = primary.radar.map((a) => a.key);
    // When comparing across positions (e.g. W vs CM), benchmark Player B empirically against
    // Player A's positional cohort so the radar stays apples-to-apples instead of mixing scales.
    const compareCohortPcts =
      isCrossPosition && primaryPosCohort.length > 0 && compare.metrics
        ? computeEmpiricalPercentilesAgainstPool(compare, primaryPosCohort, axisKeys)
        : compare.percentiles || {};

    return primary.radar.map((axis) => {
      const compPct = compareCohortPcts?.[axis.key];
      const compAxis = !isCrossPosition ? compare.radar?.find((r) => r.key === axis.key) : null;
      const compVal =
        typeof compPct === 'number'
          ? compPct
          : compAxis
            ? compAxis.percentile
            : 50;
      const primaryRank = computeMetricRankInPool(primary, primaryPosCohort, axis.key);
      const compareRank = computeMetricRankInPool(compare, primaryPosCohort, axis.key);
      return {
        metric: axis.metric,
        primary: axis.percentile,
        compare: compVal,
        primaryRank,
        compareRank,
        median: 50
      };
    });
  }, [primary, compare, isCrossPosition, primaryPosCohort]);

  const handleExportDossier = () => {
    const fmtSign = (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}`;
    const profileLines = isPrimaryGK
      ? [
          `## Goalkeeper Event Profile (vs Euro 2024 GK Qualified Avg · n = ${primaryPosCohort.length})`,
          `- Saves / Shots on Target Faced: ${primary.metrics.saves} / ${primary.metrics.shotsOnTargetFaced} (Save %: ${primary.metrics.savePct.toFixed(1)}% · GK Avg: ${(posAvg.savePct ?? 0).toFixed(1)}%)`,
          `- Goals Conceded vs Pre-Shot xG Faced: ${primary.metrics.goalsConceded} vs ${primary.metrics.xgFaced.toFixed(2)} xG (xG Prevented: ${fmtSign(primary.metrics.xgPrevented)} · ${fmtSign(primary.metrics.xgPreventedPer90)}/90)`,
          `- Command of Area: ${primary.metrics.claimsPunches} Claims/Punches (${primary.metrics.claimsPunchesPer90.toFixed(2)}/90) · ${primary.metrics.sweeperActions} Sweeper Actions (${primary.metrics.sweeperActionsPer90.toFixed(2)}/90) · ${primary.metrics.recoveries} Recoveries (${primary.metrics.recoveriesPer90.toFixed(2)}/90)`,
          `- Distribution: Pass Completion ${primary.metrics.passPct.toFixed(1)}% · Long Pass Accuracy (≥30yd) ${primary.metrics.longPassPct.toFixed(1)}% · Passes Attempted/90 ${primary.metrics.passesPer90.toFixed(1)}`
        ]
      : [
          `## Per-90 Event Profile (vs Euro 2024 ${primary.position} Avg)`,
          `- Expected Threat (xT/90): ${primary.metrics.xTPer90} (Pos Avg: ${posAvg.xTPer90})`,
          `- Progressive Passes/90: ${primary.metrics.progPassesPer90} (Pos Avg: ${posAvg.progPassesPer90})`,
          `- Progressive Carries/90: ${primary.metrics.progCarriesPer90} (Pos Avg: ${posAvg.progCarriesPer90})`,
          `- Box Entries/90: ${primary.metrics.boxEntriesPer90} (Pos Avg: ${posAvg.boxEntriesPer90})`,
          `- Non-Penalty xG/90: ${primary.metrics.npXGPer90} | Goals: ${primary.totals.goals} | Total npXG: ${primary.totals.npXG}`,
          `- Expected Assists (xA/90): ${primary.metrics.xAPer90} (Total xA: ${primary.totals.xA})`,
          `- Pass Completion: ${primary.metrics.passPct}% | Under-Pressure Pass Retention: ${primary.metrics.pressResistPct}%`,
          `- Pressures/90: ${primary.metrics.pressuresPer90} | Counter-Pressures/90: ${primary.metrics.counterpressPer90}`,
          `- Tackles + Interceptions + Recoveries / 90: ${primary.metrics.defActionsPer90}`
        ];

    const md = [
      `# Football Scouting Report — ${primary.name} (${primary.team})`,
      `Competition: ${meta.competition} (Real Public Event Data · ${primary.matches} matches · ${primary.minutes} min)`,
      `Position: ${primary.exactRole} (${primary.position}) | Peer Pool: n = ${primary.peerPoolSize} Euro 2024 ${primary.position} players (≥${meta.minMinutesFilter} min)`,
      `Data Attribution: ${meta.licenseNote} (${meta.repositoryUrl})`,
      '',
      ...profileLines,
      '',
      `## Scouting Verdict (${verdict.rolePreset.label} · ${verdict.roleFitScore}/100 Role Fit)`,
      `- Sample Confidence: ${verdict.sampleConfidence.level} (${verdict.sampleConfidence.minutes} min / ${verdict.sampleConfidence.nineties.toFixed(1)}×90)`,
      ...verdict.strengths.map((s) => `- Strength: ${s}`),
      `- Watch-Out & Risk: ${verdict.watchOut}`,
      `- Tactical Fit: ${verdict.tacticalFit}`,
      '',
      `## Top 3 Similar Euro 2024 Peers (${isPrimaryGK ? 'Euro 2024 Goalkeepers Only' : similarScope === 'same' ? `Same Position: ${primary.position}` : 'Tactically Adjacent Roles'})`,
      ...similarPlayers.map(
        (s) => `- ${s.player.name} (${s.player.team}, ${s.player.position}) · ${s.similarityPct}% Match — ${s.sharedStrength.text}; ${s.biggestDifference.text}`
      )
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${primary.name.replace(/\s+/g, '_')}_Euro2024_Scouting_Report.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported Scouting Report for ${primary.name}.`, 'success');
  };

  const fmtSigned = (v) => (typeof v === 'number' ? `${v >= 0 ? '+' : ''}${v.toFixed(2)}` : '—');
  const h2hRows = isPrimaryGK
    ? [
        { label: 'Minutes (Matches)', a: `${primary.minutes}m (${primary.matches})`, b: `${compare.minutes}m (${compare.matches})`, avg: '≥270m' },
        { label: 'Saves / SoT Faced', a: `${primary.metrics.saves} / ${primary.metrics.shotsOnTargetFaced}`, b: `${compare.metrics.saves} / ${compare.metrics.shotsOnTargetFaced}`, avg: `${(posAvg.savesPer90 ?? 0).toFixed(2)}/90` },
        { label: 'Save %', a: `${primary.metrics.savePct.toFixed(1)}%`, b: `${compare.metrics.savePct.toFixed(1)}%`, avg: `${(posAvg.savePct ?? 0).toFixed(1)}%` },
        { label: 'Goals Conceded', a: `${primary.metrics.goalsConceded}`, b: `${compare.metrics.goalsConceded}`, avg: '—' },
        { label: 'xG Faced (Pre-Shot)', a: primary.metrics.xgFaced.toFixed(2), b: compare.metrics.xgFaced.toFixed(2), avg: '—' },
        { label: 'xG Prevented (xG − GC)', a: fmtSigned(primary.metrics.xgPrevented), b: fmtSigned(compare.metrics.xgPrevented), avg: fmtSigned(posAvg.xgPrevented) },
        { label: 'xG Prevented / 90', a: fmtSigned(primary.metrics.xgPreventedPer90), b: fmtSigned(compare.metrics.xgPreventedPer90), avg: fmtSigned(posAvg.xgPreventedPer90) },
        { label: 'Claims & Punches / 90', a: primary.metrics.claimsPunchesPer90.toFixed(2), b: compare.metrics.claimsPunchesPer90.toFixed(2), avg: (posAvg.claimsPunchesPer90 ?? 0).toFixed(2) },
        { label: 'Sweeper Actions / 90', a: primary.metrics.sweeperActionsPer90.toFixed(2), b: compare.metrics.sweeperActionsPer90.toFixed(2), avg: (posAvg.sweeperActionsPer90 ?? 0).toFixed(2) },
        { label: 'Recoveries / 90', a: primary.metrics.recoveriesPer90.toFixed(2), b: compare.metrics.recoveriesPer90.toFixed(2), avg: (posAvg.recoveriesPer90 ?? 0).toFixed(2) },
        { label: 'Pass Completion %', a: `${primary.metrics.passPct.toFixed(1)}%`, b: `${compare.metrics.passPct.toFixed(1)}%`, avg: `${(posAvg.passPct ?? 0).toFixed(1)}%` },
        { label: 'Long Pass % (≥30yd)', a: `${primary.metrics.longPassPct.toFixed(1)}%`, b: `${compare.metrics.longPassPct.toFixed(1)}%`, avg: `${(posAvg.longPassPct ?? 0).toFixed(1)}%` },
        { label: 'Passes Attempted / 90', a: primary.metrics.passesPer90.toFixed(1), b: compare.metrics.passesPer90.toFixed(1), avg: (posAvg.passesPer90 ?? 0).toFixed(1) }
      ]
    : [
        { label: 'Minutes (Matches)', a: `${primary.minutes}m (${primary.matches})`, b: `${compare.minutes}m (${compare.matches})`, avg: '≥270m' },
        { label: 'Expected Threat (xT/90)', a: primary.metrics.xTPer90.toFixed(3), b: compare.metrics.xTPer90.toFixed(3), avg: posAvg.xTPer90.toFixed(3) },
        { label: 'Progressive Passes/90', a: primary.metrics.progPassesPer90.toFixed(2), b: compare.metrics.progPassesPer90.toFixed(2), avg: posAvg.progPassesPer90.toFixed(2) },
        { label: 'Progressive Carries/90', a: primary.metrics.progCarriesPer90.toFixed(2), b: compare.metrics.progCarriesPer90.toFixed(2), avg: posAvg.progCarriesPer90.toFixed(2) },
        { label: 'Box Entries/90', a: primary.metrics.boxEntriesPer90.toFixed(2), b: compare.metrics.boxEntriesPer90.toFixed(2), avg: posAvg.boxEntriesPer90.toFixed(2) },
        { label: 'Non-Penalty xG/90', a: primary.metrics.npXGPer90.toFixed(2), b: compare.metrics.npXGPer90.toFixed(2), avg: posAvg.npXGPer90.toFixed(2) },
        { label: 'Expected Assists (xA/90)', a: primary.metrics.xAPer90.toFixed(2), b: compare.metrics.xAPer90.toFixed(2), avg: posAvg.xAPer90.toFixed(2) },
        { label: 'Pass Completion %', a: `${primary.metrics.passPct.toFixed(1)}%`, b: `${compare.metrics.passPct.toFixed(1)}%`, avg: `${posAvg.passPct.toFixed(1)}%` },
        { label: 'Under-Pressure Retention', a: `${primary.metrics.pressResistPct.toFixed(1)}%`, b: `${compare.metrics.pressResistPct.toFixed(1)}%`, avg: typeof posAvg.pressResistPct === 'number' ? `${posAvg.pressResistPct.toFixed(1)}%` : '—' },
        { label: 'Pressures/90 (Counter)', a: `${primary.metrics.pressuresPer90.toFixed(1)} (${primary.metrics.counterpressPer90.toFixed(1)})`, b: `${compare.metrics.pressuresPer90.toFixed(1)} (${compare.metrics.counterpressPer90.toFixed(1)})`, avg: posAvg.pressuresPer90.toFixed(1) },
        { label: 'Def. Actions/90 (T+I+R)', a: primary.metrics.defActionsPer90.toFixed(2), b: compare.metrics.defActionsPer90.toFixed(2), avg: posAvg.defActionsPer90.toFixed(2) },
        { label: '1v1 Dribbles Won/90', a: primary.metrics.dribblesWonPer90.toFixed(2), b: compare.metrics.dribblesWonPer90.toFixed(2), avg: typeof posAvg.dribblesWonPer90 === 'number' ? posAvg.dribblesWonPer90.toFixed(2) : '—' }
      ];

  return (
    <div className="space-y-6">
      {/* Editorial Masthead Header */}
      <div className={`pb-5 border-b-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
              <span className="w-2 h-2 bg-[#E11D48] inline-block" />
              UEFA Euro 2024 · Hudl StatsBomb Open Data
            </span>
            <span className={`text-xs font-mono tabular-nums ${theme.muted}`}>
              {meta.matchesProcessed} matches · {meta.totalEventsProcessed.toLocaleString()} events
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl mt-1.5">Player Scouting &amp; Comparison</h2>
          <p className={`text-sm mt-1.5 max-w-2xl ${theme.muted}`}>
            Event-level pitch profiles and isolated empirical rankings across {meta.qualifiedOutfieldPlayers} qualified outfield players and {goalkeepers.length} Euro 2024 goalkeepers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => setShowGlossary((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium transition-colors ${
              showGlossary ? theme.goldBg : `${theme.surface} ${theme.hover}`
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Metric Guide</span>
          </button>
          <a
            href={meta.repositoryUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <span>StatsBomb Source</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={() => window.print()}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print A4 Brief</span>
          </button>
          <button
            onClick={handleExportDossier}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xs text-xs font-semibold ${theme.goldButton}`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Report (.md)</span>
          </button>
        </div>
      </div>

      {/* Collapsible Coach Metric Glossary */}
      {showGlossary && (
        <section className={`border border-t-2 border-t-[#E11D48] p-5 space-y-3 no-print ${theme.surface}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="opta-kicker text-[#E11D48]">Coach &amp; Analyst Reference</div>
              <h3 className="font-serif text-lg mt-0.5">How to Read These Metrics</h3>
            </div>
            <button
              type="button"
              onClick={() => setShowGlossary(false)}
              className={`px-2.5 py-1 rounded-xs border text-xs ${theme.surfaceSubtle} ${theme.hover}`}
            >
              Hide
            </button>
          </div>
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t text-xs leading-relaxed ${theme.divider}`}>
            <div>
              <div className="font-mono font-semibold">xT / 90 (Expected Threat)</div>
              <p className={theme.muted}>Measures how much a player&apos;s passes and carries increase their team&apos;s probability of scoring within the next few actions—captures danger even before a shot is taken.</p>
            </div>
            <div>
              <div className="font-mono font-semibold">npXG &amp; xA / 90</div>
              <p className={theme.muted}>Non-Penalty Expected Goals (quality of open-play/set-piece shots) and Expected Assists (quality of chances created for teammates), normalized per 90 minutes.</p>
            </div>
            <div>
              <div className="font-mono font-semibold">Press Retention %</div>
              <p className={theme.muted}>Pass completion rate specifically when pressured by an opponent—key indicator of composure in tight midfield or half-space zones.</p>
            </div>
            <div>
              <div className="font-mono font-semibold">Role Fit (0–100)</div>
              <p className={theme.muted}>Weighted composite score benchmarked empirically against Euro 2024 players eligible for that exact tactical role—so out-of-position players are judged on the target role&apos;s true scale.</p>
            </div>
            <div>
              <div className="font-mono font-semibold">Similar Players (% Match)</div>
              <p className={theme.muted}>Computed via standardized per-90 z-distance across the 166-player pool with tactical-line compatibility—preventing cross-position ranking distortions.</p>
            </div>
            <div>
              <div className="font-mono font-semibold">Goalkeeper xG Prevented</div>
              <p className={theme.muted}>Pre-shot StatsBomb xG faced minus goals conceded (excluding post-match penalty shootouts). Goalkeeper ranks are isolated strictly within the Euro 2024 GK cohort.</p>
            </div>
            <div>
              <div className="font-mono font-semibold">Sample Confidence</div>
              <p className={theme.muted}>High (≥495 min / 5.5×90), Medium (360–494 min), Low (270–359 min; &lt;270 min flagged for limited-minute GKs). Always cross-check Low-sample tournament spikes against domestic club minutes.</p>
            </div>
          </div>
        </section>
      )}

      {/* Player A vs Player B Selector (Search + Filter) */}
      <div
        ref={comparisonTopRef}
        className={`p-4 rounded-xs border grid grid-cols-1 md:grid-cols-12 gap-4 items-end scroll-mt-6 ${theme.surface}`}
      >
        <div className="md:col-span-5">
          <PlayerSearchPicker
            players={allPlayers}
            value={primary.id}
            onChange={handleSelectPrimary}
            label={`Primary Target (Event Pitch · ${allPlayers.length} Euro 2024 Pool)`}
            accentHex={theme.accentHex}
            placeholder="Search player, nation, or role..."
            ariaLabel="Primary Target (Event Pitch)"
          />
        </div>

        <div className="md:col-span-2 flex justify-center">
          <button
            type="button"
            onClick={handleSwapPlayers}
            disabled={!canSwap}
            title={canSwap ? 'Swap Player A and Player B' : 'Select two different players to swap'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xs border text-xs font-medium transition-colors ${
              canSwap
                ? `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                : `${theme.surfaceSubtle} opacity-45 cursor-not-allowed ${theme.muted}`
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Swap</span>
          </button>
        </div>

        <div className="md:col-span-5">
          <PlayerSearchPicker
            players={allPlayers}
            value={compare.id}
            onChange={handleSelectCompare}
            label={`Comparison Player (${allPlayers.length} Euro 2024 Pool)`}
            accentHex={theme.compareHex}
            placeholder="Search player, nation, or role..."
            align="right"
            ariaLabel="Comparison Player"
          />
        </div>
      </div>

      {/* Main Workspace: 4-Layer Pitch + Opta Bars / Radar & H2H Ledger */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Pitch + Flat KPI Strip */}
        <div className={`xl:col-span-7 rounded-xs border overflow-hidden flex flex-col justify-between ${theme.surface}`}>
          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <NationalKitAvatar
                  player={primary}
                  size="md"
                  showMiniPitch
                  avgPos={activeEventData?.avgPos}
                />
                <div className="min-w-0">
                  <h3 className="font-serif text-xl truncate">
                    {primary.name} <span className={`font-sans font-normal text-sm ${theme.muted}`}>· {primary.team}</span>
                  </h3>
                  <p className={`text-xs font-mono tabular-nums mt-0.5 ${theme.muted}`}>
                    {primary.exactRole} ({primary.position}) · {primary.matches} matches · {primary.minutes} min
                  </p>
                </div>
              </div>

              <RoleFitGaugeRing
                score={verdict.roleFitScore}
                label={verdict.rolePreset.label}
                confidence={verdict.sampleConfidence}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {(isPrimaryGK
                  ? [
                      { id: 'distribution', label: `Distribution (${activeEventData ? activeEventData.pitch.passes.length : '…'})` },
                      { id: 'gkActions', label: `GK Actions (${activeEventData ? (activeEventData.pitch.gkActions || []).length : '…'})` },
                      { id: 'sweeper', label: `Sweeper (${activeEventData ? (activeEventData.pitch.sweeperActions || []).length : '…'})` },
                      { id: 'heatmap', label: 'Touch Map' }
                    ]
                  : [
                      { id: 'progression', label: 'Carries & Passes' },
                      { id: 'heatmap', label: 'Touch Map' },
                      { id: 'pressing', label: 'Pressures' },
                      { id: 'shots', label: `Shots (${activeEventData ? activeEventData.pitch.shots.length : '…'})` }
                    ]
                ).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setPitchLayer(b.id)}
                    className={`px-2.5 py-1.5 rounded-xs border text-xs font-medium transition-colors ${
                      pitchLayer === b.id ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {activeEventData ? (
              <RealStatsBombPitch
                eventData={activeEventData}
                layer={pitchLayer}
                darkMode={darkMode}
                accentHex={theme.accentHex}
                compareHex={theme.compareHex}
              />
            ) : eventPitchState.error ? (
              <div
                className={`aspect-[600/380] w-full rounded-xs border flex flex-col items-center justify-center gap-3 p-6 text-center ${
                  darkMode ? 'bg-[#0F1513] border-[#262C3C]' : 'bg-[#EEF3EE] border-[#D5D0C4]'
                }`}
              >
                <AlertTriangle className="w-5 h-5 text-[#E11D48]" />
                <p className={`text-xs font-medium ${theme.mutedStrong}`}>{eventPitchState.error}</p>
                <button
                  type="button"
                  onClick={() => setEventRetryTick((t) => t + 1)}
                  className={`px-3 py-1.5 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
                >
                  Retry Load
                </button>
              </div>
            ) : (
              <div
                className={`aspect-[600/380] w-full rounded-xs border flex flex-col items-center justify-center gap-2.5 p-6 ${
                  darkMode ? 'bg-[#0F1513] border-[#262C3C]' : 'bg-[#EEF3EE] border-[#D5D0C4]'
                }`}
              >
                <Loader2 className="w-5 h-5 animate-spin text-[#E11D48]" />
                <span className={`text-xs font-mono ${theme.muted}`}>
                  Loading Event Pitch for {primary.name}…
                </span>
              </div>
            )}

            <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono ${theme.muted}`}>
              {isPrimaryGK ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 inline-block" style={{ backgroundColor: theme.accentHex }} />
                    Long Pass ≥30yd / Saves / Sweeper
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 inline-block border-t border-dashed" style={{ borderColor: theme.compareHex }} />
                    Short Pass / Claims
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full inline-block bg-[#E11D48]" />
                    Conceded
                  </span>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 inline-block" style={{ backgroundColor: theme.accentHex }} />
                    Top xT Carries / Primary Layer
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-0.5 inline-block border-t border-dashed" style={{ borderColor: theme.compareHex }} />
                    Progressive Passes
                  </span>
                </div>
              )}
              <span>105×68m Standardized Pitch</span>
            </div>
          </div>

          {/* Flat 4-Column Divided KPI Strip with Plain-English Subtitles */}
          {isPrimaryGK ? (
            <div className={`grid grid-cols-2 sm:grid-cols-4 border-t divide-y sm:divide-y-0 sm:divide-x ${theme.divider}`}>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>Save %</div>
                <div className={`font-mono text-lg font-bold tabular-nums mt-0.5 ${theme.goldText}`}>
                  {primary.metrics.savePct.toFixed(1)}% ({primary.metrics.saves}/{primary.metrics.shotsOnTargetFaced})
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Shots on target stopped</div>
              </div>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>xG Prevented</div>
                <div className={`font-mono text-lg font-bold tabular-nums mt-0.5 ${primary.metrics.xgPrevented >= 0 ? theme.goldText : 'text-[#E11D48]'}`}>
                  {fmtSigned(primary.metrics.xgPrevented)}
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Goals saved vs {primary.metrics.xgFaced.toFixed(2)} xG</div>
              </div>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>Claims · Sweeper</div>
                <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
                  {primary.metrics.claimsPunches} · {primary.metrics.sweeperActions}
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Box claims · outside-box sweeps</div>
              </div>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>Pass % (Long %)</div>
                <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
                  {primary.metrics.passPct.toFixed(1)}% ({primary.metrics.longPassPct.toFixed(1)}%)
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Distribution accuracy</div>
              </div>
            </div>
          ) : (
            <div className={`grid grid-cols-2 sm:grid-cols-4 border-t divide-y sm:divide-y-0 sm:divide-x ${theme.divider}`}>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>xT / 90</div>
                <div className={`font-mono text-lg font-bold tabular-nums mt-0.5 ${theme.goldText}`}>
                  {primary.metrics.xTPer90.toFixed(3)}
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Ball-progression danger</div>
              </div>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>Open-Play Goals (npXG)</div>
                <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
                  {primary.totals.goals} ({primary.totals.npXG.toFixed(2)})
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Scored vs expected quality</div>
              </div>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>Total xA</div>
                <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
                  {primary.totals.xA.toFixed(2)}
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Chances created for teammates</div>
              </div>
              <div className="px-4 py-3">
                <div className={`text-[11px] font-medium ${theme.mutedStrong}`}>Press Retention</div>
                <div className="font-mono text-lg font-bold tabular-nums mt-0.5">
                  {primary.metrics.pressResistPct.toFixed(1)}%
                </div>
                <div className={`text-[10.5px] mt-0.5 ${theme.muted}`}>Passes kept under pressure</div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Opta Percentile Bars / Radar + H2H Ledger */}
        <div className={`xl:col-span-5 rounded-xs border p-5 space-y-4 ${theme.surface}`}>
          <div className={`pb-3 border-b space-y-2 ${theme.divider}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-serif text-xl">Head-to-Head Comparison</h3>
                <p className={`text-xs font-mono tabular-nums mt-0.5 ${theme.muted}`}>
                  Standardized to Euro 2024 {primary.position} cohort (n = {primary.peerPoolSize})
                </p>
              </div>
              <div className={`inline-flex p-0.5 rounded-xs border shrink-0 no-print ${theme.surfaceSubtle}`}>
                <button
                  type="button"
                  onClick={() => setCompareViz('bars')}
                  className={`px-2 py-1 rounded-xs text-[11px] font-mono transition-colors ${
                    compareViz === 'bars' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  Bars
                </button>
                <button
                  type="button"
                  onClick={() => setCompareViz('radar')}
                  className={`px-2 py-1 rounded-xs text-[11px] font-mono transition-colors ${
                    compareViz === 'radar' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  Radar
                </button>
              </div>
            </div>
            {isCrossPosition && (
              <div
                className={`px-3 py-2 rounded-xs border text-[11px] leading-snug flex items-start gap-2 ${
                  darkMode
                    ? 'bg-[#251E12] border-[#594420] text-[#E6C07B]'
                    : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Cross-position view ({primary.position} vs {compare.position}): {compare.name.split(' ')[0]} is re-ranked directly against the Euro 2024 {primary.position} cohort (n = {primary.peerPoolSize}) so scales remain apples-to-apples.
                </span>
              </div>
            )}
          </div>

          {compareViz === 'bars' ? (
            <div className="space-y-3 py-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: theme.accentHex }}>
                    <span className="w-2.5 h-2.5 inline-block" style={{ backgroundColor: theme.accentHex }} />
                    {primary.name.split(' ')[0]}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: theme.compareHex }}>
                    <span className="w-2.5 h-2.5 inline-block" style={{ backgroundColor: theme.compareHex }} />
                    {compare.name.split(' ')[0]}
                  </span>
                </div>
                <span className={theme.muted}>
                  Rank #1–#{primaryPosCohort.length || primary.peerPoolSize} in {primary.position} (Dashed = Median)
                </span>
              </div>

              <div className="space-y-2.5">
                {radarData.map((row) => (
                  <div key={row.metric} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] tabular-nums">
                      <span className={`font-medium ${theme.mutedStrong}`}>{row.metric}</span>
                      <span className="font-mono">
                        <strong style={{ color: theme.accentHex }}>
                          {row.primaryRank ? `#${row.primaryRank.rank}` : `Top ${Math.max(1, 100 - row.primary)}%`}
                        </strong>
                        <span className={`mx-1 ${theme.muted}`}>vs</span>
                        <strong style={{ color: theme.compareHex }}>
                          {row.compareRank ? `#${row.compareRank.rank}` : `Top ${Math.max(1, 100 - row.compare)}%`}
                        </strong>
                      </span>
                    </div>
                    <div className={`relative space-y-1 py-0.5`}>
                      <div
                        className="absolute top-0 bottom-0 left-1/2 border-l border-dashed z-10 pointer-events-none"
                        style={{ borderColor: darkMode ? 'rgba(244,242,236,0.35)' : 'rgba(17,19,24,0.35)' }}
                      />
                      <div className={`h-2 w-full ${darkMode ? 'bg-[#1F2634]' : 'bg-[#EAE6DC]'}`}>
                        <div className="h-full transition-all" style={{ width: `${row.primary}%`, backgroundColor: theme.accentHex }} />
                      </div>
                      <div className={`h-1.5 w-full ${darkMode ? 'bg-[#1F2634]' : 'bg-[#EAE6DC]'}`}>
                        <div className="h-full transition-all" style={{ width: `${row.compare}%`, backgroundColor: theme.compareHex }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[245px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke={theme.gridStroke} />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10.5, fill: theme.tickColor }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Tooltip
                    formatter={(value, name, props) => {
                      const rankInfo =
                        props?.dataKey === 'primary'
                          ? props?.payload?.primaryRank
                          : props?.payload?.compareRank;
                      return [
                        rankInfo ? `Rank #${rankInfo.rank} of ${rankInfo.total}` : `${value}/100`,
                        name
                      ];
                    }}
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      borderRadius: '4px',
                      fontSize: '12px'
                    }}
                  />
                  <Radar
                    name={`${primary.name} (vs ${primary.position})`}
                    dataKey="primary"
                    stroke={theme.accentHex}
                    fill={theme.accentHex}
                    fillOpacity={0.24}
                    strokeWidth={2}
                  />
                  <Radar
                    name={`${compare.name} (vs ${primary.position})`}
                    dataKey="compare"
                    stroke={theme.compareHex}
                    fill={theme.compareHex}
                    fillOpacity={0.14}
                    strokeWidth={1.8}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="overflow-x-auto max-h-[265px] overflow-y-auto pr-2.5">
            <table className="w-full min-w-[365px] text-xs tabular-nums">
              <thead>
                <tr className={`border-b text-[11px] font-medium ${theme.divider} ${theme.muted}`}>
                  <th className="py-1.5 pr-3 text-left font-medium">Metric</th>
                  <th className={`py-1.5 px-2 text-right font-mono font-semibold whitespace-nowrap ${theme.goldText}`}>
                    {primary.name.split(' ')[0]}
                  </th>
                  <th className="py-1.5 px-2 text-right font-mono font-semibold whitespace-nowrap" style={{ color: theme.compareHex }}>
                    {compare.name.split(' ')[0]}
                  </th>
                  <th className="py-1.5 pl-2 pr-1 text-right font-mono whitespace-nowrap">{primary.position} Avg</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${theme.divider}`}>
                {h2hRows.map((row) => (
                  <tr key={row.label}>
                    <td className={`py-1.5 pr-3 ${theme.mutedStrong}`}>{row.label}</td>
                    <td className="py-1.5 px-2 text-right font-mono font-medium whitespace-nowrap">{row.a}</td>
                    <td className="py-1.5 px-2 text-right font-mono whitespace-nowrap" style={{ color: theme.compareHex }}>
                      {row.b}
                    </td>
                    <td className={`py-1.5 pl-2 pr-1 text-right font-mono whitespace-nowrap ${theme.muted}`}>{row.avg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Scouting Verdict & Top 3 Similar Players */}
      <section className={`rounded-xs border border-t-2 border-t-[#E11D48] overflow-hidden print-keep ${theme.surface}`}>
        <div className={`px-5 py-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${theme.divider}`}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-xl">Scouting Read · {primary.name}</h3>
              <span className={`px-2 py-0.5 rounded-xs border text-[11px] font-mono font-semibold tabular-nums ${theme.tag}`}>
                {verdict.rolePreset.label} · {verdict.roleFitScore}/100
              </span>
              <span className={`text-xs font-mono tabular-nums ${theme.muted}`}>
                {verdict.sampleConfidence.nineties.toFixed(1)} full matches ({verdict.sampleConfidence.level} sample)
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${theme.muted}`}>
              How {primary.name.split(' ')[0]} compares against Euro 2024 {verdict.rolePreset.positions.join('/')} peers — written for coaches, analysts, and general readers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            <select
              value={activeVerdictRoleId}
              onChange={(e) => setVerdictRoleId(e.target.value)}
              aria-label="Test Role Fit Preset"
              className={`px-2.5 py-1.5 rounded-xs border text-xs font-medium outline-none ${theme.input}`}
            >
              {isPrimaryGK
                ? GK_ROLE_PRESETS.map((r) => (
                    <option key={r.id} value={r.id}>
                      GK Role: {r.label}
                    </option>
                  ))
                : getRolePresetGroups(false).map((group) => (
                    <optgroup key={group.position} label={group.label}>
                      {group.presets.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
            </select>
            <button
              onClick={handleCopySummary}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs font-medium shrink-0 transition-colors ${
                copiedSummary ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover}`
              }`}
            >
              {copiedSummary ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSummary ? 'Copied' : 'Copy Summary'}</span>
            </button>
          </div>
        </div>

        {/* Plain-English Editorial Lead (The Athletic Style) */}
        <div className={`px-5 py-4 border-b ${theme.divider} ${theme.surfaceSubtle}`}>
          <div className="opta-kicker text-[#E11D48] mb-1">In Plain English</div>
          <p className={`font-editorial text-[15.5px] leading-relaxed max-w-4xl ${theme.mutedStrong}`}>
            {verdict.plainSummary}
          </p>
        </div>

        {/* Transparent Role Fit Score Formula Breakdown */}
        {roleBreakdown && roleBreakdown.rows.length > 0 && (
          <div className={`px-5 py-3.5 border-b space-y-2.5 ${theme.divider}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <span className="uppercase tracking-wider font-semibold text-[#E11D48]">
                How {roleBreakdown.finalScore}/100 Is Calculated · Empirical Rank vs Euro 2024 {roleBreakdown.preset.positions.join('/')} Cohort (n = {roleBreakdown.cohortSize})
              </span>
              {roleBreakdown.compatFactor < 1 && (
                <span className="px-1.5 py-0.5 border border-[#E11D48]/50 text-[#E11D48] text-[10px]">
                  Out-of-Position Factor ×{roleBreakdown.compatFactor.toFixed(2)} (Raw {roleBreakdown.rawScore} → {roleBreakdown.finalScore})
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {roleBreakdown.rows.map((r) => (
                <div key={r.key} className={`p-2.5 border space-y-1.5 ${theme.surfaceSubtle}`}>
                  <div className="flex items-center justify-between gap-1 text-[10px] font-mono">
                    <span className="font-semibold truncate">{r.short}</span>
                    <span className={theme.muted}>w:{r.weightPct}%</span>
                  </div>
                  <div className="flex items-baseline justify-between font-mono tabular-nums">
                    <span className="text-sm font-bold">{r.formattedRaw}</span>
                    <span className="text-[10px] font-semibold" style={{ color: r.percentile >= 70 ? '#1E8E5A' : r.percentile >= 45 ? '#D4A259' : '#E11D48' }}>
                      {r.percentile}/100
                    </span>
                  </div>
                  <div className={`h-1 w-full ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}>
                    <div
                      className="h-full"
                      style={{
                        width: `${r.percentile}%`,
                        backgroundColor: r.percentile >= 70 ? '#1E8E5A' : r.percentile >= 45 ? '#D4A259' : '#E11D48'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${theme.divider}`}>
          <div className="p-5 space-y-2">
            <div className={`text-xs font-mono font-semibold ${theme.goldText}`}>Key Strengths</div>
            <ul className="space-y-1.5 text-xs leading-relaxed">
              {verdict.strengths.map((item) => (
                <li key={item} className={theme.mutedStrong}>
                  · {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 space-y-2">
            <div className={`text-xs font-mono font-semibold ${darkMode ? 'text-[#D4A259]' : 'text-[#9A6B21]'}`}>
              Watch-Out &amp; Risk
            </div>
            <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>{verdict.watchOut}</p>
          </div>

          <div className="p-5 space-y-2">
            <div className={`text-xs font-mono font-semibold ${theme.mutedStrong}`}>Tactical Fit</div>
            <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>{verdict.tacticalFit}</p>
          </div>
        </div>

        {/* Top 3 Similar Players Strip */}
        <div className={`border-t ${theme.divider}`}>
          <div className={`px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${theme.divider} ${theme.surfaceSubtle}`}>
            <div>
              <span className="text-xs font-semibold">
                {isPrimaryGK
                  ? `Top 3 Similar Goalkeepers in Euro 2024 GK Pool (n = ${primaryPosCohort.length} ≥270m)`
                  : `Top 3 Similar Players in Euro 2024 Pool (n = ${screenerPlayers.length})`}
              </span>
              <span className={`ml-2 text-[11px] font-mono ${theme.muted}`}>
                {isPrimaryGK
                  ? 'Isolated GK-only z-distance · 1-click load to Comparison GK'
                  : 'Standardized per-90 z-distance · 1-click load to Player B'}
              </span>
            </div>
            {!isPrimaryGK && (
              <div className={`inline-flex p-0.5 rounded-xs border no-print ${theme.surface}`}>
                <button
                  onClick={() => setSimilarScope('same')}
                  className={`px-2 py-0.5 rounded-xs text-[11px] font-mono transition-colors ${
                    similarScope === 'same' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  Same Pos ({primary.position})
                </button>
                <button
                  onClick={() => setSimilarScope('adjacent')}
                  className={`px-2 py-0.5 rounded-xs text-[11px] font-mono transition-colors ${
                    similarScope === 'adjacent' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  Adjacent Roles (Cross-Pos)
                </button>
              </div>
            )}
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${theme.divider}`}>
            {similarPlayers.map((sim) => {
              const isActiveCompare = sim.player.id === compare.id;
              const simConf = getSampleConfidence(sim.player.minutes);
              return (
                <div key={sim.player.id} className="p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <NationalKitAvatar player={sim.player} size="sm" />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{sim.player.name}</div>
                          <div className={`text-[11px] ${theme.muted}`}>
                            {sim.player.team} · {sim.player.exactRole} ({sim.player.position})
                          </div>
                        </div>
                      </div>
                      <span className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${theme.goldText}`}>
                        {sim.similarityPct}% Match
                      </span>
                    </div>

                    <div className={`text-[11px] font-mono tabular-nums ${theme.muted}`}>
                      {sim.player.minutes} min · {simConf.shortLabel} ({simConf.nineties.toFixed(1)}×90)
                    </div>

                    <div className="space-y-1 text-xs leading-snug">
                      <p className={theme.mutedStrong}>
                        <span className={`font-mono text-[11px] ${theme.goldText}`}>Shared:</span> {sim.sharedStrength.text}
                      </p>
                      <p className={theme.muted}>
                        <span className="font-mono text-[11px]">Diff:</span> {sim.biggestDifference.text}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 flex justify-end no-print">
                    <button
                      onClick={() => handleSendToComparison(sim.player.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xs border text-xs font-medium transition-colors ${
                        isActiveCompare
                          ? 'border-[#5E90D8]/60 text-[#5E90D8] bg-[#5E90D8]/10'
                          : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                      }`}
                    >
                      <GitCompare className="w-3 h-3" />
                      <span>{isActiveCompare ? 'Active in Player B' : 'Compare'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Scouting Quadrant Scatter Plot */}
      <div className="no-print">
        <ScoutingQuadrantScatter
          pool={activePool}
          primary={primary}
          compare={compare}
          isGK={isPrimaryGK}
          onSelectPlayer={handleSelectPrimary}
        />
      </div>

      {/* Full 166-Outfield + 29-Goalkeeper Euro 2024 Screener */}
      <div className="no-print">
        <TournamentScreener
          players={screenerPlayers}
          goalkeepers={goalkeepers}
          activeCompareId={compare.id}
          activePrimaryId={primary.id}
          onSendToComparison={handleSendToComparison}
          onInspectFeatured={handleInspectFeatured}
        />
      </div>

      {/* Cross-Dataset Navigation Strip */}
      <section className={`p-5 rounded-xs border flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print ${theme.surface}`}>
        <div className="space-y-1">
          <div className="text-xs font-semibold">Want Physical Tracking or Your Own Squad Lab Screening?</div>
          <p className={`text-xs ${theme.muted}`}>
            Public Euro 2024 event streams do not include club GPS or force-plate tests. Explore broadcast running speeds in <strong>Physical &amp; Off-Ball</strong> or upload your squad&apos;s CSV in <strong>Coach Lab</strong>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => navigateTo('physical')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-semibold ${theme.goldButton}`}
          >
            <span>Open Physical &amp; Off-Ball</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigateTo('coachlab')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>Open Coach Lab (CSV Import)</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
