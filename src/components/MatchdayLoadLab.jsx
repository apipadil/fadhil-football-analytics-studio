import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine
} from 'recharts';
import { HeartPulse, ShieldAlert, ShieldCheck, Save } from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import {
  FOOTBALL_WORKLOAD,
  POSITION_BENCHMARKS,
  STOP_REFERRAL_CRITERIA
} from '../data/footballData.js';
import {
  computeWorkloadMetrics,
  simulateNextMicrocycle,
  computeBilateralAsymmetry
} from '../services/footballAnalytics.js';
import { synthesizeBenchmarkWorkloadForPlayer } from '../services/playerLabSynthesis.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';

export function MatchdayLoadLab() {
  const {
    theme,
    darkMode,
    loadTab,
    setLoadTab,
    allStudioPlayers,
    selectedAthleteId,
    setSelectedAthleteId,
    activePlayer,
    mobilityScreen,
    saveCustomLabProfile,
    showToast
  } = usePerformance();

  const [simLoads, setSimLoads] = useState([520, 680, 260, 170, 780, 70, 0]);
  const [leftN, setLeftN] = useState(() => activePlayer.nordbord.leftN);
  const [rightN, setRightN] = useState(() => activePlayer.nordbord.rightN);
  const [time505, setTime505] = useState(2.17);
  const [time10m, setTime10m] = useState(1.68);

  useEffect(() => {
    setLeftN(activePlayer.nordbord.leftN);
    setRightN(activePlayer.nordbord.rightN);
  }, [activePlayer.id, activePlayer.nordbord.leftN, activePlayer.nordbord.rightN]);

  const rawWorkload = useMemo(
    () =>
      FOOTBALL_WORKLOAD[selectedAthleteId] ||
      synthesizeBenchmarkWorkloadForPlayer(activePlayer),
    [selectedAthleteId, activePlayer]
  );
  const workload = useMemo(() => computeWorkloadMetrics(rawWorkload), [rawWorkload]);
  const projected = useMemo(() => simulateNextMicrocycle(rawWorkload, simLoads), [rawWorkload, simLoads]);

  const wlPlayer = activePlayer;
  const wlPosNorm = POSITION_BENCHMARKS[wlPlayer.position] || POSITION_BENCHMARKS.CM;

  const screenPlayer = activePlayer;
  const screenMobility = mobilityScreen;
  const playerNordAsym = computeBilateralAsymmetry(screenPlayer.nordbord.leftN, screenPlayer.nordbord.rightN);
  const playerNordRel = Number(
    (((screenPlayer.nordbord.leftN + screenPlayer.nordbord.rightN) / 2) / (screenPlayer.massKg || 75)).toFixed(2)
  );

  const calcAsym = computeBilateralAsymmetry(leftN, rightN);
  const calcCodDeficit = Number((time505 - time10m).toFixed(2));

  const acwrToneClass = (tone) =>
    tone === 'risk' ? 'text-[#D46A6A]' : tone === 'caution' ? 'text-[#D49B42]' : theme.goldText;

  const handleLoadPlayerIntoCalc = () => {
    setLeftN(screenPlayer.nordbord.leftN);
    setRightN(screenPlayer.nordbord.rightN);
    showToast(`Loaded ${screenPlayer.name} NordBord values (${screenPlayer.nordbord.leftN} / ${screenPlayer.nordbord.rightN} N) into calculator.`, 'info');
  };

  const handleSaveNordbordToPlayer = () => {
    if (!Number.isFinite(leftN) || !Number.isFinite(rightN) || leftN <= 0 || rightN <= 0) {
      showToast('Enter valid positive Newton values for Left and Right limbs.', 'error');
      return;
    }
    saveCustomLabProfile(screenPlayer.id, {
      nordbord: {
        ...screenPlayer.nordbord,
        leftN: Math.round(leftN),
        rightN: Math.round(rightN)
      }
    });
  };

  const applyMicrocyclePreset = (preset) => {
    if (preset === 'one_match') setSimLoads([520, 680, 260, 170, 780, 70, 0]);
    if (preset === 'congested') setSimLoads([780, 80, 420, 180, 820, 70, 320]);
    if (preset === 'taper') setSimLoads([360, 420, 210, 140, 720, 60, 0]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`pb-5 border-b-2 flex flex-col md:flex-row md:items-end justify-between gap-4 ${theme.isDark ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded border text-[11px] font-mono ${
                activePlayer.isSimulatedBenchmark
                  ? darkMode
                    ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                    : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                  : theme.tag
              }`}
            >
              {activePlayer.dataOrigin}
            </span>
            <span className={`text-xs font-mono ${theme.muted}`}>
              {allStudioPlayers.length} Players Unlocked · Tactical Periodization &amp; Injury Prevention
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">
            {loadTab === 'workload' ? 'Matchday Microcycle & GPS Load' : 'NordBord Hamstring & ROM Screening'}
          </h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            {loadTab === 'workload'
              ? 'MD-4 to MD+2 workload periodization, EWMA ACWR (7d vs 28d), Monotony, Strain, and FIFA positional GPS context.'
              : 'Opar & Timmins eccentric hamstring peak force monitoring, bilateral asymmetry tracking, and non-diagnostic stop/referral guardrails.'}
          </p>
        </div>

        <div className={`inline-flex p-0.5 rounded-lg border ${theme.surfaceSubtle}`}>
          <button
            onClick={() => setLoadTab('workload')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              loadTab === 'workload' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Matchday Load</span>
          </button>
          <button
            onClick={() => setLoadTab('nordbord')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              loadTab === 'nordbord' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>NordBord &amp; Screen</span>
          </button>
        </div>
      </div>

      {/* Unified Search + Filter Player Selector for Matchday & NordBord */}
      <div className={`p-4 rounded-xl border grid grid-cols-1 lg:grid-cols-12 gap-4 items-end ${theme.surface}`}>
        <div className="lg:col-span-6">
          <PlayerSearchPicker
            players={allStudioPlayers}
            value={selectedAthleteId}
            onChange={setSelectedAthleteId}
            label={`Active Player (${allStudioPlayers.length} Euro 2024 + S&C Pool)`}
            accentHex={theme.accentHex}
            placeholder="Search any Euro 2024 or club athlete..."
            ariaLabel="Select player for Matchday Load and NordBord"
          />
        </div>
        <div className="lg:col-span-6 flex flex-wrap items-center lg:justify-end gap-2 text-xs">
          <span className={`font-mono tabular-nums ${theme.muted}`}>
            FIFA {wlPlayer.position} Match HSR Norm: <strong className={theme.mutedStrong}>{wlPosNorm.matchGPS.hsrM[0]}–{wlPosNorm.matchGPS.hsrM[1]} m</strong>
          </span>
          {activePlayer.isSimulatedBenchmark && (
            <span
              className={`px-2 py-0.5 rounded border text-[10px] font-mono ${
                darkMode
                  ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                  : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
              }`}
            >
              Benchmark / Demo
            </span>
          )}
        </div>
      </div>

      {/* TAB 1: MATCHDAY LOAD */}
      {loadTab === 'workload' && (
        <div className="space-y-6">

          {/* Flat 4-Column Divided KPI Strip */}
          <div className={`rounded-xl border grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x tabular-nums ${theme.surface} ${theme.divider}`}>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Peak 7d EWMA ACWR</div>
              <div className={`font-mono text-2xl font-semibold mt-1 ${acwrToneClass(workload.last7Peak?.status?.tone)}`}>
                {workload.last7Peak?.acwr.toFixed(2)}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {workload.last7Peak?.mdTag} ({workload.last7Peak?.status?.shortLabel}) · End {workload.latest?.mdTag}: {workload.latest?.acwr.toFixed(2)}
              </div>
            </div>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>7-Day Total Load</div>
              <div className="font-mono text-2xl font-semibold mt-1">{workload.latest?.weeklyTotal} AU</div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                Acute {workload.latest?.acute} · Chronic {workload.latest?.chronic}
              </div>
            </div>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Match GPS HSR</div>
              <div className="font-mono text-2xl font-semibold mt-1">{wlPlayer.matchGPS.hsrM} m</div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>Sprint &gt;25: {wlPlayer.matchGPS.sprintM} m</div>
            </div>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Monotony · Wellness Z</div>
              <div className="font-mono text-2xl font-semibold mt-1">{workload.latest?.monotony.toFixed(2)}</div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                Wellness Z: {workload.latest?.wellnessZ >= 0 ? '+' : ''}{workload.latest?.wellnessZ}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 space-y-6">
              <div className={`p-5 rounded-xl border space-y-3 ${theme.surface}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-base">21-Day Session-RPE Load &amp; EWMA Curves</h3>
                    <p className={`text-xs ${theme.muted}`}>Daily AU bars with 7-day Acute and 28-day Chronic EWMA</p>
                  </div>
                </div>
                <div className="h-[235px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={workload.series} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                      <XAxis dataKey="day" tick={{ fontSize: 9.5, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.tooltipBg,
                          borderColor: theme.tooltipBorder,
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="load" name="Session Load (AU)" fill={theme.tickColor} fillOpacity={0.35} radius={[3, 3, 0, 0]} />
                      <Line type="monotone" dataKey="acute" name="Acute EWMA (7d)" stroke={theme.accentHex} strokeWidth={2.2} dot={false} />
                      <Line type="monotone" dataKey="chronic" name="Chronic EWMA (28d)" stroke={theme.compareHex} strokeWidth={1.8} dot={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`p-5 rounded-xl border space-y-3 ${theme.surface}`}>
                <div>
                  <h3 className="font-serif text-base">EWMA ACWR Progression Corridor (0.80 – 1.30)</h3>
                  <p className={`text-xs ${theme.muted}`}>Dashed line marks 1.50 spike review threshold</p>
                </div>
                <div className="h-[185px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={workload.series} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                      <XAxis dataKey="day" tick={{ fontSize: 9.5, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0.4, 1.8]} tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.tooltipBg,
                          borderColor: theme.tooltipBorder,
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <ReferenceArea y1={0.8} y2={1.3} fill={theme.accentHex} fillOpacity={0.1} />
                      <ReferenceLine y={1.5} stroke="#D46A6A" strokeDasharray="4 4" />
                      <Area type="monotone" dataKey="acwr" name="EWMA ACWR" stroke={theme.accentHex} strokeWidth={2.2} fill={theme.accentHex} fillOpacity={0.12} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Simulator */}
            <div className={`xl:col-span-4 p-5 rounded-xl border flex flex-col justify-between space-y-5 ${theme.surface}`}>
              <div className="space-y-4">
                <div>
                  <h3 className="font-serif text-base">MD-4 → MD+2 Load Simulator</h3>
                  <p className={`text-xs ${theme.muted}`}>Project next microcycle EWMA ACWR</p>
                </div>

                <div className={`py-4 border-y space-y-2 tabular-nums ${theme.divider}`}>
                  <div className="grid grid-cols-2 divide-x text-center">
                    <div className="pr-2">
                      <div className={`text-[11px] ${theme.muted}`}>Peak Microcycle ACWR</div>
                      <div className={`font-mono text-2xl font-semibold mt-0.5 ${acwrToneClass(projected?.peakStatus?.tone)}`}>
                        {projected?.peakAcwr?.toFixed(2)}
                      </div>
                      <div className={`text-[10px] font-mono ${theme.muted}`}>
                        Peak on {projected?.peakMdTag} ({projected?.peakLoad} AU)
                      </div>
                    </div>
                    <div className="pl-2">
                      <div className={`text-[11px] ${theme.muted}`}>End-of-Week (MD+2)</div>
                      <div className={`font-mono text-2xl font-semibold mt-0.5 ${acwrToneClass(projected?.endStatus?.tone)}`}>
                        {projected?.acwr?.toFixed(2)}
                      </div>
                      <div className={`text-[10px] font-mono ${theme.muted}`}>
                        {projected?.endStatus?.shortLabel}
                      </div>
                    </div>
                  </div>
                  <div className={`text-xs text-center font-medium ${acwrToneClass(projected?.peakStatus?.tone)}`}>
                    Peak Risk: {projected?.peakStatus?.label}
                  </div>
                  <div className={`text-[11px] text-center font-mono ${theme.muted}`}>
                    7d Planned: {projected?.weeklyTotal} AU · Monotony {projected?.monotony.toFixed(2)}
                  </div>
                  {/* Live 7-Day Projected ACWR Micro-Bar Strip */}
                  {Array.isArray(projected?.simSeries) && projected.simSeries.length > 0 && (
                    <div className="pt-2">
                      <div className="grid grid-cols-7 gap-1 items-end h-14 px-1">
                        {projected.simSeries.map((pt) => {
                          const hPct = Math.max(12, Math.min(100, Math.round((pt.acwr / 1.7) * 100)));
                          const barColor =
                            pt.acwr > 1.5
                              ? '#E11D48'
                              : pt.acwr > 1.3 || pt.acwr < 0.8
                                ? '#D97706'
                                : theme.positiveHex || '#059669';
                          return (
                            <div key={pt.mdTag} className="flex flex-col items-center gap-0.5 h-full justify-end" title={`${pt.mdTag}: ACWR ${pt.acwr.toFixed(2)} (${pt.load} AU)`}>
                              <span className="text-[9px] font-mono tabular-nums opacity-80">{pt.acwr.toFixed(2)}</span>
                              <div className="w-full rounded-xs transition-all" style={{ height: `${hPct}%`, backgroundColor: barColor }} />
                            </div>
                          );
                        })}
                      </div>
                      <div className={`grid grid-cols-7 gap-1 text-center text-[9px] font-mono mt-1 ${theme.muted}`}>
                        {projected.simSeries.map((pt) => (
                          <span key={`lbl-${pt.mdTag}`}>{pt.mdTag}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button onClick={() => applyMicrocyclePreset('taper')} className={`py-1.5 rounded-md border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}>
                    Taper
                  </button>
                  <button onClick={() => applyMicrocyclePreset('one_match')} className={`py-1.5 rounded-md border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}>
                    1-Match
                  </button>
                  <button onClick={() => applyMicrocyclePreset('congested')} className={`py-1.5 rounded-md border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}>
                    2-Match
                  </button>
                </div>

                <div className="space-y-2.5">
                  {['MD-4 (Strength/SSG)', 'MD-3 (Extensive HSR)', 'MD-2 (Speed Primer)', 'MD-1 (Activation)', 'MD (Match 90m)', 'MD+1 (Recovery)', 'MD+2 (Off/Flush)'].map((label, idx) => (
                    <div key={label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className={theme.mutedStrong}>{label}</span>
                        <span className="font-mono tabular-nums font-medium">{simLoads[idx]} AU</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="950"
                        step="20"
                        value={simLoads[idx]}
                        onChange={(e) => {
                          const next = [...simLoads];
                          next[idx] = Number(e.target.value);
                          setSimLoads(next);
                        }}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <p className={`pt-3 border-t text-xs leading-relaxed ${theme.divider} ${theme.muted}`}>
                <strong className={theme.mutedStrong}>Methodological limit:</strong> ACWR is a workload-progression flag, not a causal injury predictor. Cross-check with MD+2 CMJ and MD-4 NordBord.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NORDBORD & ROM SCREEN */}
      {loadTab === 'nordbord' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleLoadPlayerIntoCalc}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                Load {screenPlayer.shortLabel || screenPlayer.name} to Calculator
              </button>
              <button
                type="button"
                onClick={handleSaveNordbordToPlayer}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${theme.goldButton}`}
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Calculator L/R to {screenPlayer.shortLabel || screenPlayer.id}</span>
              </button>
            </div>
            <span className={`text-xs font-mono ${theme.muted}`}>
              Opar &amp; Timmins: 350–450+ N bilateral · MD-4
            </span>
          </div>

          <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
            <div className={`p-5 border-b grid grid-cols-1 lg:grid-cols-12 gap-5 items-center ${theme.divider}`}>
              <div className="lg:col-span-6 space-y-1.5">
                <h3 className="font-serif text-lg">NordBord Eccentric Hamstring ({screenPlayer.name})</h3>
                <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>
                  Relative bilateral force: <strong className={`font-mono tabular-nums ${theme.goldText}`}>{playerNordRel} N/kg</strong>. Per Opar &amp; Timmins, bilateral eccentric peak force is primary; single-day asymmetry fluctuates and should be judged longitudinally.
                </p>
              </div>
              <div className={`lg:col-span-6 grid grid-cols-3 divide-x text-center tabular-nums ${theme.divider}`}>
                <div className="px-3">
                  <div className={`text-[11px] ${theme.muted}`}>Left Limb</div>
                  <div className="font-mono text-xl font-semibold mt-0.5">{screenPlayer.nordbord.leftN} N</div>
                  <div className={`text-[11px] font-mono ${theme.goldText}`}>
                    +{screenPlayer.nordbord.leftN - screenPlayer.nordbord.baselineLeftN} N
                  </div>
                </div>
                <div className="px-3">
                  <div className={`text-[11px] ${theme.muted}`}>Right Limb</div>
                  <div className="font-mono text-xl font-semibold mt-0.5">{screenPlayer.nordbord.rightN} N</div>
                  <div className={`text-[11px] font-mono ${screenPlayer.nordbord.rightN >= screenPlayer.nordbord.baselineRightN ? theme.goldText : 'text-[#D49B42]'}`}>
                    {screenPlayer.nordbord.rightN - screenPlayer.nordbord.baselineRightN >= 0 ? '+' : ''}
                    {screenPlayer.nordbord.rightN - screenPlayer.nordbord.baselineRightN} N
                  </div>
                </div>
                <div className="px-3">
                  <div className={`text-[11px] ${theme.muted}`}>Asymmetry</div>
                  <div className={`font-mono text-xl font-semibold mt-0.5 ${playerNordAsym.pct >= 15 ? 'text-[#D46A6A]' : playerNordAsym.pct >= 10 ? 'text-[#D49B42]' : theme.goldText}`}>
                    {playerNordAsym.pct}%
                  </div>
                  <div className={`text-[11px] ${theme.muted}`}>{playerNordAsym.dominant}</div>
                </div>
              </div>
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x ${theme.divider}`}>
              {screenMobility.map((m) => {
                const asym = m.bilateral ? computeBilateralAsymmetry(m.curL, m.curR) : null;
                return (
                  <div key={m.id} className={`p-5 border-b last:border-b-0 space-y-2 ${theme.divider}`}>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-medium text-sm">{m.name}</h4>
                      {asym ? (
                        <span className={`font-mono text-xs tabular-nums font-medium ${asym.pct < 10 ? theme.goldText : 'text-[#D49B42]'}`}>
                          Asym {asym.pct}%
                        </span>
                      ) : (
                        <span className={`font-mono text-xs tabular-nums font-semibold ${theme.goldText}`}>
                          {m.cur} {m.unit}
                        </span>
                      )}
                    </div>
                    {m.bilateral && (
                      <div className={`flex gap-4 text-xs font-mono tabular-nums ${theme.mutedStrong}`}>
                        <span>L: <strong>{m.curL} {m.unit}</strong> <span className={theme.muted}>(base {m.baseL})</span></span>
                        <span>R: <strong>{m.curR} {m.unit}</strong> <span className={theme.muted}>(base {m.baseR})</span></span>
                      </div>
                    )}
                    <p className={`text-xs ${theme.muted}`}>{m.protocol}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className={`xl:col-span-6 p-5 rounded-xl border space-y-4 ${theme.surface}`}>
              <div>
                <h3 className="font-serif text-base">Asymmetry &amp; COD Deficit Calculator</h3>
                <p className={`text-xs ${theme.muted}`}>Live formula check for bilateral screening and Nimphius COD Deficit</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>NordBord Left (N)</label>
                  <input type="number" value={leftN} onChange={(e) => setLeftN(Number(e.target.value))} className={`w-full px-3 py-2 rounded-lg border font-mono tabular-nums outline-none ${theme.input}`} />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>NordBord Right (N)</label>
                  <input type="number" value={rightN} onChange={(e) => setRightN(Number(e.target.value))} className={`w-full px-3 py-2 rounded-lg border font-mono tabular-nums outline-none ${theme.input}`} />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>505 COD Time (s)</label>
                  <input type="number" step="0.01" value={time505} onChange={(e) => setTime505(Number(e.target.value))} className={`w-full px-3 py-2 rounded-lg border font-mono tabular-nums outline-none ${theme.input}`} />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>10 m Sprint Time (s)</label>
                  <input type="number" step="0.01" value={time10m} onChange={(e) => setTime10m(Number(e.target.value))} className={`w-full px-3 py-2 rounded-lg border font-mono tabular-nums outline-none ${theme.input}`} />
                </div>
              </div>

              <div className={`pt-3 border-t grid grid-cols-2 gap-4 tabular-nums ${theme.divider}`}>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>NordBord Asymmetry</div>
                  <div className="font-mono text-xl font-semibold mt-0.5">{calcAsym.pct}%</div>
                  <div className={`text-[11px] ${calcAsym.pct < 10 ? theme.goldText : 'text-[#D49B42]'}`}>{calcAsym.flag}</div>
                </div>
                <div>
                  <div className={`text-[11px] ${theme.muted}`}>COD Deficit (505 − 10m)</div>
                  <div className={`font-mono text-xl font-semibold mt-0.5 ${theme.goldText}`}>{calcCodDeficit} s</div>
                  <div className={`text-[11px] ${theme.muted}`}>Isolates turning ability</div>
                </div>
              </div>
            </div>

            <div className={`xl:col-span-6 p-5 rounded-xl border space-y-3 ${theme.surface}`}>
              <div className="flex items-center gap-2 text-[#D46A6A]">
                <ShieldAlert className="w-4 h-4" />
                <h3 className="font-serif text-base text-inherit">Stop &amp; Medical Referral Criteria</h3>
              </div>
              <ul className={`space-y-2 text-xs leading-relaxed ${theme.mutedStrong}`}>
                {STOP_REFERRAL_CRITERIA.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
