import React, { useRef } from 'react';
import {
  ArrowUpRight,
  Upload,
  Printer,
  MessageSquare
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { DATA_PROVENANCE_NOTICE, GITHUB_REPO_URL } from '../data/footballData.js';
import statsbombData from '../data/statsbombEuro2024.json';
import { formatNum } from '../services/footballAnalytics.js';

function FormationPitchSelector({ squad, selectedId, onSelect, darkMode, accentHex }) {
  const pitchFill = darkMode ? '#101514' : '#F1F5F2';
  const lineStroke = darkMode ? 'rgba(255,255,255,0.16)' : 'rgba(20,23,28,0.22)';

  return (
    <svg viewBox="0 0 420 270" className="w-full h-auto rounded-lg border border-black/10 dark:border-white/10">
      <rect x="0" y="0" width="420" height="270" fill={pitchFill} />
      <rect x="14" y="14" width="392" height="242" fill="none" stroke={lineStroke} strokeWidth="1.3" />
      <line x1="210" y1="14" x2="210" y2="256" stroke={lineStroke} strokeWidth="1.2" />
      <circle cx="210" cy="135" r="32" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="14" y="66" width="60" height="138" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <rect x="346" y="66" width="60" height="138" fill="none" stroke={lineStroke} strokeWidth="1.2" />
      <line x1="14" y1="68" x2="406" y2="68" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.4" />
      <line x1="14" y1="202" x2="406" y2="202" stroke={lineStroke} strokeDasharray="3 4" strokeOpacity="0.4" />

      {squad.map((p) => {
        const cx = 14 + (p.formationPos.x / 100) * 392;
        const cy = 14 + (p.formationPos.y / 68) * 242;
        const active = p.id === selectedId;
        return (
          <g key={p.id} onClick={() => onSelect(p.id)} className="cursor-pointer">
            <circle
              cx={cx}
              cy={cy}
              r="15"
              fill={active ? accentHex : darkMode ? '#14181F' : '#FFFFFF'}
              stroke={active ? (darkMode ? '#ECEAE4' : '#14171C') : darkMode ? '#3A4252' : '#B8B6AE'}
              strokeWidth={active ? '2' : '1.4'}
            />
            <text
              x={cx}
              y={cy + 3.5}
              textAnchor="middle"
              fill={active ? (darkMode ? '#090C0B' : '#FFFFFF') : darkMode ? '#ECEAE4' : '#14171C'}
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
              fill={active ? accentHex : darkMode ? '#868F9E' : '#5E6673'}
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
        fill={darkMode ? '#7B8496' : '#646C7A'}
        fontSize="8.5"
        fontFamily="JetBrains Mono"
      >
        SELECT POSITION · 4-3-3 ATTACK →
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
              Real Data: Euro 2024 ({statsbombData.metadata.qualifiedOutfieldPlayers} Players)
            </span>
            <span className={`px-2 py-0.5 rounded border text-[11px] font-mono ${theme.tag}`}>
              Template Lab: Club S&amp;C Cohort (n={footballSquad.length})
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">Squad Overview</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Position-specific physical testing benchmarks (FIFA Training Centre, PubMed, Buchheit, Opar &amp; Timmins), Matchday microcycle load, and Euro 2024 event scouting.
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
                `Give an executive football scouting & physical benchmark brief for ${selectedAthleteId} (${activePlayer.exactRole}).`
              )
            }
            className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${theme.surface} ${theme.hover}`}
          >
            <MessageSquare className={`w-3.5 h-3.5 ${theme.goldText}`} />
            <span>Analyst Notes</span>
          </button>
        </div>
      </div>

      {/* Main Formation + Selected Role Brief (Editorial Plate) */}
      <section className={`rounded-xs border border-t-2 border-t-[#E11D48] overflow-hidden ${theme.surface}`}>
        <div className={`grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x ${theme.divider}`}>
          <div className="xl:col-span-6 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold">4-3-3 Club S&amp;C Cohort Map</span>
              <span className={`font-mono text-[11px] ${theme.muted}`}>De-identified template</span>
            </div>
            <FormationPitchSelector
              squad={footballSquad}
              selectedId={selectedAthleteId}
              onSelect={setSelectedAthleteId}
              darkMode={darkMode}
              accentHex={theme.accentHex}
            />
          </div>

          <div className="xl:col-span-6 p-5 sm:p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className={`font-mono text-xs font-semibold ${theme.goldText}`}>
                  {activePlayer.id} · {activePlayer.exactRole}
                </span>
                <span className={`px-2 py-0.5 rounded border text-[11px] font-medium ${theme.tag}`}>
                  {activePlayer.readinessFlag}
                </span>
              </div>

              <div>
                <h3 className="font-serif text-2xl tabular-nums">
                  Role-Fit Index: <span className={theme.goldText}>{benchmarkCard.roleFitScore}/100</span>
                </h3>
                <p className={`text-xs font-mono tabular-nums mt-1 ${theme.muted}`}>
                  {activePlayer.age} yrs · {activePlayer.heightCm} cm · {activePlayer.massKg} kg · {activePlayer.foot} foot · {activePlayer.tier}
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
