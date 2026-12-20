import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Activity,
  Gauge,
  ShieldCheck,
  ShieldAlert,
  Upload,
  Download,
  Plus,
  Trash2,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { STOP_REFERRAL_CRITERIA } from '../data/footballData.js';
import {
  computeBilateralAsymmetry,
  exportNordbordToCSV
} from '../services/footballAnalytics.js';
import {
  computeMetricRankInPool,
  computePositionAveragesFromPool
} from '../utils/scoutingIntelligence.js';
import {
  fetchSkillCornerData,
  getCachedSkillCornerData
} from '../services/skillcornerClient.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';

export function MatchdayLoadLab() {
  const {
    theme,
    darkMode,
    loadTab,
    setLoadTab,
    euroPlayers,
    allRealPlayers,
    selectedAthleteId,
    setSelectedAthleteId,
    activePlayer,
    nordbordRecords,
    nordbordSourceLabel,
    playerNordbordRecords,
    importNordbordFile,
    addNordbordRecord,
    deleteNordbordRecord,
    clearNordbordRecords,
    showToast
  } = usePerformance();

  const fileInputRef = useRef(null);

  // SkillCorner lazy state (ONLY fetched if user opens Matchday Physical sub-tab!)
  const [scData, setScData] = useState(() => getCachedSkillCornerData());
  const [scLoading, setScLoading] = useState(false);
  const [scError, setScError] = useState(null);
  const [scPlayerId, setScPlayerId] = useState(null);

  // Blank client NordBord entry form (zero prefilled fake numbers!)
  const [nordForm, setNordForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    left_n: '',
    right_n: '',
    mass_kg: '',
    notes: ''
  });

  useEffect(() => {
    if (loadTab !== 'matchday_physical') return undefined;
    const cached = getCachedSkillCornerData();
    if (cached) {
      setScData(cached);
      setScLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    let cancelled = false;
    setScLoading(true);
    setScError(null);
    fetchSkillCornerData(controller.signal)
      .then((payload) => {
        if (cancelled) return;
        setScData(payload);
        setScLoading(false);
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortError') return;
        setScError('Unable to load SkillCorner Open Data (A-League 2024/25).');
        setScLoading(false);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [loadTab]);

  const euroRoster = useMemo(
    () => allRealPlayers.filter((p) => p.sourceType === 'euro2024' && p.position !== 'GK'),
    [allRealPlayers]
  );

  const activeEuroPlayer = useMemo(
    () => euroRoster.find((p) => p.id === selectedAthleteId) || euroRoster[0] || null,
    [euroRoster, selectedAthleteId]
  );

  const euroPosCohort = useMemo(
    () => (activeEuroPlayer ? euroPlayers.filter((p) => p.position === activeEuroPlayer.position) : []),
    [euroPlayers, activeEuroPlayer]
  );

  const euroPosAvg = useMemo(
    () => (activeEuroPlayer ? computePositionAveragesFromPool(euroPlayers, activeEuroPlayer.position) : null),
    [euroPlayers, activeEuroPlayer]
  );

  const euroPressRank = useMemo(
    () => (activeEuroPlayer ? computeMetricRankInPool(activeEuroPlayer, euroPosCohort, 'pressuresPer90') : null),
    [activeEuroPlayer, euroPosCohort]
  );

  const euroPressPeersChart = useMemo(() => {
    if (!activeEuroPlayer || !euroPosCohort.length) return [];
    const sorted = [...euroPosCohort].sort((a, b) => b.metrics.pressuresPer90 - a.metrics.pressuresPer90);
    const top7 = sorted.slice(0, 7);
    if (!top7.some((p) => p.id === activeEuroPlayer.id)) {
      top7.push(activeEuroPlayer);
    }
    return top7.map((p) => ({
      id: p.id,
      name: p.name.split(' ').slice(0, 2).join(' '),
      pressures: p.metrics.pressuresPer90,
      counterpress: p.metrics.counterpressPer90
    }));
  }, [activeEuroPlayer, euroPosCohort]);

  // SkillCorner Matchday Physical helpers
  const scPlayers = useMemo(
    () =>
      (scData?.players || []).map((p) => ({
        ...p,
        metaText: `${p.matches}m · ${Math.round(p.physical.totalDistM)}m/match`
      })),
    [scData]
  );

  const activeScPlayer = useMemo(() => {
    if (!scPlayers.length) return null;
    return scPlayers.find((p) => p.id === scPlayerId) || scPlayers[0];
  }, [scPlayers, scPlayerId]);

  const scPosCohort = useMemo(
    () => (activeScPlayer ? scPlayers.filter((p) => p.position === activeScPlayer.position) : []),
    [scPlayers, activeScPlayer]
  );

  const scHsrPeersChart = useMemo(() => {
    if (!activeScPlayer || !scPosCohort.length) return [];
    const sorted = [...scPosCohort]
      .filter((p) => p.matches >= 5)
      .sort((a, b) => (b.physical.hsrDistM || 0) - (a.physical.hsrDistM || 0));
    const top7 = sorted.slice(0, 7);
    if (!top7.some((p) => p.id === activeScPlayer.id)) {
      top7.push(activeScPlayer);
    }
    return top7.map((p) => ({
      id: p.id,
      name: p.shortName,
      hsr: Math.round(p.physical.hsrDistM || 0),
      sprint: Math.round(p.physical.sprintDistM || 0)
    }));
  }, [activeScPlayer, scPosCohort]);

  // NordBord handlers (100% client-imported or client-logged real data)
  const latestNord = playerNordbordRecords[playerNordbordRecords.length - 1] || null;
  const latestNordAsym = latestNord
    ? computeBilateralAsymmetry(latestNord.left_n, latestNord.right_n)
    : null;
  const latestNordRel =
    latestNord && latestNord.mass_kg
      ? Number((((latestNord.left_n + latestNord.right_n) / 2) / latestNord.mass_kg).toFixed(2))
      : null;

  const handleNordFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importNordbordFile(String(reader.result || ''), file.name, true);
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleDownloadNordSchema = () => {
    const schema = 'date,athlete_id,left_n,right_n,mass_kg,notes\n';
    const blob = new Blob([schema], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nordbord_schema_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded blank NordBord CSV schema (zero dummy rows).', 'info');
  };

  const handleExportNordCSV = () => {
    if (!nordbordRecords.length) return;
    const csv = exportNordbordToCSV(nordbordRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nordbord_real_records.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported local NordBord CSV records.', 'success');
  };

  const handleNordSubmit = (e) => {
    e.preventDefault();
    const ok = addNordbordRecord({
      ...nordForm,
      athlete_id: selectedAthleteId
    });
    if (ok) {
      setNordForm((prev) => ({ ...prev, left_n: '', right_n: '', notes: '' }));
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.json,text/csv,application/json"
        onChange={handleNordFileImport}
        className="hidden"
      />

      {/* Header */}
      <div className={`pb-5 border-b-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
              <span className="w-2 h-2 bg-[#E11D48] inline-block" />
              100% Real Data · StatsBomb + SkillCorner + Client NordBord
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">
            {loadTab === 'matchday_events'
              ? 'Matchday Event Demand (UEFA Euro 2024)'
              : loadTab === 'matchday_physical'
                ? 'Matchday Physical Output (SkillCorner A-League)'
                : 'NordBord Eccentric Hamstring Lab'}
          </h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            {loadTab === 'matchday_events'
              ? 'Real matchday pressing, counter-pressing, carrying, and defensive volume from Hudl StatsBomb Open Data (166 Euro 2024 players).'
              : loadTab === 'matchday_physical'
                ? 'Real optical tracking matchday distances (Total, HSR >20 km/h, Sprint >25 km/h, TIP vs OTIP) from SkillCorner Open Data.'
                : 'Client-side NordBord screening log (import CSV/JSON or log your own real athlete Newton readings — zero fabricated data).'}
          </p>
        </div>

        <div className={`inline-flex flex-wrap p-0.5 rounded-lg border ${theme.surfaceSubtle}`}>
          <button
            type="button"
            onClick={() => setLoadTab('matchday_events')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              loadTab === 'matchday_events' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Matchday Events</span>
          </button>
          <button
            type="button"
            onClick={() => setLoadTab('matchday_physical')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              loadTab === 'matchday_physical' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <Gauge className="w-3.5 h-3.5" />
            <span>Matchday Physical</span>
          </button>
          <button
            type="button"
            onClick={() => setLoadTab('nordbord')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              loadTab === 'nordbord' ? theme.goldButton : `${theme.muted} ${theme.hover}`
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>NordBord Lab</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: REAL STATSBOMB MATCHDAY EVENT DEMAND */}
      {loadTab === 'matchday_events' && activeEuroPlayer && (
        <div className="space-y-6">
          <div className={`p-4 rounded-xl border grid grid-cols-1 lg:grid-cols-12 gap-4 items-end ${theme.surface}`}>
            <div className="lg:col-span-6">
              <PlayerSearchPicker
                players={euroRoster}
                value={activeEuroPlayer.id}
                onChange={setSelectedAthleteId}
                label={`UEFA Euro 2024 Player (${euroRoster.length} Real Outfield Pool)`}
                accentHex={theme.accentHex}
                placeholder="Search Euro 2024 player, nation, or position..."
                ariaLabel="Select Euro 2024 player for Matchday Event Demand"
              />
            </div>
            <div className={`lg:col-span-6 text-xs font-mono lg:text-right ${theme.muted}`}>
              Source: Hudl StatsBomb Open Data · {activeEuroPlayer.position} Cohort (n = {euroPosCohort.length})
            </div>
          </div>

          <div className={`rounded-xl border grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x tabular-nums ${theme.surface} ${theme.divider}`}>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Tournament Exposure</div>
              <div className="font-mono text-2xl font-semibold mt-1">{activeEuroPlayer.minutes} min</div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {activeEuroPlayer.matches} matches · {(activeEuroPlayer.minutes / 90).toFixed(1)}×90
              </div>
            </div>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Pressures / 90</div>
              <div className={`font-mono text-2xl font-semibold mt-1 ${theme.goldText}`}>
                {activeEuroPlayer.metrics.pressuresPer90.toFixed(2)}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {euroPressRank ? `Rank #${euroPressRank.rank} of ${euroPressRank.total} ${activeEuroPlayer.position}` : '—'} · Total {activeEuroPlayer.totals.pressures}
              </div>
            </div>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Counter-Pressures / 90</div>
              <div className="font-mono text-2xl font-semibold mt-1">
                {activeEuroPlayer.metrics.counterpressPer90.toFixed(2)}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {activeEuroPlayer.position} Avg: {euroPosAvg?.counterpressPer90?.toFixed(2) ?? '—'}
              </div>
            </div>
            <div className="p-4">
              <div className={`text-xs ${theme.muted}`}>Def. Actions · Prog. Carries / 90</div>
              <div className="font-mono text-2xl font-semibold mt-1">
                {activeEuroPlayer.metrics.defActionsPer90.toFixed(2)}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                Prog Carries: {activeEuroPlayer.metrics.progCarriesPer90.toFixed(2)}/90
              </div>
            </div>
          </div>

          <div className={`p-5 rounded-xl border space-y-3 ${theme.surface}`}>
            <div>
              <h3 className="font-serif text-lg">
                Euro 2024 {activeEuroPlayer.position} Pressing Spectrum (Real Matchday Output)
              </h3>
              <p className={`text-xs ${theme.muted}`}>
                Top {activeEuroPlayer.position} pressers vs {activeEuroPlayer.name} (Pressures per 90 · Hudl StatsBomb Open Data)
              </p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={euroPressPeersChart} layout="vertical" margin={{ top: 4, right: 20, left: 16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.gridStroke} />
                  <XAxis type="number" tick={{ fontSize: 10.5, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.tooltipBg,
                      borderColor: theme.tooltipBorder,
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="pressures" name="Pressures / 90" radius={[0, 4, 4, 0]}>
                    {euroPressPeersChart.map((entry) => (
                      <Cell key={entry.id} fill={entry.id === activeEuroPlayer.id ? theme.accentHex : darkMode ? '#2B313E' : '#C8C4BA'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: REAL SKILLCORNER MATCHDAY PHYSICAL OUTPUT */}
      {loadTab === 'matchday_physical' && (
        <div className="space-y-6">
          {scLoading ? (
            <div className={`p-10 rounded-xl border flex flex-col items-center justify-center gap-3 ${theme.surface}`}>
              <Loader2 className="w-5 h-5 animate-spin text-[#E11D48]" />
              <span className={`text-xs font-mono ${theme.muted}`}>Loading SkillCorner A-League 2024/25 matchday tracking…</span>
            </div>
          ) : scError || !activeScPlayer ? (
            <div className={`p-8 rounded-xl border text-center space-y-2 ${theme.surface}`}>
              <AlertTriangle className="w-5 h-5 mx-auto text-[#E11D48]" />
              <p className={`text-xs ${theme.muted}`}>{scError || 'SkillCorner data unavailable.'}</p>
            </div>
          ) : (
            <>
              <div className={`p-4 rounded-xl border grid grid-cols-1 lg:grid-cols-12 gap-4 items-end ${theme.surface}`}>
                <div className="lg:col-span-6">
                  <PlayerSearchPicker
                    players={scPlayers}
                    value={activeScPlayer.id}
                    onChange={setScPlayerId}
                    label={`SkillCorner A-League 2024/25 Player (${scPlayers.length} Real Profiles)`}
                    accentHex={theme.accentHex}
                    placeholder="Search A-League player, club, or position..."
                    ariaLabel="Select SkillCorner player for Matchday Physical Output"
                  />
                </div>
                <div className={`lg:col-span-6 text-xs font-mono lg:text-right ${theme.muted}`}>
                  Source: SkillCorner Open Data · {activeScPlayer.matches} full matches ({activeScPlayer.avgMinutes}m avg)
                </div>
              </div>

              <div className={`rounded-xl border grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x tabular-nums ${theme.surface} ${theme.divider}`}>
                <div className="p-4">
                  <div className={`text-xs ${theme.muted}`}>Total Distance / Match</div>
                  <div className="font-mono text-2xl font-semibold mt-1">
                    {(activeScPlayer.physical.totalDistM / 1000).toFixed(2)} km
                  </div>
                  <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                    {activeScPlayer.physical.metersPerMin} m/min
                  </div>
                </div>
                <div className="p-4">
                  <div className={`text-xs ${theme.muted}`}>HSR (&gt;20 km/h) / Match</div>
                  <div className={`font-mono text-2xl font-semibold mt-1 ${theme.goldText}`}>
                    {Math.round(activeScPlayer.physical.hsrDistM)} m
                  </div>
                  <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                    TIP {Math.round(activeScPlayer.physical.hsrTipM ?? 0)}m · OTIP {Math.round(activeScPlayer.physical.hsrOtipM ?? 0)}m
                  </div>
                </div>
                <div className="p-4">
                  <div className={`text-xs ${theme.muted}`}>Sprint (&gt;25 km/h) / Match</div>
                  <div className="font-mono text-2xl font-semibold mt-1">
                    {Math.round(activeScPlayer.physical.sprintDistM)} m
                  </div>
                  <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                    TIP {Math.round(activeScPlayer.physical.sprintTipM ?? 0)}m · OTIP {Math.round(activeScPlayer.physical.sprintOtipM ?? 0)}m
                  </div>
                </div>
                <div className="p-4">
                  <div className={`text-xs ${theme.muted}`}>PSV99 · High Accel / Decel</div>
                  <div className="font-mono text-2xl font-semibold mt-1">
                    {activeScPlayer.physical.psv99.toFixed(2)} km/h
                  </div>
                  <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                    Accel {activeScPlayer.physical.highAccel} · Decel {activeScPlayer.physical.highDecel}
                  </div>
                </div>
              </div>

              <div className={`p-5 rounded-xl border space-y-3 ${theme.surface}`}>
                <div>
                  <h3 className="font-serif text-lg">
                    A-League 2024/25 {activeScPlayer.position} Matchday HSR Leaders (Real Tracking)
                  </h3>
                  <p className={`text-xs ${theme.muted}`}>
                    Per-full-match High-Speed Running (&gt;20 km/h, meters) · SkillCorner Open Data (≥5 matches)
                  </p>
                </div>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scHsrPeersChart} layout="vertical" margin={{ top: 4, right: 20, left: 16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.gridStroke} />
                      <XAxis type="number" tick={{ fontSize: 10.5, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.tooltipBg,
                          borderColor: theme.tooltipBorder,
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="hsr" name="HSR Distance (m/match)" radius={[0, 4, 4, 0]}>
                        {scHsrPeersChart.map((entry) => (
                          <Cell key={entry.id} fill={entry.id === activeScPlayer.id ? theme.accentHex : darkMode ? '#2B313E' : '#C8C4BA'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* SUB-TAB 3: NORDBORD LAB (100% REAL CLIENT IMPORT — CLEAN EMPTY STATE) */}
      {loadTab === 'nordbord' && (
        <div className="space-y-6">
          <div className={`p-4 rounded-xl border flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${theme.surface}`}>
            <div className="flex-1 max-w-lg">
              <PlayerSearchPicker
                players={allRealPlayers}
                value={selectedAthleteId}
                onChange={setSelectedAthleteId}
                label={`Select Player for NordBord Lab (${allRealPlayers.length} Real Pool)`}
                accentHex={theme.accentHex}
                placeholder="Search any player or imported athlete..."
                ariaLabel="Select player for NordBord Lab"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import NordBord CSV / JSON</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadNordSchema}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Blank Schema</span>
              </button>
              {nordbordRecords.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleExportNordCSV}
                    className={`px-3 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    onClick={clearNordbordRecords}
                    className={`px-3 py-2 rounded-lg border text-xs font-medium text-[#D46A6A] ${theme.surfaceSubtle} ${theme.hover}`}
                  >
                    Clear All
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Clean Empty State vs Real Imported NordBord Data */}
          {playerNordbordRecords.length === 0 ? (
            <section className={`p-9 rounded-xs border text-center space-y-3 ${theme.surface}`}>
              <div className={`w-11 h-11 mx-auto rounded-full border flex items-center justify-center ${theme.surfaceSubtle}`}>
                <ShieldCheck className={`w-5 h-5 ${theme.muted}`} />
              </div>
              <h3 className="font-serif text-xl">
                No recorded lab/NordBord data for {activePlayer?.name || selectedAthleteId}
              </h3>
              <p className={`text-xs leading-relaxed max-w-xl mx-auto ${theme.muted}`}>
                NordBord eccentric hamstring peak-force records are private club medical/S&amp;C measurements and are not published in Euro 2024 or SkillCorner open datasets. Zero simulated numbers are displayed here—import your real athlete NordBord CSV/JSON file or log a verified test below.
              </p>
              <div className={`text-[11px] font-mono ${theme.muted}`}>
                {nordbordSourceLabel} · Schema: <code>date,athlete_id,left_n,right_n,mass_kg,notes</code>
              </div>
            </section>
          ) : (
            <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
              <div className={`p-5 border-b grid grid-cols-1 lg:grid-cols-12 gap-5 items-center ${theme.divider}`}>
                <div className="lg:col-span-5 space-y-1">
                  <div className="opta-kicker text-[#E11D48]">Client Real NordBord Record · {latestNord.date}</div>
                  <h3 className="font-serif text-lg">{activePlayer?.name || selectedAthleteId}</h3>
                  <p className={`text-xs ${theme.muted}`}>
                    {latestNordRel !== null
                      ? `Relative bilateral force: ${latestNordRel} N/kg (${latestNord.mass_kg} kg)`
                      : 'Add optional body mass (kg) to compute relative N/kg.'}
                  </p>
                </div>
                <div className={`lg:col-span-7 grid grid-cols-3 divide-x text-center tabular-nums ${theme.divider}`}>
                  <div className="px-3">
                    <div className={`text-[11px] ${theme.muted}`}>Left Limb</div>
                    <div className="font-mono text-xl font-semibold mt-0.5">{latestNord.left_n} N</div>
                  </div>
                  <div className="px-3">
                    <div className={`text-[11px] ${theme.muted}`}>Right Limb</div>
                    <div className="font-mono text-xl font-semibold mt-0.5">{latestNord.right_n} N</div>
                  </div>
                  <div className="px-3">
                    <div className={`text-[11px] ${theme.muted}`}>Asymmetry</div>
                    <div className={`font-mono text-xl font-semibold mt-0.5 ${latestNordAsym.pct >= 15 ? 'text-[#D46A6A]' : latestNordAsym.pct >= 10 ? 'text-[#D49B42]' : theme.goldText}`}>
                      {latestNordAsym.pct}%
                    </div>
                    <div className={`text-[11px] ${theme.muted}`}>{latestNordAsym.dominant}</div>
                  </div>
                </div>
              </div>

              {playerNordbordRecords.length > 1 && (
                <div className={`p-5 border-b ${theme.divider}`}>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={playerNordbordRecords} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                        <XAxis dataKey="date" tick={{ fontSize: 10.5, fill: theme.tickColor }} />
                        <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10.5, fill: theme.tickColor }} />
                        <Tooltip contentStyle={{ backgroundColor: theme.tooltipBg, borderColor: theme.tooltipBorder, borderRadius: '8px', fontSize: '12px' }} />
                        <Line type="monotone" dataKey="left_n" name="Left (N)" stroke={theme.accentHex} strokeWidth={2.2} />
                        <Line type="monotone" dataKey="right_n" name="Right (N)" stroke={theme.compareHex} strokeWidth={2.2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead>
                    <tr className={`border-b text-[11px] ${theme.divider} ${theme.muted}`}>
                      <th className="py-2 pl-5 pr-3">Date</th>
                      <th className="py-2 px-3 text-right">Left (N)</th>
                      <th className="py-2 px-3 text-right">Right (N)</th>
                      <th className="py-2 px-3 text-right">Asymmetry</th>
                      <th className="py-2 px-3">Notes</th>
                      <th className="py-2 pl-3 pr-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.divider}`}>
                    {playerNordbordRecords.map((rec) => {
                      const a = computeBilateralAsymmetry(rec.left_n, rec.right_n);
                      return (
                        <tr key={`${rec.athlete_id}-${rec.date}`}>
                          <td className="py-2 pl-5 pr-3 font-mono">{rec.date}</td>
                          <td className="py-2 px-3 text-right font-mono font-semibold">{rec.left_n}</td>
                          <td className="py-2 px-3 text-right font-mono font-semibold">{rec.right_n}</td>
                          <td className="py-2 px-3 text-right font-mono">{a.pct}% ({a.dominant})</td>
                          <td className={`py-2 px-3 ${theme.muted}`}>{rec.notes || '—'}</td>
                          <td className="py-2 pl-3 pr-5 text-right">
                            <button
                              type="button"
                              onClick={() => deleteNordbordRecord(rec)}
                              className="text-[#D46A6A] hover:opacity-80"
                              title="Delete entry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Client Real NordBord Entry Form + Stop/Referral Guardrails */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <form onSubmit={handleNordSubmit} className={`xl:col-span-6 p-5 rounded-xl border space-y-4 ${theme.surface}`}>
              <div>
                <h3 className="font-serif text-base">Log Real NordBord Observation</h3>
                <p className={`text-xs ${theme.muted}`}>
                  Saved strictly in your browser for <strong>{activePlayer?.name || selectedAthleteId}</strong>.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    required
                    value={nordForm.date}
                    onChange={(e) => setNordForm((prev) => ({ ...prev, date: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-lg border font-mono outline-none ${theme.input}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>Body Mass (kg, optional)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 74.5"
                    value={nordForm.mass_kg}
                    onChange={(e) => setNordForm((prev) => ({ ...prev, mass_kg: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-lg border font-mono outline-none ${theme.input}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>Left Limb Peak Force (N)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Enter real Newtons"
                    value={nordForm.left_n}
                    onChange={(e) => setNordForm((prev) => ({ ...prev, left_n: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-lg border font-mono outline-none ${theme.input}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] mb-1 ${theme.muted}`}>Right Limb Peak Force (N)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Enter real Newtons"
                    value={nordForm.right_n}
                    onChange={(e) => setNordForm((prev) => ({ ...prev, right_n: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-lg border font-mono outline-none ${theme.input}`}
                  />
                </div>
              </div>
              <div className="text-xs">
                <label className={`block text-[11px] mb-1 ${theme.muted}`}>Session Notes (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. MD-4 pre-pitch screening, 3 eccentric reps"
                  value={nordForm.notes}
                  onChange={(e) => setNordForm((prev) => ({ ...prev, notes: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-lg border outline-none ${theme.input}`}
                />
              </div>
              <button
                type="submit"
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save Real NordBord Record</span>
              </button>
            </form>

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
