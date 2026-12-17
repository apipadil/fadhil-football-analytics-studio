import React, { useRef } from 'react';
import {
  ArrowUpRight,
  Activity,
  Crosshair,
  HeartPulse,
  ShieldCheck,
  Upload,
  Printer,
  MessageSquareText,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { CANDIDATE_PROFILE, DATA_PROVENANCE_NOTICE, GITHUB_REPO_URL } from '../data/footballData.js';
import statsbombData from '../data/statsbombEuro2024.json';
import { formatNum } from '../services/footballAnalytics.js';

function FormationPitchSelector({ squad, selectedId, onSelect, darkMode }) {
  const pitchFill = darkMode ? '#0C1514' : '#EAF3EC';
  const lineStroke = darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.22)';

  return (
    <svg viewBox="0 0 420 270" className="w-full h-auto rounded-2xl border border-white/[0.08]">
      <rect x="0" y="0" width="420" height="270" fill={pitchFill} />
      <rect x="14" y="14" width="392" height="242" fill="none" stroke={lineStroke} strokeWidth="1.4" />
      <line x1="210" y1="14" x2="210" y2="256" stroke={lineStroke} strokeWidth="1.3" />
      <circle cx="210" cy="135" r="32" fill="none" stroke={lineStroke} strokeWidth="1.3" />
      <rect x="14" y="66" width="60" height="138" fill="none" stroke={lineStroke} strokeWidth="1.3" />
      <rect x="346" y="66" width="60" height="138" fill="none" stroke={lineStroke} strokeWidth="1.3" />

      <line x1="14" y1="68" x2="406" y2="68" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.5" />
      <line x1="14" y1="202" x2="406" y2="202" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.5" />

      {squad.map((p) => {
        const cx = 14 + (p.formationPos.x / 100) * 392;
        const cy = 14 + (p.formationPos.y / 68) * 242;
        const active = p.id === selectedId;
        const ringColor =
          p.readinessFlag === 'Optimal' ? '#34D399' : p.readinessFlag === 'Monitor' ? '#FBBF24' : '#38BDF8';
        return (
          <g key={p.id} onClick={() => onSelect(p.id)} className="cursor-pointer">
            {active && <circle cx={cx} cy={cy} r="22" fill="#D4AF6A" fillOpacity="0.22" />}
            <circle
              cx={cx}
              cy={cy}
              r="15"
              fill={active ? '#D4AF6A' : darkMode ? '#141925' : '#FFFFFF'}
              stroke={active ? '#F4F1EA' : ringColor}
              strokeWidth={active ? '2.4' : '1.8'}
            />
            <text
              x={cx}
              y={cy + 3.5}
              textAnchor="middle"
              fill={active ? '#090A0E' : darkMode ? '#F4F1EA' : '#17181E'}
              fontSize="9.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
            >
              {p.position}
            </text>
            <text
              x={cx}
              y={cy + 26}
              textAnchor="middle"
              fill={active ? '#E5C98B' : darkMode ? '#9BA3B8' : '#475569'}
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="600"
            >
              {p.id}
            </text>
          </g>
        );
      })}

      <text
        x="402"
        y="265"
        textAnchor="end"
        fill={darkMode ? '#7F889D' : '#64748B'}
        fontSize="8.5"
        fontFamily="JetBrains Mono"
      >
        CLICK ANY POSITION NODE · 4-3-3 ATTACK →
      </text>
    </svg>
  );
}

