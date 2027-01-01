import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell
} from 'recharts';
import { Crosshair, ShieldAlert, ShieldCheck, Activity } from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import playerPortraits from '../data/playerPortraits.json';
import aleaguePortraits from '../data/aleaguePortraits.json';

export function getPlayerPortraitUrl(playerId) {
  return (playerId && (playerPortraits[playerId] || aleaguePortraits[playerId])) || null;
}

/**
 * Euro 2024 National Kit Palette (primary, secondary, text, ISO-3 code).
 * 100% copyright-free bespoke editorial visual identity.
 */
export const NATION_KIT_PALETTE = {
  Spain: { primary: '#C8102E', secondary: '#F1BF00', text: '#FFFFFF', code: 'ESP' },
  England: { primary: '#F8FAFC', secondary: '#1D3557', text: '#111827', code: 'ENG' },
  France: { primary: '#002654', secondary: '#E11D48', text: '#FFFFFF', code: 'FRA' },
  Germany: { primary: '#F8FAFC', secondary: '#111318', text: '#111318', code: 'GER' },
  Netherlands: { primary: '#F36C21', secondary: '#111318', text: '#FFFFFF', code: 'NED' },
  Portugal: { primary: '#B91C1C', secondary: '#046A38', text: '#FFFFFF', code: 'POR' },
  Italy: { primary: '#0055A4', secondary: '#FFFFFF', text: '#FFFFFF', code: 'ITA' },
  Belgium: { primary: '#8B1E2B', secondary: '#FACC15', text: '#FFFFFF', code: 'BEL' },
  Croatia: { primary: '#DC2626', secondary: '#F8FAFC', text: '#FFFFFF', code: 'CRO' },
  Switzerland: { primary: '#D52B1E', secondary: '#FFFFFF', text: '#FFFFFF', code: 'SUI' },
  Austria: { primary: '#C8102E', secondary: '#FFFFFF', text: '#FFFFFF', code: 'AUT' },
  Turkey: { primary: '#E30A17', secondary: '#FFFFFF', text: '#FFFFFF', code: 'TUR' },
  Denmark: { primary: '#C60C30', secondary: '#FFFFFF', text: '#FFFFFF', code: 'DEN' },
  Scotland: { primary: '#00205B', secondary: '#F8FAFC', text: '#FFFFFF', code: 'SCO' },
  Poland: { primary: '#F8FAFC', secondary: '#DC143C', text: '#111318', code: 'POL' },
  Ukraine: { primary: '#005BBB', secondary: '#FFD500', text: '#FFFFFF', code: 'UKR' },
  Slovakia: { primary: '#0B4EA2', secondary: '#EE1C25', text: '#FFFFFF', code: 'SVK' },
  Slovenia: { primary: '#005CE6', secondary: '#F8FAFC', text: '#FFFFFF', code: 'SVN' },
  'Czech Republic': { primary: '#D7141A', secondary: '#11457E', text: '#FFFFFF', code: 'CZE' },
  Hungary: { primary: '#CD2A3E', secondary: '#436F4D', text: '#FFFFFF', code: 'HUN' },
  Romania: { primary: '#FCD116', secondary: '#002B7F', text: '#111318', code: 'ROU' },
  Serbia: { primary: '#C6363C', secondary: '#0C4076', text: '#FFFFFF', code: 'SRB' },
  Albania: { primary: '#E41E20', secondary: '#111318', text: '#FFFFFF', code: 'ALB' },
  Georgia: { primary: '#F8FAFC', secondary: '#DA291C', text: '#111318', code: 'GEO' }
};

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getKitColors(team) {
  return (
    NATION_KIT_PALETTE[team] || {
      primary: '#E11D48',
      secondary: '#1E293B',
      text: '#FFFFFF',
      code: (team || 'LAB').slice(0, 3).toUpperCase()
    }
  );
}

/**
 * Real Player Portrait Avatar (Wikimedia Commons public thumbnails) with
 * National Kit ring & seamless fallback to bespoke SVG National Kit Crest.
 */
