import React, { useState, useMemo } from 'react';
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
import {
  HeartPulse,
  ShieldAlert,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Activity,
  ShieldCheck
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import {
  FOOTBALL_WORKLOAD,
  FOOTBALL_SQUAD,
  FOOTBALL_MOBILITY_SCREEN,
  POSITION_BENCHMARKS,
  STOP_REFERRAL_CRITERIA
} from '../data/footballData.js';
import {
  computeWorkloadMetrics,
  simulateNextMicrocycle,
  computeBilateralAsymmetry
} from '../services/footballAnalytics.js';

export function MatchdayLoadLab() {
  const { theme, loadTab, setLoadTab } = usePerformance();

  const [workloadId, setWorkloadId] = useState('FB-01');
  const [screenId, setScreenId] = useState('FB-01');

  // Next-Week Football Microcycle Simulator (MD-4 -> MD+2 in AU)
  const [simLoads, setSimLoads] = useState([520, 680, 260, 170, 780, 70, 0]);

  // Interactive NordBord Asymmetry & COD Deficit Sandbox
  const [leftN, setLeftN] = useState(382);
  const [rightN, setRightN] = useState(337);
  const [time505, setTime505] = useState(2.17);
  const [time10m, setTime10m] = useState(1.68);

  const rawWorkload = FOOTBALL_WORKLOAD[workloadId] || FOOTBALL_WORKLOAD['FB-01'];
  const workload = useMemo(() => computeWorkloadMetrics(rawWorkload), [rawWorkload]);
  const projected = useMemo(() => simulateNextMicrocycle(rawWorkload, simLoads), [rawWorkload, simLoads]);

  const wlPlayer = FOOTBALL_SQUAD.find((p) => p.id === workloadId) || FOOTBALL_SQUAD[0];
  const wlPosNorm = POSITION_BENCHMARKS[wlPlayer.position];

  const screenPlayer = FOOTBALL_SQUAD.find((p) => p.id === screenId) || FOOTBALL_SQUAD[0];
  const screenMobility = FOOTBALL_MOBILITY_SCREEN[screenId] || FOOTBALL_MOBILITY_SCREEN['FB-01'];
  const playerNordAsym = computeBilateralAsymmetry(screenPlayer.nordbord.leftN, screenPlayer.nordbord.rightN);
  const playerNordRel = Number(
    (((screenPlayer.nordbord.leftN + screenPlayer.nordbord.rightN) / 2) / screenPlayer.massKg).toFixed(2)
  );

  const calcAsym = computeBilateralAsymmetry(leftN, rightN);
  const calcCodDeficit = Number((time505 - time10m).toFixed(2));

  const applyMicrocyclePreset = (preset) => {
    if (preset === 'one_match') setSimLoads([520, 680, 260, 170, 780, 70, 0]);
    if (preset === 'congested') setSimLoads([780, 80, 420, 180, 820, 70, 320]);
    if (preset === 'taper') setSimLoads([360, 420, 210, 140, 720, 60, 0]);
  };

  return (
    <div className="space-y-7 animate-fade-up">
      {/* Header + Sub-Tab */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${theme.goldText}`}>
            Football Tactical Periodization & Injury Prevention
          </div>
          <h2 className="font-serif text-3xl mt-1">
            {loadTab === 'workload' ? 'Matchday Microcycle & GPS Load' : 'NordBord Hamstring & Screening Lab'}
          </h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            {loadTab === 'workload'
              ? 'MD-4 to MD+2 tactical periodization, EWMA ACWR (7d vs 28d), Monotony & Strain, and FIFA Training Centre positional GPS demand comparison.'
              : 'Opar & Timmins eccentric hamstring NordBord force monitoring, bilateral asymmetry tracking, football ROM screening, and non-diagnostic referral criteria.'}
          </p>
        </div>

        <div className={`inline-flex p-1 rounded-full border ${theme.surfaceSubtle}`}>
          <button
            onClick={() => setLoadTab('workload')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              loadTab === 'workload' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Matchday Load</span>
          </button>
          <button
            onClick={() => setLoadTab('nordbord')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
              loadTab === 'nordbord' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>NordBord & Screen</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MATCHDAY MICROCYCLE LOAD */}
      {loadTab === 'workload' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className={`inline-flex p-1 rounded-2xl border ${theme.surfaceSubtle}`}>
              {[
                { id: 'FB-01', label: 'FB-01 · Left Wing-Back (1-Match/Wk Rhythm)' },
                { id: 'W-07', label: 'W-07 · Inverted Winger (Cup Fixture Spike → Deload)' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setWorkloadId(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    workloadId === item.id ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className={`text-[11px] font-mono ${theme.muted}`}>
              FIFA {wlPlayer.position} Match HSR Norm: {wlPosNorm.matchGPS.hsrM[0]}–{wlPosNorm.matchGPS.hsrM[1]} m
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className={`p-5 rounded-3xl border ${theme.surface}`}>
              <div className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>EWMA ACWR</div>
              <div className={`font-serif text-3xl mt-1.5 tabular-nums ${theme.goldText}`}>
                {workload.latest?.acwr.toFixed(2)}
              </div>
              <div className={`text-[11px] font-mono mt-1 ${theme.muted}`}>Monitoring band: 0.80–1.30</div>
            </div>

            <div className={`p-5 rounded-3xl border ${theme.surface}`}>
              <div className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>7-Day Microcycle</div>
              <div className="font-serif text-3xl mt-1.5 tabular-nums">
                {workload.latest?.weeklyTotal} <span className={`text-sm font-mono font-normal ${theme.muted}`}>AU</span>
              </div>
              <div className={`text-[11px] font-mono mt-1 ${theme.muted}`}>
                Acute {workload.latest?.acute} · Chronic {workload.latest?.chronic}
              </div>
            </div>

            <div className={`p-5 rounded-3xl border ${theme.surface}`}>
              <div className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>Match GPS HSR</div>
              <div className="font-serif text-3xl mt-1.5 tabular-nums">
                {wlPlayer.matchGPS.hsrM} <span className={`text-sm font-mono font-normal ${theme.muted}`}>m</span>
              </div>
              <div className={`text-[11px] font-mono mt-1 ${theme.muted}`}>
                Sprint &gt;25 km/h: {wlPlayer.matchGPS.sprintM} m
              </div>
            </div>

            <div className={`p-5 rounded-3xl border ${theme.surface}`}>
              <div className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>Monotony & Wellness</div>
              <div className="font-serif text-3xl mt-1.5 tabular-nums">{workload.latest?.monotony.toFixed(2)}</div>
              <div className={`text-[11px] font-mono mt-1 ${theme.muted}`}>
                Wellness Z: {workload.latest?.wellnessZ >= 0 ? '+' : ''}{workload.latest?.wellnessZ}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-8 space-y-6">
              <div className={`p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                      21-Day Tactical Periodization (MD-4 → MD → MD+2)
                    </div>
                    <h3 className="font-serif text-lg mt-0.5">Daily Session-RPE Load & EWMA Curves</h3>
                  </div>
                </div>
                <div className="h-[240px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={workload.series} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                      <XAxis dataKey="day" tick={{ fontSize: 9.5, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.tooltipBg,
                          borderColor: theme.tooltipBorder,
                          borderRadius: '14px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="load" name="Session Load (AU)" fill="#D4AF6A" fillOpacity={0.38} radius={[4, 4, 0, 0]} />
                      <Line type="monotone" dataKey="acute" name="Acute EWMA (7d)" stroke="#34D399" strokeWidth={2.2} dot={false} />
                      <Line type="monotone" dataKey="chronic" name="Chronic EWMA (28d)" stroke="#38BDF8" strokeWidth={2} dot={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className={`p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
                <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                  EWMA ACWR Progression Band (0.80 – 1.30 Shaded)
                </div>
                <div className="h-[190px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={workload.series} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                      <XAxis dataKey="day" tick={{ fontSize: 9.5, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0.4, 1.8]} tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.tooltipBg,
                          borderColor: theme.tooltipBorder,
                          borderRadius: '14px',
                          fontSize: '12px'
                        }}
                      />
                      <ReferenceArea y1={0.8} y2={1.3} fill="#34D399" fillOpacity={0.1} />
                      <ReferenceLine y={1.5} stroke="#FB7185" strokeDasharray="4 4" />
                      <Area type="monotone" dataKey="acwr" name="EWMA ACWR" stroke="#D4AF6A" strokeWidth={2.4} fill="#D4AF6A" fillOpacity={0.14} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Interactive MD-4 -> MD+2 Simulator */}
            <div className={`xl:col-span-4 p-6 rounded-3xl border flex flex-col justify-between space-y-5 ${theme.surface}`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                      Microcycle Load Planner
                    </div>
                    <h3 className="font-serif text-lg mt-0.5">MD-4 → MD+2 Simulator</h3>
                  </div>
                  <Sliders className={`w-4 h-4 ${theme.goldText}`} />
                </div>

                <div className={`p-4 rounded-2xl border text-center space-y-1 ${theme.surfaceElevated}`}>
                  <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                    Projected End-of-Week ACWR
                  </div>
                  <div className="font-serif text-4xl tabular-nums leading-none">{projected?.acwr.toFixed(2)}</div>
                  <div
                    className={`text-[11px] font-semibold ${
                      projected?.acwr > 1.45
                        ? 'text-rose-400'
                        : projected?.acwr < 0.8
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {projected?.acwr > 1.45
                      ? 'Rapid Spike (>1.45) · Cap MD-3 HSR'
                      : projected?.acwr < 0.8
                        ? 'Taper / Under-Loaded (<0.80)'
                        : 'Optimal Progression (0.80–1.30)'}
                  </div>
                  <div className={`text-[10px] font-mono pt-1 ${theme.muted}`}>
                    Planned 7d: {projected?.weeklyTotal} AU · Monotony {projected?.monotony.toFixed(2)}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  <button onClick={() => applyMicrocyclePreset('taper')} className={`py-1.5 rounded-xl border text-[11px] font-semibold ${theme.surfaceSubtle} ${theme.hover}`}>
                    Taper
                  </button>
                  <button onClick={() => applyMicrocyclePreset('one_match')} className={`py-1.5 rounded-xl border text-[11px] font-semibold ${theme.surfaceSubtle} ${theme.hover}`}>
                    1-Match
                  </button>
                  <button onClick={() => applyMicrocyclePreset('congested')} className={`py-1.5 rounded-xl border text-[11px] font-semibold ${theme.surfaceSubtle} ${theme.hover}`}>
                    2-Match
                  </button>
                </div>

                <div className="space-y-2.5">
                  {['MD-4 (Strength/SSG)', 'MD-3 (Extensive HSR)', 'MD-2 (Speed Primer)', 'MD-1 (Activation)', 'MD (Match 90m)', 'MD+1 (Recovery)', 'MD+2 (Off/Flush)'].map((label, idx) => (
                    <div key={label} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-medium">
                        <span>{label}</span>
                        <span className={`font-mono ${theme.goldText}`}>{simLoads[idx]} AU</span>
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
                        className="w-full accent-[#D4AF6A]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border text-[11px] leading-relaxed ${theme.surfaceSubtle} ${theme.mutedStrong}`}>
                <strong className={theme.goldText}>Guardrail:</strong> ACWR is a training-progression monitoring flag, <em>not</em> a deterministic injury predictor. Always triangulate with MD+2 CMJ & MD-4 NordBord.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: NORDBORD HAMSTRING & FOOTBALL SCREENING */}
      {loadTab === 'nordbord' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className={`inline-flex p-1 rounded-2xl border ${theme.surfaceSubtle}`}>
              {[
                { id: 'FB-01', label: 'FB-01 · Wing-Back (Balanced 5.4%)' },
                { id: 'W-07', label: 'W-07 · Winger (Monitor Flag 11.8%)' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setScreenId(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    screenId === item.id ? theme.goldButton : `${theme.muted} ${theme.hover}`
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <span className={`text-[11px] font-mono ${theme.muted}`}>
              Opar & Timmins Benchmark: 350–450+ N Bilateral · Track Longitudinally on MD-4
            </span>
          </div>

          {/* NordBord Hero Panel */}
          <div className={`p-6 rounded-3xl border grid grid-cols-1 lg:grid-cols-12 gap-6 items-center ${theme.surface}`}>
            <div className="lg:col-span-5 space-y-3">
              <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
                NordBord Eccentric Hamstring Profile ({screenPlayer.id})
              </div>
              <h3 className="font-serif text-2xl">
                {screenPlayer.nordbord.leftN} N (L) · {screenPlayer.nordbord.rightN} N (R)
              </h3>
              <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>
                Relative Bilateral Force: <strong className={theme.goldText}>{playerNordRel} N/kg</strong>. Per Opar & Timmins (PubMed), building high bilateral eccentric strength is the primary protective factor for high-speed running hamstring resilience; asymmetry is monitored across repeated MD-4 sessions.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-3 gap-3 text-center">
              <div className={`p-4 rounded-2xl border ${theme.surfaceElevated}`}>
                <div className={`text-[10px] uppercase ${theme.muted}`}>Left Limb</div>
                <div className="font-mono text-2xl font-bold mt-1">{screenPlayer.nordbord.leftN} N</div>
                <div className={`text-[10px] font-mono mt-0.5 text-emerald-400`}>
                  +{screenPlayer.nordbord.leftN - screenPlayer.nordbord.baselineLeftN} N vs Base
                </div>
              </div>
              <div className={`p-4 rounded-2xl border ${theme.surfaceElevated}`}>
                <div className={`text-[10px] uppercase ${theme.muted}`}>Right Limb</div>
                <div className="font-mono text-2xl font-bold mt-1">{screenPlayer.nordbord.rightN} N</div>
                <div className={`text-[10px] font-mono mt-0.5 ${screenPlayer.nordbord.rightN >= screenPlayer.nordbord.baselineRightN ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {screenPlayer.nordbord.rightN - screenPlayer.nordbord.baselineRightN >= 0 ? '+' : ''}
                  {screenPlayer.nordbord.rightN - screenPlayer.nordbord.baselineRightN} N vs Base
                </div>
              </div>
              <div className={`p-4 rounded-2xl border ${theme.surfaceElevated}`}>
                <div className={`text-[10px] uppercase ${theme.muted}`}>Interlimb Asym</div>
                <div className={`font-mono text-2xl font-bold mt-1 ${playerNordAsym.pct >= 15 ? 'text-rose-400' : playerNordAsym.pct >= 10 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {playerNordAsym.pct}%
                </div>
                <div className={`text-[10px] font-mono mt-0.5 ${theme.muted}`}>{playerNordAsym.dominant}</div>
              </div>
            </div>
          </div>

          {/* Football Mobility Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {screenMobility.map((m) => {
              const asym = m.bilateral ? computeBilateralAsymmetry(m.curL, m.curR) : null;
              return (
                <div key={m.id} className={`p-5 rounded-3xl border space-y-3 ${theme.surface}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className={`text-[10px] uppercase tracking-wider ${theme.muted}`}>
                        {m.bilateral ? 'Bilateral Screen (L → R)' : 'Global Screen'}
                      </div>
                      <h4 className="font-serif text-lg mt-0.5">{m.name}</h4>
                    </div>
                    {asym ? (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold ${asym.pct < 10 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}`}>
                        Asym {asym.pct}%
                      </span>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${theme.goldBg}`}>
                        {m.cur} {m.unit}
                      </span>
                    )}
                  </div>
                  {m.bilateral && (
                    <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
                      <div className={`p-2.5 rounded-xl border ${theme.surfaceSubtle}`}>
                        L: <strong>{m.curL} {m.unit}</strong> <span className={theme.muted}>(Base {m.baseL})</span>
                      </div>
                      <div className={`p-2.5 rounded-xl border ${theme.surfaceSubtle}`}>
                        R: <strong>{m.curR} {m.unit}</strong> <span className={theme.muted}>(Base {m.baseR})</span>
                      </div>
                    </div>
                  )}
                  <p className={`text-xs leading-relaxed ${theme.muted}`}>{m.protocol}</p>
                </div>
              );
            })}
          </div>

          {/* Interactive Football Formula Sandbox + Stop/Referral Guardrails */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className={`xl:col-span-6 p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                    Interactive Football Calculators
                  </div>
                  <h3 className="font-serif text-lg mt-0.5">NordBord Asymmetry & COD Deficit Sandbox</h3>
                </div>
                <Activity className={`w-4 h-4 ${theme.goldText}`} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className={`block text-[10px] uppercase mb-1 ${theme.muted}`}>NordBord Left (N)</label>
                  <input type="number" value={leftN} onChange={(e) => setLeftN(Number(e.target.value))} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
                </div>
                <div>
                  <label className={`block text-[10px] uppercase mb-1 ${theme.muted}`}>NordBord Right (N)</label>
                  <input type="number" value={rightN} onChange={(e) => setRightN(Number(e.target.value))} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
                </div>
                <div>
                  <label className={`block text-[10px] uppercase mb-1 ${theme.muted}`}>505 COD Time (s)</label>
                  <input type="number" step="0.01" value={time505} onChange={(e) => setTime505(Number(e.target.value))} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
                </div>
                <div>
                  <label className={`block text-[10px] uppercase mb-1 ${theme.muted}`}>10 m Sprint Time (s)</label>
                  <input type="number" step="0.01" value={time10m} onChange={(e) => setTime10m(Number(e.target.value))} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3.5 rounded-2xl border ${theme.surfaceElevated}`}>
                  <div className={`text-[10px] uppercase ${theme.muted}`}>NordBord Asymmetry</div>
                  <div className="font-mono text-xl font-bold mt-0.5">{calcAsym.pct}%</div>
                  <div className={`text-[10px] flex items-center gap-1 mt-0.5 ${calcAsym.pct < 10 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {calcAsym.pct < 10 ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {calcAsym.flag}
                  </div>
                </div>
                <div className={`p-3.5 rounded-2xl border ${theme.surfaceElevated}`}>
                  <div className={`text-[10px] uppercase ${theme.muted}`}>COD Deficit (Nimphius)</div>
                  <div className={`font-mono text-xl font-bold mt-0.5 ${theme.goldText}`}>{calcCodDeficit} s</div>
                  <div className={`text-[10px] mt-0.5 ${theme.muted}`}>505 Time − 10 m Sprint</div>
                </div>
              </div>
            </div>

            <div className={`xl:col-span-6 p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
              <div className="flex items-center gap-2 text-rose-400">
                <ShieldAlert className="w-4 h-4" />
                <span className="text-[10px] uppercase tracking-[0.18em] font-semibold">
                  Clinical Boundary · Stop & Medical Referral Criteria
                </span>
              </div>
              <h3 className="font-serif text-lg">Non-Diagnostic Football Screening Protocol</h3>
              <ul className={`space-y-2.5 text-xs leading-relaxed ${theme.mutedStrong}`}>
                {STOP_REFERRAL_CRITERIA.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