export function OverviewView() {
  const {
    theme,
    darkMode,
    footballSquad,
    selectedAthleteId,
    setSelectedAthleteId,
    activePlayer,
    activePositionSpec,
    benchmarkCard,
    workloadData,
    benchmarkTier,
    setBenchmarkTier,
    importCSVText,
    navigateTo,
    openCopilotWithQuestion
  } = usePerformance();

  const fileInputRef = useRef(null);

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
  const acwr = workloadData.latest?.acwr ?? 1.0;

  return (
    <div className="space-y-8 animate-fade-up">
      <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleFileChange} className="hidden" />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className={`text-[11px] uppercase tracking-[0.2em] font-semibold ${theme.goldText}`}>
            Football Performance & Recruitment Intelligence · {CANDIDATE_PROFILE.name}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl mt-1.5 leading-[1.12]">
            Football Squad Command Atelier.
          </h2>
          <p className={`text-sm mt-2 max-w-2xl leading-relaxed ${theme.muted}`}>
            Position-specific physical testing benchmarks (FIFA Training Centre · PubMed · Buchheit · Opar & Timmins), Matchday microcycle monitoring, and Opta/StatsBomb-style player scouting in one unified studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className={`inline-flex p-1 rounded-full border ${theme.surfaceSubtle}`}>
            <button
              onClick={() => setBenchmarkTier('pro')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                benchmarkTier === 'pro' ? theme.goldButton : theme.muted
              }`}
            >
              Pro Norms
            </button>
            <button
              onClick={() => setBenchmarkTier('academy')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                benchmarkTier === 'academy' ? theme.goldButton : theme.muted
              }`}
            >
              U19/U21
            </button>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`px-3.5 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${theme.goldBg}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload CSV</span>
          </button>
          <button
            onClick={() => window.print()}
            className={`px-3.5 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>
          <button
            onClick={() =>
              openCopilotWithQuestion(
                `Give an executive football scouting & physical benchmark brief for ${selectedAthleteId} (${activePlayer.exactRole}).`
              )
            }
            className={`px-4 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <MessageSquareText className={`w-3.5 h-3.5 ${theme.goldText}`} />
            <span>Consult Analyst</span>
          </button>
        </div>
      </div>

      <section className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 ${theme.surface}`}>
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl opacity-20"
          style={{
            background: darkMode
              ? 'radial-gradient(circle, #D4AF6A 0%, transparent 70%)'
              : 'radial-gradient(circle, #C8A25A 0%, transparent 70%)'
          }}
        />

        <div className="relative grid grid-cols-1 xl:grid-cols-12 gap-7 items-center">
          <div className="xl:col-span-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
                Interactive 4-3-3 Squad Positioning Map
              </span>
              <span className={`text-[10px] font-mono ${theme.muted}`}>
                Synthetic Squad · Click to Switch Role
              </span>
            </div>
            <FormationPitchSelector
              squad={footballSquad}
              selectedId={selectedAthleteId}
              onSelect={setSelectedAthleteId}
              darkMode={darkMode}
            />
          </div>

          <div className="xl:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-semibold uppercase border-[#D4AF6A]/35 text-[#D8B46C]">
                <Sparkles className="w-3 h-3" />
                <span>{activePlayer.id} · {activePlayer.exactRole}</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                  activePlayer.readinessFlag === 'Optimal'
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-amber-500/15 text-amber-400'
                }`}
              >
                {activePlayer.readinessFlag === 'Optimal' ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <AlertTriangle className="w-3 h-3" />
                )}
                {activePlayer.readinessFlag}
              </span>
            </div>

            <div>
              <h3 className="font-serif text-2xl sm:text-3xl leading-[1.16]">
                Role-Fit Index: <span className={theme.goldText}>{benchmarkCard.roleFitScore}/100</span>
              </h3>
              <p className={`text-xs font-mono mt-1 ${theme.muted}`}>
                {activePlayer.age} yrs · {activePlayer.heightCm} cm · {activePlayer.massKg} kg · {activePlayer.foot} Foot · {activePlayer.tier}
              </p>
            </div>

            <blockquote
              className={`pl-4 border-l-2 border-[#D4AF6A]/50 font-editorial text-base leading-relaxed ${theme.mutedStrong}`}
            >
              “{activePlayer.summary}”
              <footer className={`mt-2 text-xs font-sans font-medium ${theme.muted}`}>
                — {activePlayer.scoutVerdict}
              </footer>
            </blockquote>

            <div className={`p-4 rounded-2xl border grid grid-cols-3 gap-3 text-center ${theme.surfaceElevated}`}>
              <div>
                <div className={`text-[10px] uppercase ${theme.muted}`}>Match Dist</div>
                <div className="font-mono text-base font-bold mt-0.5">{activePlayer.matchGPS.totalDistanceKm} km</div>
                <div className={`text-[10px] font-mono ${theme.muted}`}>
                  FIFA: {activePositionSpec.matchGPS.totalDistanceKm[0]}–{activePositionSpec.matchGPS.totalDistanceKm[1]}
                </div>
              </div>
              <div>
                <div className={`text-[10px] uppercase ${theme.muted}`}>HSR (&gt;20 km/h)</div>
                <div className={`font-mono text-base font-bold mt-0.5 ${theme.goldText}`}>{activePlayer.matchGPS.hsrM} m</div>
                <div className={`text-[10px] font-mono ${theme.muted}`}>
                  Norm: {activePositionSpec.matchGPS.hsrM[0]}–{activePositionSpec.matchGPS.hsrM[1]}
                </div>
              </div>
              <div>
                <div className={`text-[10px] uppercase ${theme.muted}`}>Sprint (&gt;25)</div>
                <div className="font-mono text-base font-bold mt-0.5">{activePlayer.matchGPS.sprintM} m</div>
                <div className={`text-[10px] font-mono ${theme.muted}`}>
                  Norm: {activePositionSpec.matchGPS.sprintM[0]}–{activePositionSpec.matchGPS.sprintM[1]}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigateTo('scouting')}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all ${theme.goldButton}`}
              >
                <span>Open Player Scouting Studio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => navigateTo('testing')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold transition-all ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <span>Audit {activePlayer.position} Benchmarks</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          onClick={() => navigateTo('testing')}
          className={`group text-left p-5 rounded-3xl border transition-all hover:-translate-y-0.5 ${theme.surface} ${theme.hover}`}
        >
          <div className="flex items-center justify-between">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border ${theme.surfaceSubtle}`}>
              <Activity className={`w-4 h-4 ${theme.goldText}`} />
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${theme.goldBg}`}>
              {sprint10?.status || 'Norm'}
            </span>
          </div>
          <div className={`mt-4 text-[11px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            10m Accel · COD Deficit
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums flex items-center justify-between">
            <span>{formatNum(sprint10?.latestValue)} s</span>
            <ArrowUpRight className={`w-4 h-4 opacity-40 group-hover:opacity-100 ${theme.goldText}`} />
          </div>
          <p className={`mt-2 text-xs ${theme.muted}`}>
            COD Deficit: <strong className={theme.mutedStrong}>{benchmarkCard.codDeficit ?? '—'} s</strong> · CMJ {formatNum(cmj?.latestValue)} cm
          </p>
        </button>

        <button
          onClick={() => navigateTo('scouting')}
          className={`group text-left p-5 rounded-3xl border transition-all hover:-translate-y-0.5 ${theme.surface} ${theme.hover}`}
        >
          <div className="flex items-center justify-between">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border ${theme.surfaceSubtle}`}>
              <Crosshair className={`w-4 h-4 ${theme.goldText}`} />
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${theme.goldBg}`}>
              4-Layer Pitch
            </span>
          </div>
          <div className={`mt-4 text-[11px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            Scouting Output (xT / OBV)
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums flex items-center justify-between">
            <span>+{activePlayer.scoutingMetrics.xTPer90} xT</span>
            <ArrowUpRight className={`w-4 h-4 opacity-40 group-hover:opacity-100 ${theme.goldText}`} />
          </div>
          <p className={`mt-2 text-xs ${theme.muted}`}>
            OBV +{activePlayer.scoutingMetrics.obvPer90}/90 · {activePlayer.scoutingMetrics.progCarriesPer90} prog. carries
          </p>
        </button>

        <button
          onClick={() => navigateTo('load', 'workload')}
          className={`group text-left p-5 rounded-3xl border transition-all hover:-translate-y-0.5 ${theme.surface} ${theme.hover}`}
        >
          <div className="flex items-center justify-between">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border ${theme.surfaceSubtle}`}>
              <HeartPulse className={`w-4 h-4 ${theme.goldText}`} />
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${theme.goldBg}`}>
              MD-4 → MD
            </span>
          </div>
          <div className={`mt-4 text-[11px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            Matchday EWMA ACWR
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums flex items-center justify-between">
            <span>{acwr.toFixed(2)}</span>
            <ArrowUpRight className={`w-4 h-4 opacity-40 group-hover:opacity-100 ${theme.goldText}`} />
          </div>
          <p className={`mt-2 text-xs ${theme.muted}`}>
            7d Load {workloadData.latest?.weeklyTotal} AU · Sweet spot 0.80–1.30
          </p>
        </button>

        <button
          onClick={() => navigateTo('load', 'nordbord')}
          className={`group text-left p-5 rounded-3xl border transition-all hover:-translate-y-0.5 ${theme.surface} ${theme.hover}`}
        >
          <div className="flex items-center justify-between">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center border ${theme.surfaceSubtle}`}>
              <ShieldCheck className={`w-4 h-4 ${theme.goldText}`} />
            </div>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${theme.goldBg}`}>
              {benchmarkCard.nordbordAsym.pct < 10 ? 'Balanced' : 'Monitor'}
            </span>
          </div>
          <div className={`mt-4 text-[11px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            NordBord Hamstring
          </div>
          <div className="mt-1 font-serif text-2xl tabular-nums flex items-center justify-between">
            <span>{benchmarkCard.nordbordAsym.pct}%</span>
            <ArrowUpRight className={`w-4 h-4 opacity-40 group-hover:opacity-100 ${theme.goldText}`} />
          </div>
          <p className={`mt-2 text-xs ${theme.muted}`}>
            L {activePlayer.nordbord.leftN} N · R {activePlayer.nordbord.rightN} N (Opar & Timmins)
          </p>
        </button>
      </div>

      {/* Real UEFA Euro 2024 StatsBomb Open Data Banner + GitHub Link */}
      <div className={`p-5 sm:p-6 rounded-3xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${theme.surface}`}>
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] font-semibold text-emerald-400">
            <span>Verified Public Event Data · Hudl StatsBomb Open Data ({statsbombData.metadata.competition})</span>
            <span className={`font-mono ${theme.muted}`}>
              · {statsbombData.metadata.matchesProcessed} matches · {statsbombData.metadata.totalEventsProcessed.toLocaleString()} events · {statsbombData.metadata.qualifiedOutfieldPlayers} players ≥270m
            </span>
          </div>
          <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>{DATA_PROVENANCE_NOTICE}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <button
            onClick={() => navigateTo('scouting')}
            className={`px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${theme.goldButton}`}
          >
            <span>Explore Real Euro 2024 Scouting</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`px-4 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <span>GitHub Repo</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