export function NationalKitAvatar({ player, size = 'md', showMiniPitch = false, avgPos = null }) {
  const { darkMode } = usePerformance();
  const [imgError, setImgError] = useState(false);
  const kit = getKitColors(player?.team);
  const initials = getInitials(player?.shortName || player?.name);
  const dim = size === 'sm' ? 38 : size === 'lg' ? 58 : 48;
  const portraitUrl = !imgError ? getPlayerPortraitUrl(player?.id) : null;

  React.useEffect(() => {
    setImgError(false);
  }, [player?.id]);

  return (
    <div className="inline-flex items-center gap-2 shrink-0">
      <div
        className="relative shrink-0 select-none"
        style={{ width: dim, height: dim }}
        title={`${player?.name || 'Player'} · ${player?.team || 'FASE Lab'} (${player?.position || '—'})`}
      >
        {portraitUrl ? (
          <div
            className="w-full h-full rounded-full overflow-hidden border-2 relative"
            style={{
              borderColor: kit.primary === '#F8FAFC' ? kit.secondary : kit.primary,
              backgroundColor: darkMode ? '#14181F' : '#E8E5DC'
            }}
          >
            <img
              src={portraitUrl}
              alt={player?.name || 'Player portrait'}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top"
            />
          </div>
        ) : (
          <svg viewBox="0 0 64 64" width={dim} height={dim} className="block">
            <rect
              x="2"
              y="2"
              width="60"
              height="60"
              rx="30"
              fill={kit.primary}
              stroke={darkMode ? 'rgba(244,242,236,0.22)' : 'rgba(17,19,24,0.22)'}
              strokeWidth="2"
            />
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fill={kit.text}
              fontSize="20"
              fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
              fontWeight="700"
              letterSpacing="0.04em"
            >
              {initials}
            </text>
          </svg>
        )}
        <span
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1 py-0 text-[8px] font-mono font-bold leading-tight border"
          style={{
            backgroundColor: kit.primary,
            color: kit.text,
            borderColor: darkMode ? '#14181F' : '#FFFFFF'
          }}
        >
          {kit.code}
        </span>
      </div>

      {showMiniPitch && avgPos && (
        <div
          className={`hidden sm:flex flex-col items-center px-1.5 py-1 border ${
            darkMode ? 'bg-[#0F1513] border-[#262C3C]' : 'bg-[#EEF3EE] border-[#D5D0C4]'
          }`}
          title={`Avg Pitch Position: (${Math.round(avgPos.x)}, ${Math.round(avgPos.y)})`}
        >
          <svg viewBox="0 0 60 38" width="52" height="33" className="block">
            <rect
              x="2"
              y="2"
              width="56"
              height="34"
              fill="none"
              stroke={darkMode ? 'rgba(244,242,236,0.28)' : 'rgba(17,19,24,0.28)'}
              strokeWidth="1"
            />
            <line
              x1="30"
              y1="2"
              x2="30"
              y2="36"
              stroke={darkMode ? 'rgba(244,242,236,0.25)' : 'rgba(17,19,24,0.25)'}
              strokeWidth="0.9"
            />
            <circle
              cx="30"
              cy="19"
              r="5"
              fill="none"
              stroke={darkMode ? 'rgba(244,242,236,0.25)' : 'rgba(17,19,24,0.25)'}
              strokeWidth="0.9"
            />
            <circle
              cx={2 + (Math.max(0, Math.min(100, avgPos.x)) / 100) * 56}
              cy={2 + (Math.max(0, Math.min(68, avgPos.y)) / 68) * 34}
              r="4.2"
              fill="#E11D48"
              fillOpacity="0.28"
            />
            <circle
              cx={2 + (Math.max(0, Math.min(100, avgPos.x)) / 100) * 56}
              cy={2 + (Math.max(0, Math.min(68, avgPos.y)) / 68) * 34}
              r="2.2"
              fill="#E11D48"
            />
          </svg>
          <span className={`text-[8px] font-mono uppercase tracking-wider mt-0.5 ${darkMode ? 'text-[#9BA4B5]' : 'text-[#5C6472]'}`}>
            Avg Zone
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Editorial Telemetry Role Fit Gauge Ring (0-100).
 */
export function RoleFitGaugeRing({ score = 0, label = 'Role Fit', confidence = null }) {
  const { darkMode, theme } = usePerformance();
  const clamped = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;
  const strokeColor = clamped >= 75 ? '#1E8E5A' : clamped >= 55 ? '#D4A259' : '#E11D48';

  return (
    <div className={`inline-flex items-center gap-3 px-3 py-2 border ${theme.surfaceSubtle}`}>
      <div className="relative w-[56px] h-[56px] shrink-0">
        <svg viewBox="0 0 60 60" className="w-full h-full -rotate-90">
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={darkMode ? 'rgba(244,242,236,0.12)' : 'rgba(17,19,24,0.1)'}
            strokeWidth="5"
          />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
            strokeLinecap="butt"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 450ms ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-base font-bold leading-none tabular-nums">{clamped}</span>
          <span className={`text-[8px] font-mono uppercase ${theme.muted}`}>/100</span>
        </div>
      </div>

      <div className="min-w-0">
        <div className="opta-kicker text-[#E11D48] text-[9px]">Role Fit Score</div>
        <div className="text-xs font-semibold truncate max-w-[155px] mt-0.5">{label}</div>
        {confidence && (
          <div className={`text-[10px] font-mono mt-0.5 ${theme.muted}`}>
            Confidence: <span className="font-semibold">{confidence.level}</span> ({confidence.minutes}m)
          </div>
        )}
      </div>
    </div>
  );
}

const OUTFIELD_SCATTER_LENSES = [
  {
    id: 'threat_output',
    label: 'Progression vs Output',
    xLabel: 'Expected Threat (xT / 90)',
    yLabel: 'npXG + xA / 90',
    getX: (p) => Number(p.metrics?.xTPer90 || 0),
    getY: (p) => Number(((p.metrics?.npXGPer90 || 0) + (p.metrics?.xAPer90 || 0)).toFixed(3)),
    topRightTag: 'ELITE DUAL-THREAT',
    bottomRightTag: 'BALL PROGRESSOR'
  },
  {
    id: 'carry_pass',
    label: 'Carry vs Pass Engine',
    xLabel: 'Progressive Carries / 90',
    yLabel: 'Progressive Passes / 90',
    getX: (p) => Number(p.metrics?.progCarriesPer90 || 0),
    getY: (p) => Number(p.metrics?.progPassesPer90 || 0),
    topRightTag: 'HYBRID ENGINE',
    bottomRightTag: 'BALL CARRIER'
  },
  {
    id: 'press_security',
    label: 'Pressing vs Composure',
    xLabel: 'Pressures / 90',
    yLabel: 'Under-Pressure Retention %',
    getX: (p) => Number(p.metrics?.pressuresPer90 || 0),
    getY: (p) => Number(p.metrics?.pressResistPct || 0),
    topRightTag: 'PRESS-RESISTANT WORKHORSE',
    bottomRightTag: 'HIGH-VOLUME PRESSER'
  }
];

const GK_SCATTER_LENS = {
  id: 'gk_stopping',
  label: 'Shot-Stopping vs xG Prevented',
  xLabel: 'Save %',
  yLabel: 'xG Prevented / 90',
  getX: (p) => Number(p.metrics?.savePct || 0),
  getY: (p) => Number(p.metrics?.xgPreventedPer90 || 0),
  topRightTag: 'ELITE SHOT-STOPPER',
  bottomRightTag: 'HIGH SAVE VOLUME'
};

/**
 * Interactive Scouting Quadrant Scatter Plot (166 Outfield / 29 GK Euro 2024).
 * Click any dot to switch Primary Selected Player immediately.
 */
export function ScoutingQuadrantScatter({
  pool = [],
  primary,
  compare,
  isGK = false,
  onSelectPlayer
}) {
  const { theme, darkMode } = usePerformance();
  const [lensId, setLensId] = useState('threat_output');
  const [samePosOnly, setSamePosOnly] = useState(false);

  const lens = useMemo(() => {
    if (isGK) return GK_SCATTER_LENS;
    return OUTFIELD_SCATTER_LENSES.find((l) => l.id === lensId) || OUTFIELD_SCATTER_LENSES[0];
  }, [isGK, lensId]);

  const points = useMemo(() => {
    const filtered =
      !isGK && samePosOnly && primary?.position
        ? pool.filter((p) => p.position === primary.position || p.id === primary.id || p.id === compare?.id)
        : pool;

    return filtered.map((p) => ({
      id: p.id,
      name: p.name,
      shortName: p.shortName || p.name,
      team: p.team,
      position: p.position,
      minutes: p.minutes,
      x: lens.getX(p),
      y: lens.getY(p),
      z: p.id === primary?.id ? 140 : p.id === compare?.id ? 120 : 48,
      role: p.id === primary?.id ? 'primary' : p.id === compare?.id ? 'compare' : 'peer'
    }));
  }, [pool, isGK, samePosOnly, primary, compare, lens]);

  const avgX = useMemo(() => {
    if (!points.length) return 0;
    return Number((points.reduce((s, p) => s + p.x, 0) / points.length).toFixed(3));
  }, [points]);

  const avgY = useMemo(() => {
    if (!points.length) return 0;
    return Number((points.reduce((s, p) => s + p.y, 0) / points.length).toFixed(3));
  }, [points]);

  const gridStroke = darkMode ? 'rgba(244,242,236,0.08)' : 'rgba(17,19,24,0.08)';
  const axisTick = darkMode ? '#9BA4B5' : '#5C6472';

  return (
    <section className={`border p-5 space-y-4 ${theme.surface}`}>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
            <Crosshair className="w-3 h-3" />
            <span>Interactive Scouting Landscape · {points.length} Euro 2024 Players</span>
          </div>
          <h3 className="font-serif text-xl mt-0.5">
            {lens.label} Quadrant
          </h3>
          <p className={`text-xs mt-0.5 ${theme.muted}`}>
            Hover any player dot to inspect metrics. <strong>Click any dot</strong> to switch the active Selected Player immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isGK &&
            OUTFIELD_SCATTER_LENSES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLensId(l.id)}
                className={`px-2.5 py-1.5 rounded-xs border text-xs font-medium transition-colors ${
                  lens.id === l.id ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                }`}
              >
                {l.label}
              </button>
            ))}
          {!isGK && primary?.position && (
            <button
              type="button"
              onClick={() => setSamePosOnly((prev) => !prev)}
              className={`px-2.5 py-1.5 rounded-xs border text-xs font-mono transition-colors ${
                samePosOnly ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover} ${theme.muted}`
              }`}
            >
              {samePosOnly ? `Only ${primary.position}` : 'All Outfield'}
            </button>
          )}
        </div>
      </div>

      {/* Legend Strip */}
      <div className={`flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono ${theme.muted}`}>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: theme.accentHex }} />
            <strong className={theme.mutedStrong}>{primary?.shortName || primary?.name}</strong> (Primary A)
          </span>
          {compare && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: theme.compareHex }} />
              <strong className={theme.mutedStrong}>{compare.shortName || compare.name}</strong> (Compare B)
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: darkMode ? 'rgba(244,242,236,0.35)' : 'rgba(17,19,24,0.28)' }}
            />
            Euro 2024 Cohort (Click to Select)
          </span>
        </div>
        <span className="text-[10px] uppercase tracking-wider text-[#E11D48]">
          Top-Right: {lens.topRightTag}
        </span>
      </div>

      <div className="h-[310px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 14, right: 20, bottom: 26, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
            <XAxis
              type="number"
              dataKey="x"
              name={lens.xLabel}
              tick={{ fill: axisTick, fontSize: 10, fontFamily: 'Barlow Semi Condensed, IBM Plex Sans, sans-serif' }}
              stroke={gridStroke}
              label={{
                value: lens.xLabel,
                position: 'insideBottom',
                offset: -14,
                fill: axisTick,
                fontSize: 11,
                fontFamily: 'Barlow Semi Condensed, IBM Plex Sans, sans-serif'
              }}
            />
            <YAxis
              type="number"
              dataKey="y"
              name={lens.yLabel}
              tick={{ fill: axisTick, fontSize: 10, fontFamily: 'Barlow Semi Condensed, IBM Plex Sans, sans-serif' }}
              stroke={gridStroke}
              label={{
                value: lens.yLabel,
                angle: -90,
                position: 'insideLeft',
                offset: 4,
                style: { textAnchor: 'middle', fill: axisTick, fontSize: 11 }
              }}
            />
            <ZAxis type="number" dataKey="z" range={[36, 170]} />
            <ReferenceLine
              x={avgX}
              stroke={darkMode ? 'rgba(244,242,236,0.28)' : 'rgba(17,19,24,0.26)'}
              strokeDasharray="4 4"
            />
            <ReferenceLine
              y={avgY}
              stroke={darkMode ? 'rgba(244,242,236,0.28)' : 'rgba(17,19,24,0.26)'}
              strokeDasharray="4 4"
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: '#E11D48' }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0].payload;
                return (
                  <div
                    className={`px-3 py-2 border shadow-sm text-xs space-y-1 ${
                      darkMode ? 'bg-[#14181F] border-[#2C3344] text-[#F4F2EC]' : 'bg-white border-[#D5D0C4] text-[#111318]'
                    }`}
                  >
                    <div className="font-semibold flex items-center gap-1.5">
                      <span>{d.name}</span>
                      <span className="font-mono text-[10px] px-1 py-0.5 bg-[#E11D48]/15 text-[#E11D48]">
                        {d.position}
                      </span>
                    </div>
                    <div className={`text-[11px] ${theme.muted}`}>
                      {d.team} · {d.minutes} min
                    </div>
                    <div className="font-mono text-[11px] pt-1 border-t border-black/10 dark:border-white/10 space-y-0.5 tabular-nums">
                      <div>{lens.xLabel}: <strong>{d.x}</strong></div>
                      <div>{lens.yLabel}: <strong>{d.y}</strong></div>
                    </div>
                    <div className="text-[10px] font-mono text-[#E11D48] pt-0.5">
                      Click dot to load profile →
                    </div>
                  </div>
                );
              }}
            />
            <Scatter
              data={points}
              onClick={(node) => {
                const targetId = node?.id || node?.payload?.id;
                if (targetId && onSelectPlayer) onSelectPlayer(targetId);
              }}
              style={{ cursor: 'pointer' }}
            >
              {points.map((entry) => {
                const isPrimary = entry.role === 'primary';
                const isCompare = entry.role === 'compare';
                return (
                  <Cell
                    key={entry.id}
                    fill={
                      isPrimary
                        ? theme.accentHex
                        : isCompare
                          ? theme.compareHex
                          : darkMode
                            ? 'rgba(244,242,236,0.34)'
                            : 'rgba(17,19,24,0.26)'
                    }
                    stroke={
                      isPrimary || isCompare
                        ? darkMode
                          ? '#F4F2EC'
                          : '#111318'
                        : 'transparent'
                    }
                    strokeWidth={isPrimary ? 2.2 : isCompare ? 1.8 : 0}
                  />
                );
              })}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

const CLINICAL_SCENARIOS = [
  {
    id: 'balanced',
    label: '<10% Balanced',
    asymPct: 4.8,
    leftN: 398,
    rightN: 418,
    status: 'Balanced · Normal Training Load',
    note: 'Symmetry within standard sports science tolerance (<10%). Proceed with planned sprint & eccentric progression.'
  },
  {
    id: 'monitor',
    label: '10–15% Monitor',
    asymPct: 12.4,
    leftN: 360,
    rightN: 411,
    status: 'Monitor · Unilateral Volume Check',
    note: 'Moderate deficit (10–15%). Verify warm-up standardization, review recent HSR/sprint spikes, and add targeted unilateral eccentric work.'
  },
  {
    id: 'flag',
    label: '>15% Clinical Flag',
    asymPct: 18.6,
    leftN: 332,
    rightN: 408,
    status: 'Flagged · Load Review & Physio Screen',
    note: 'Exceeds >15% non-diagnostic coaching threshold. Flag for load modification and club physiotherapy screening if accompanied by soreness.'
  }
];

/**
 * Interactive Lower-Body Posterior Biomechanical Telemetry SVG for Coach Lab.
 * Uses real uploaded NordBord records when present, or acts as an interactive
 * clinical threshold explorer before upload (strictly labeled, zero dummy athlete logs).
 */
export function BiomechanicalHamstringDiagram({ nordbordRecords = [] }) {
  const { theme, darkMode } = usePerformance();
  const [selectedAthlete, setSelectedAthlete] = useState('');
  const [scenarioId, setScenarioId] = useState('balanced');

  // Latest real record per athlete
  const latestPerAthlete = useMemo(() => {
    const map = new Map();
    [...nordbordRecords]
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((r) => map.set(r.athlete_id, r));
    return Array.from(map.values());
  }, [nordbordRecords]);

  const hasReal = latestPerAthlete.length > 0;
  const activeReal = useMemo(() => {
    if (!hasReal) return null;
    return latestPerAthlete.find((r) => r.athlete_id === selectedAthlete) || latestPerAthlete[0];
  }, [hasReal, latestPerAthlete, selectedAthlete]);

  const activeScenario = useMemo(
    () => CLINICAL_SCENARIOS.find((s) => s.id === scenarioId) || CLINICAL_SCENARIOS[0],
    [scenarioId]
  );

  const leftN = hasReal ? Number(activeReal.left_n) : activeScenario.leftN;
  const rightN = hasReal ? Number(activeReal.right_n) : activeScenario.rightN;
  const maxN = Math.max(leftN, rightN, 1);
  const asymPct = hasReal ? Number(((Math.abs(leftN - rightN) / maxN) * 100).toFixed(1)) : activeScenario.asymPct;
  const weakerSide = leftN < rightN ? 'L' : rightN < leftN ? 'R' : 'EVEN';

  const statusTone =
    asymPct > 15
      ? { color: '#E11D48', label: 'Flagged (>15%)' }
      : asymPct >= 10
        ? { color: '#D4A259', label: 'Monitor (10–15%)' }
        : { color: '#1E8E5A', label: 'Balanced (<10%)' };

  const leftColor = weakerSide === 'L' ? statusTone.color : '#1E8E5A';
  const rightColor = weakerSide === 'R' ? statusTone.color : '#1E8E5A';
  const silhouetteStroke = darkMode ? 'rgba(244,242,236,0.28)' : 'rgba(17,19,24,0.28)';
  const silhouetteFill = darkMode ? '#141922' : '#ECE9E1';

  return (
    <section className={`border p-5 ${theme.surface}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Left: Interactive Posterior Lower-Body SVG */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div
            className={`w-full max-w-[270px] border p-3 ${
              darkMode ? 'bg-[#0F131A] border-[#262C3C]' : 'bg-[#F8F6F0] border-[#D5D0C4]'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider mb-1">
              <span className={theme.muted}>Posterior View · NordBord</span>
              <span style={{ color: statusTone.color }} className="font-semibold">
                {asymPct.toFixed(1)}% Asym
              </span>
            </div>

            <svg viewBox="0 0 220 220" className="w-full h-auto block">
              {/* Telemetry Grid */}
              <line x1="110" y1="10" x2="110" y2="210" stroke={silhouetteStroke} strokeDasharray="3 4" strokeOpacity="0.5" />
              <line x1="20" y1="110" x2="200" y2="110" stroke={silhouetteStroke} strokeDasharray="3 4" strokeOpacity="0.35" />

              {/* Pelvis / Glute Base */}
              <path
                d="M 68 24 Q 110 14 152 24 L 158 64 Q 110 72 62 64 Z"
                fill={silhouetteFill}
                stroke={silhouetteStroke}
                strokeWidth="1.4"
              />

              {/* Left Thigh / Hamstring Group */}
              <path
                d="M 64 66 L 104 68 L 100 134 L 70 134 Z"
                fill={leftColor}
                fillOpacity="0.26"
                stroke={leftColor}
                strokeWidth="2"
              />
              {/* Left Calf */}
              <path
                d="M 72 138 L 98 138 L 94 202 L 78 202 Z"
                fill={silhouetteFill}
                stroke={silhouetteStroke}
                strokeWidth="1.3"
              />

              {/* Right Thigh / Hamstring Group */}
              <path
                d="M 116 68 L 156 66 L 150 134 L 120 134 Z"
                fill={rightColor}
                fillOpacity="0.26"
                stroke={rightColor}
                strokeWidth="2"
              />
              {/* Right Calf */}
              <path
                d="M 122 138 L 148 138 L 142 202 L 126 202 Z"
                fill={silhouetteFill}
                stroke={silhouetteStroke}
                strokeWidth="1.3"
              />

              {/* Callout Lines & Force Badges */}
              <line x1="66" y1="98" x2="22" y2="98" stroke={leftColor} strokeWidth="1.3" />
              <circle cx="66" cy="98" r="3" fill={leftColor} />
              <text x="12" y="90" fill={leftColor} fontSize="10" fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif" fontWeight="700">
                L: {leftN} N
              </text>
              <text x="12" y="108" fill={darkMode ? '#9BA4B5' : '#5C6472'} fontSize="8.5" fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif">
                LEFT HAM
              </text>

              <line x1="154" y1="98" x2="198" y2="98" stroke={rightColor} strokeWidth="1.3" />
              <circle cx="154" cy="98" r="3" fill={rightColor} />
              <text x="208" y="90" textAnchor="end" fill={rightColor} fontSize="10" fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif" fontWeight="700">
                R: {rightN} N
              </text>
              <text x="208" y="108" textAnchor="end" fill={darkMode ? '#9BA4B5' : '#5C6472'} fontSize="8.5" fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif">
                RIGHT HAM
              </text>

              {/* Center Asymmetry Pill */}
              <rect
                x="72"
                y="156"
                width="76"
                height="24"
                fill={darkMode ? '#14181F' : '#FFFFFF'}
                stroke={statusTone.color}
                strokeWidth="1.4"
              />
              <text
                x="110"
                y="172"
                textAnchor="middle"
                fill={statusTone.color}
                fontSize="10.5"
                fontFamily="Barlow Semi Condensed, IBM Plex Sans, sans-serif"
                fontWeight="700"
              >
                Δ {asymPct.toFixed(1)}%
              </text>
            </svg>
          </div>
        </div>

        {/* Right: Controls & Clinical Interpretation */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
                <Activity className="w-3 h-3" />
                <span>
                  {hasReal ? 'Live Athlete Biomechanical Telemetry' : 'Interactive Clinical Threshold Explorer'}
                </span>
              </div>
              <h3 className="font-serif text-xl mt-0.5">
                {hasReal
                  ? `Bilateral Hamstring Map — ${activeReal.athlete_id}`
                  : 'How Bilateral Hamstring Asymmetry Flags Work'}
              </h3>
            </div>

            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border text-xs font-mono font-semibold"
              style={{
                borderColor: statusTone.color,
                color: statusTone.color
              }}
            >
              {asymPct > 15 ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{statusTone.label}</span>
            </span>
          </div>

          {hasReal ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs ${theme.muted}`}>Inspect Athlete:</span>
              <select
                value={activeReal.athlete_id}
                onChange={(e) => setSelectedAthlete(e.target.value)}
                className={`px-2.5 py-1.5 rounded-xs border text-xs font-mono outline-none ${theme.input}`}
              >
                {latestPerAthlete.map((r) => (
                  <option key={r.athlete_id} value={r.athlete_id}>
                    {r.athlete_id} ({r.date})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className={`text-[11px] font-mono ${theme.muted}`}>
                Click a clinical threshold zone to preview how Coach Lab visualizes your uploaded CSV (reference guide only — zero dummy athlete logs stored):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CLINICAL_SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setScenarioId(sc.id)}
                    className={`px-2.5 py-1.5 rounded-xs border text-xs font-mono transition-colors ${
                      scenarioId === sc.id ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={`grid grid-cols-3 gap-2 pt-1 tabular-nums`}>
            <div className={`p-2.5 border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] font-mono uppercase ${theme.muted}`}>Left Peak Force</div>
              <div className="font-mono text-base font-semibold mt-0.5">{leftN} N</div>
            </div>
            <div className={`p-2.5 border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] font-mono uppercase ${theme.muted}`}>Right Peak Force</div>
              <div className="font-mono text-base font-semibold mt-0.5">{rightN} N</div>
            </div>
            <div className={`p-2.5 border ${theme.surfaceSubtle}`}>
              <div className={`text-[10px] font-mono uppercase ${theme.muted}`}>Bilateral Deficit</div>
              <div className="font-mono text-base font-semibold mt-0.5" style={{ color: statusTone.color }}>
                {asymPct.toFixed(1)}% {weakerSide !== 'EVEN' ? `(${weakerSide} lower)` : ''}
              </div>
            </div>
          </div>

          <p className={`text-xs leading-relaxed ${theme.muted}`}>
            {hasReal
              ? asymPct > 15
                ? `Flagged: ${activeReal.athlete_id} shows ${asymPct.toFixed(1)}% deficit on the ${weakerSide === 'L' ? 'Left' : 'Right'} hamstring (${activeReal.date}). Review recent high-speed running load and refer to physiotherapy if pain is present.`
                : asymPct >= 10
                  ? `Monitor: ${activeReal.athlete_id} sits in the 10–15% watch band (${activeReal.date}). Verify test standardization and track next microcycle.`
                  : `Balanced: ${activeReal.athlete_id} is within <10% bilateral tolerance (${activeReal.date}).`
              : activeScenario.note}
          </p>
        </div>
      </div>
    </section>
  );
}
