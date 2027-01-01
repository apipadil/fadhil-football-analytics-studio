import React, { useMemo, useRef, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import {
  Upload,
  Download,
  FileSpreadsheet,
  ShieldAlert,
  ShieldCheck,
  Lock,
  Plus,
  Trash2,
  Activity
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { STOP_REFERRAL_CRITERIA } from '../data/footballData.js';
import { BiomechanicalHamstringDiagram } from './PlayerVisuals';
import {
  COACH_LAB_CSV_TEMPLATE_HEADER,
  computeBilateralAsymmetry,
  computeCoachLabSummary,
  computeSeriesStats,
  exportNordbordToCSV,
  exportRowsToCSV,
  formatNum
} from '../services/footballAnalytics.js';

export function CoachLab() {
  const {
    theme,
    darkMode,
    nordbordRecords,
    nordbordSourceLabel,
    testResults,
    testSourceLabel,
    importCoachLabFile,
    addNordbordRecord,
    deleteNordbordRecord,
    deleteTestResult,
    clearCoachLabData,
    setAddModalOpen,
    showToast
  } = usePerformance();

  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [nordChartMode, setNordChartMode] = useState('force'); // 'force' | 'asymmetry'
  const [activeTableTab, setActiveTableTab] = useState('nordbord'); // 'nordbord' | 'testing'
  const [showManualNord, setShowManualNord] = useState(false);
  const [selectedTestKey, setSelectedTestKey] = useState('');
  const [selectedTrendAthlete, setSelectedTrendAthlete] = useState('');

  const [manualNord, setManualNord] = useState({
    athlete_id: '',
    date: new Date().toISOString().slice(0, 10),
    left_n: '',
    right_n: '',
    cmj_cm: '',
    notes: ''
  });

  const summary = useMemo(
    () => computeCoachLabSummary(nordbordRecords, testResults),
    [nordbordRecords, testResults]
  );

  const hasAnyData = nordbordRecords.length > 0 || testResults.length > 0;

  // Unique imported physical test metrics
  const allTestTypes = useMemo(() => {
    const map = new Map();
    testResults.forEach((r) => {
      const key = `${r.test}|${r.unit}`;
      if (!map.has(key)) map.set(key, { key, test: r.test, unit: r.unit });
    });
    return Array.from(map.values());
  }, [testResults]);

  const effectiveTestKey = useMemo(() => {
    if (allTestTypes.some((t) => t.key === selectedTestKey)) return selectedTestKey;
    const cmj = allTestTypes.find((t) => t.test.toLowerCase().includes('cmj'));
    return cmj?.key || allTestTypes[0]?.key || '';
  }, [allTestTypes, selectedTestKey]);

  const [activeTestName, activeTestUnit] = effectiveTestKey ? effectiveTestKey.split('|') : ['', ''];

  const squadTestChart = useMemo(() => {
    if (!activeTestName || !activeTestUnit) return { rows: [], avg: null, polarity: 'higher' };
    const latestMap = new Map();
    testResults
      .filter((r) => r.test === activeTestName && r.unit === activeTestUnit)
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((r) => latestMap.set(r.athlete_id, r));
    const rows = Array.from(latestMap.values());
    const stats = rows.length
      ? computeSeriesStats([rows[0]], testResults, activeTestName, activeTestUnit)
      : null;
    const polarity = stats?.meta?.polarity || 'higher';
    rows.sort((a, b) => (polarity === 'lower' ? a.value - b.value : b.value - a.value));
    const avg = rows.length
      ? Number((rows.reduce((s, r) => s + r.value, 0) / rows.length).toFixed(2))
      : null;
    return { rows, avg, polarity };
  }, [testResults, activeTestName, activeTestUnit]);

  const trendAthletes = useMemo(() => {
    if (!activeTestName || !activeTestUnit) return [];
    const counts = new Map();
    testResults
      .filter((r) => r.test === activeTestName && r.unit === activeTestUnit)
      .forEach((r) => counts.set(r.athlete_id, (counts.get(r.athlete_id) || 0) + 1));
    return Array.from(counts.entries())
      .filter(([, n]) => n >= 2)
      .map(([id]) => id);
  }, [testResults, activeTestName, activeTestUnit]);

  const activeTrendAthlete = trendAthletes.includes(selectedTrendAthlete)
    ? selectedTrendAthlete
    : trendAthletes[0] || '';

  const activeTrendStats = useMemo(() => {
    if (!activeTrendAthlete || !activeTestName || !activeTestUnit) return null;
    const rows = testResults.filter((r) => r.athlete_id === activeTrendAthlete);
    return computeSeriesStats(rows, testResults, activeTestName, activeTestUnit);
  }, [activeTrendAthlete, activeTestName, activeTestUnit, testResults]);

  const processFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importCoachLabFile(String(reader.result || ''), file.name, true);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    processFile(file);
  };

  const handleDownloadTemplate = () => {
    const csvContent = `${COACH_LAB_CSV_TEMPLATE_HEADER}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'coach_lab_csv_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded blank Coach Lab CSV template (header only — zero dummy rows).', 'info');
  };

  const handleExportCurrentCSV = () => {
    if (activeTableTab === 'nordbord' && nordbordRecords.length > 0) {
      const csv = exportNordbordToCSV(nordbordRecords);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'coach_lab_nordbord_export.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported local NordBord CSV.', 'success');
      return;
    }
    if (testResults.length > 0) {
      const csv = exportRowsToCSV(testResults);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'coach_lab_testing_export.csv';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Exported local physical testing CSV.', 'success');
    }
  };

  const handleManualNordSubmit = (e) => {
    e.preventDefault();
    const ok = addNordbordRecord({
      athlete_id: manualNord.athlete_id,
      date: manualNord.date,
      left_n: manualNord.left_n,
      right_n: manualNord.right_n,
      notes: manualNord.notes
    });
    if (ok) {
      if (manualNord.cmj_cm && Number(manualNord.cmj_cm) > 0) {
        importCoachLabFile(
          `date,athlete_id,test,value,unit\n${manualNord.date},${manualNord.athlete_id.trim()},Countermovement Jump (CMJ),${Number(manualNord.cmj_cm)},cm`,
          'manual_cmj_entry.csv',
          true
        );
      }
      setManualNord({
        athlete_id: '',
        date: new Date().toISOString().slice(0, 10),
        left_n: '',
        right_n: '',
        cmj_cm: '',
        notes: ''
      });
      setShowManualNord(false);
    }
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.json,text/csv,application/json"
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Editorial Masthead */}
      <div
        className={`pb-5 border-b-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${
          darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
              <span className="w-2 h-2 bg-[#E11D48] inline-block" />
              Coach Utility · 100% Local Browser Processing
            </span>
            <span className={`inline-flex items-center gap-1 text-xs font-mono ${theme.muted}`}>
              <Lock className="w-3 h-3" />
              Files never leave your device · Zero dummy data
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl mt-1.5">Coach Lab (CSV Import)</h2>
          <p className={`text-sm mt-1.5 max-w-2xl ${theme.muted}`}>
            Private athlete screening tool for Strength &amp; Conditioning coaches. Upload your squad&apos;s real NordBord hamstring &amp; physical testing logs (.csv or .json) to compute live L/R asymmetry, squad averages, and &gt;15% clinical alert flags locally.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Download CSV Template</span>
          </button>
          <button
            type="button"
            onClick={() => setShowManualNord((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log NordBord</span>
          </button>
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Log Lab Test</span>
          </button>
          {hasAnyData && (
            <>
              <button
                type="button"
                onClick={handleExportCurrentCSV}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={clearCoachLabData}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border text-xs font-medium text-[#E11D48] ${theme.surface} ${theme.hover}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Local Data</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Drag & Drop Client-Side Upload Zone */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xs border-2 border-dashed p-6 sm:p-8 transition-colors ${
          isDragging
            ? 'border-[#E11D48] bg-[#E11D48]/5'
            : darkMode
              ? 'border-[#2E3648] bg-[#131720]'
              : 'border-[#CFC9BC] bg-[#FBF9F4]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xs bg-[#E11D48]/10 text-[#E11D48] flex items-center justify-center shrink-0">
                <Upload className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif text-lg leading-tight">
                  Drop your squad&apos;s NordBord &amp; Physical Testing file here (.csv or .json)
                </h3>
                <p className={`text-xs ${theme.muted}`}>
                  Processed 100% in your browser via local JavaScript — zero server upload, zero cloud storage.
                </p>
              </div>
            </div>

            <div className={`p-3 rounded-xs border text-[11px] font-mono leading-relaxed ${theme.surface}`}>
              <div className={`text-[10px] uppercase tracking-wider mb-1 ${theme.muted}`}>
                Supported Standard CSV Columns (or 5-col date,athlete_id,test,value,unit):
              </div>
              <code className={theme.goldText}>{COACH_LAB_CSV_TEMPLATE_HEADER}</code>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xs text-xs font-semibold ${theme.goldButton}`}
            >
              <Upload className="w-4 h-4" />
              <span>Select CSV / JSON File</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xs border text-xs font-medium ${theme.surface} ${theme.hover}`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Download CSV Template</span>
            </button>
          </div>
        </div>
      </section>

      {/* Optional Quick Manual NordBord + CMJ Entry Form */}
      {showManualNord && (
        <section className={`p-5 rounded-xs border border-t-2 border-t-[#E11D48] space-y-4 ${theme.surface}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-base">Log Real Single NordBord &amp; CMJ Screening</h3>
              <p className={`text-xs ${theme.muted}`}>Stored strictly in browser localStorage — never sent externally.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowManualNord(false)}
              className={`px-2.5 py-1 rounded-xs border text-xs ${theme.surfaceSubtle} ${theme.hover}`}
            >
              Close
            </button>
          </div>
          <form onSubmit={handleManualNordSubmit} className="grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs items-end">
            <div className="sm:col-span-2">
              <label className={`block text-[11px] mb-1 ${theme.muted}`}>Player Name / ID *</label>
              <input
                type="text"
                required
                placeholder="e.g. Athlete A-01"
                value={manualNord.athlete_id}
                onChange={(e) => setManualNord({ ...manualNord, athlete_id: e.target.value })}
                className={`w-full px-3 py-2 rounded-xs border outline-none ${theme.input}`}
              />
            </div>
            <div>
              <label className={`block text-[11px] mb-1 ${theme.muted}`}>Date *</label>
              <input
                type="date"
                required
                value={manualNord.date}
                onChange={(e) => setManualNord({ ...manualNord, date: e.target.value })}
                className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`}
              />
            </div>
            <div>
              <label className={`block text-[11px] mb-1 ${theme.muted}`}>Left Hamstring (N) *</label>
              <input
                type="number"
                step="any"
                min="1"
                required
                placeholder="415"
                value={manualNord.left_n}
                onChange={(e) => setManualNord({ ...manualNord, left_n: e.target.value })}
                className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`}
              />
            </div>
            <div>
              <label className={`block text-[11px] mb-1 ${theme.muted}`}>Right Hamstring (N) *</label>
              <input
                type="number"
                step="any"
                min="1"
                required
                placeholder="398"
                value={manualNord.right_n}
                onChange={(e) => setManualNord({ ...manualNord, right_n: e.target.value })}
                className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`}
              />
            </div>
            <div>
              <label className={`block text-[11px] mb-1 ${theme.muted}`}>CMJ (cm, opt.)</label>
              <input
                type="number"
                step="any"
                min="1"
                placeholder="42.5"
                value={manualNord.cmj_cm}
                onChange={(e) => setManualNord({ ...manualNord, cmj_cm: e.target.value })}
                className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`}
              />
            </div>
            <div className="sm:col-span-5">
              <label className={`block text-[11px] mb-1 ${theme.muted}`}>Session Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g. MD-4 morning screen, bilateral Nordic"
                value={manualNord.notes}
                onChange={(e) => setManualNord({ ...manualNord, notes: e.target.value })}
                className={`w-full px-3 py-2 rounded-xs border outline-none ${theme.input}`}
              />
            </div>
            <div>
              <button
                type="submit"
                className={`w-full py-2 rounded-xs font-semibold ${theme.goldButton}`}
              >
                Save Entry
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Interactive Posterior Lower-Body Biomechanical Telemetry Diagram */}
      <BiomechanicalHamstringDiagram nordbordRecords={nordbordRecords} />

      {/* Pre-Upload Guidance (Zero Dummy Data — Intentional Tool State) */}
      {!hasAnyData ? (
        <section className={`rounded-xs border overflow-hidden ${theme.surface}`}>
          <div className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${theme.divider}`}>
            <div className="p-5 space-y-1.5">
              <div className="opta-kicker text-[#E11D48]">Step 1 · Template</div>
              <h4 className="font-serif text-base">Prepare Real Athlete CSV</h4>
              <p className={`text-xs leading-relaxed ${theme.muted}`}>
                Click <strong>Download CSV Template</strong> to get exact headers (<code className="font-mono text-[11px]">player_name</code>, <code className="font-mono text-[11px]">date</code>, <code className="font-mono text-[11px]">left_hamstring_n</code>, <code className="font-mono text-[11px]">right_hamstring_n</code>, <code className="font-mono text-[11px]">asymmetry_pct</code>, <code className="font-mono text-[11px]">cmj_cm</code>). Existing 5-column testing CSVs are also auto-detected.
              </p>
            </div>
            <div className="p-5 space-y-1.5">
              <div className="opta-kicker text-[#E11D48]">Step 2 · Instant Math</div>
              <h4 className="font-serif text-base">Automatic Asymmetry &amp; Squad Avg</h4>
              <p className={`text-xs leading-relaxed ${theme.muted}`}>
                On upload, the browser calculates exact L/R force differences (<code className="font-mono text-[11px]">|L − R| / max(L, R)</code>), squad averages, longitudinal SWC/MDC95, and visual charts immediately—without uploading data to any external server.
              </p>
            </div>
            <div className="p-5 space-y-1.5">
              <div className="opta-kicker text-[#E11D48]">Step 3 · Clinical Flag</div>
              <h4 className="font-serif text-base">&gt;15% Asymmetry Guardrail</h4>
              <p className={`text-xs leading-relaxed ${theme.muted}`}>
                Any athlete showing <strong>&gt;15% bilateral hamstring asymmetry</strong> is automatically flagged in red for non-diagnostic load review or physiotherapy referral. Zero placeholder metrics are shown prior to upload.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Automatic >15% Asymmetry Warning Banner */}
          {summary.flaggedAthletes.length > 0 && (
            <section
              className={`p-4 rounded-xs border flex flex-col sm:flex-row sm:items-start gap-3 ${
                darkMode
                  ? 'bg-[#2A1418] border-[#7F1D1D] text-[#FECDD3]'
                  : 'bg-[#FFF1F2] border-[#FDA4AF] text-[#881337]'
              }`}
            >
              <ShieldAlert className="w-5 h-5 text-[#E11D48] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <div className="font-semibold">
                  Clinical Asymmetry Flag (&gt;15%): {summary.flaggedAthletes.length}{' '}
                  {summary.flaggedAthletes.length === 1 ? 'athlete requires' : 'athletes require'} review
                </div>
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {summary.flaggedAthletes.map((a) => (
                    <span
                      key={`${a.athlete_id}-${a.date}`}
                      className={`px-2 py-0.5 rounded-xs border font-mono text-[11px] font-semibold ${
                        darkMode
                          ? 'bg-[#3F161D] border-[#9F1239] text-[#FDA4AF]'
                          : 'bg-white border-[#FB7185] text-[#BE123C]'
                      }`}
                    >
                      {a.athlete_id}: {a.asymmetryPct.toFixed(1)}% ({a.left_n}N L / {a.right_n}N R)
                    </span>
                  ))}
                </div>
                <p className="text-[11px] opacity-85 pt-0.5">
                  Non-diagnostic coaching threshold: cross-check warm-up standardization, recent sprint load, and refer to club physiotherapy if accompanied by pain or persistent deficit.
                </p>
              </div>
            </section>
          )}

          {/* 4-Column Real Squad KPI Strip */}
          <section
            className={`rounded-xs border border-t-2 border-t-[#E11D48] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x tabular-nums ${theme.surface} ${theme.divider}`}
          >
            <div className="p-4">
              <div className={`text-[11px] ${theme.muted}`}>Athletes Screened</div>
              <div className={`font-mono text-2xl font-semibold mt-1 ${theme.goldText}`}>
                {summary.athleteCount}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {summary.totalNordbordRows} NordBord · {summary.totalTestRows} lab rows
              </div>
            </div>

            <div className="p-4">
              <div className={`text-[11px] ${theme.muted}`}>Squad Avg Hamstring Force</div>
              <div className="font-mono text-2xl font-semibold mt-1">
                {summary.squadAvgMeanN !== null ? `${summary.squadAvgMeanN} N` : '—'}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {summary.squadAvgLeftN !== null
                  ? `L ${summary.squadAvgLeftN} N · R ${summary.squadAvgRightN} N`
                  : 'No NordBord rows yet'}
              </div>
            </div>

            <div className="p-4">
              <div className={`text-[11px] ${theme.muted}`}>Squad Avg Asymmetry</div>
              <div
                className={`font-mono text-2xl font-semibold mt-1 ${
                  summary.flaggedAthletes.length > 0 ? 'text-[#E11D48]' : ''
                }`}
              >
                {summary.squadAvgAsymPct !== null ? `${summary.squadAvgAsymPct}%` : '—'}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 ${theme.muted}`}>
                {summary.flaggedAthletes.length > 0
                  ? `${summary.flaggedAthletes.length} flagged > 15% threshold`
                  : summary.latestNordbordByAthlete.length > 0
                    ? '0 athletes above 15% flag'
                    : 'Upload L/R hamstring N'}
              </div>
            </div>

            <div className="p-4">
              <div className={`text-[11px] ${theme.muted}`}>
                {summary.squadAvgCmjCm !== null
                  ? 'Squad Avg CMJ'
                  : activeTestName
                    ? `Squad Avg ${activeTestName}`
                    : 'Physical Testing Avg'}
              </div>
              <div className="font-mono text-2xl font-semibold mt-1">
                {summary.squadAvgCmjCm !== null
                  ? `${summary.squadAvgCmjCm} cm`
                  : squadTestChart.avg !== null
                    ? `${formatNum(squadTestChart.avg)} ${activeTestUnit}`
                    : '—'}
              </div>
              <div className={`text-[11px] font-mono mt-0.5 truncate ${theme.muted}`}>
                {summary.totalNordbordRows > 0 ? nordbordSourceLabel : testSourceLabel}
              </div>
            </div>
          </section>

          {/* Interactive Real Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            {/* Left: NordBord Force & Asymmetry Chart */}
            {summary.latestNordbordByAthlete.length > 0 && (
              <section
                className={`${
                  allTestTypes.length > 0 ? 'xl:col-span-7' : 'xl:col-span-12'
                } rounded-xs border p-5 space-y-4 ${theme.surface}`}
              >
                <div className={`pb-3 border-b flex flex-wrap items-center justify-between gap-2 ${theme.divider}`}>
                  <div>
                    <h3 className="font-serif text-xl">
                      {nordChartMode === 'force'
                        ? 'NordBord Bilateral Hamstring Force (L vs R)'
                        : 'Bilateral Asymmetry % vs 15% Alert Threshold'}
                    </h3>
                    <p className={`text-xs font-mono mt-0.5 ${theme.muted}`}>
                      Latest real observation per athlete · n = {summary.latestNordbordByAthlete.length}
                    </p>
                  </div>
                  <div className={`inline-flex p-0.5 rounded-xs border ${theme.surfaceSubtle}`}>
                    <button
                      type="button"
                      onClick={() => setNordChartMode('force')}
                      className={`px-2.5 py-1 rounded-xs text-[11px] font-mono transition-colors ${
                        nordChartMode === 'force' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                      }`}
                    >
                      Force (N)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNordChartMode('asymmetry')}
                      className={`px-2.5 py-1 rounded-xs text-[11px] font-mono transition-colors ${
                        nordChartMode === 'asymmetry' ? theme.goldButton : `${theme.muted} ${theme.hover}`
                      }`}
                    >
                      Asymmetry %
                    </button>
                  </div>
                </div>

                <div className="h-[290px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {nordChartMode === 'force' ? (
                      <BarChart
                        data={summary.latestNordbordByAthlete}
                        margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} vertical={false} />
                        <XAxis
                          dataKey="athlete_id"
                          tick={{ fontSize: 10.5, fill: theme.tickColor }}
                          interval={0}
                          angle={summary.latestNordbordByAthlete.length > 6 ? -20 : 0}
                          textAnchor={summary.latestNordbordByAthlete.length > 6 ? 'end' : 'middle'}
                        />
                        <YAxis tick={{ fontSize: 10.5, fill: theme.tickColor }} unit=" N" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: theme.tooltipBg,
                            borderColor: theme.tooltipBorder,
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}
                          formatter={(val, name) => [`${val} N`, name]}
                        />
                        {summary.squadAvgMeanN !== null && (
                          <ReferenceLine
                            y={summary.squadAvgMeanN}
                            stroke={darkMode ? '#9CA3AF' : '#52525B'}
                            strokeDasharray="4 4"
                            label={{
                              value: `Squad Avg ${summary.squadAvgMeanN}N`,
                              position: 'insideTopRight',
                              fill: theme.tickColor,
                              fontSize: 10
                            }}
                          />
                        )}
                        <Bar dataKey="left_n" name="Left Hamstring" fill={theme.accentHex} radius={[2, 2, 0, 0]} />
                        <Bar dataKey="right_n" name="Right Hamstring" fill={theme.compareHex} radius={[2, 2, 0, 0]} />
                      </BarChart>
                    ) : (
                      <BarChart
                        data={summary.latestNordbordByAthlete}
                        margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} vertical={false} />
                        <XAxis
                          dataKey="athlete_id"
                          tick={{ fontSize: 10.5, fill: theme.tickColor }}
                          interval={0}
                          angle={summary.latestNordbordByAthlete.length > 6 ? -20 : 0}
                          textAnchor={summary.latestNordbordByAthlete.length > 6 ? 'end' : 'middle'}
                        />
                        <YAxis tick={{ fontSize: 10.5, fill: theme.tickColor }} unit="%" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: theme.tooltipBg,
                            borderColor: theme.tooltipBorder,
                            borderRadius: '4px',
                            fontSize: '12px'
                          }}
                          formatter={(val, _n, props) => [
                            `${val}% (${props?.payload?.strongerSide} stronger · Δ${props?.payload?.delta_n} N)`,
                            'Bilateral Asymmetry'
                          ]}
                        />
                        <ReferenceLine
                          y={15}
                          stroke="#E11D48"
                          strokeWidth={1.6}
                          strokeDasharray="5 3"
                          label={{
                            value: '15% Alert Flag',
                            position: 'insideTopRight',
                            fill: '#E11D48',
                            fontSize: 10.5
                          }}
                        />
                        <Bar dataKey="asymmetryPct" name="Asymmetry %" radius={[2, 2, 0, 0]}>
                          {summary.latestNordbordByAthlete.map((entry) => (
                            <Cell
                              key={`${entry.athlete_id}-${entry.date}`}
                              fill={
                                entry.asymmetryPct > 15
                                  ? '#E11D48'
                                  : entry.asymmetryPct >= 10
                                    ? '#D97706'
                                    : '#10B981'
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </section>
            )}

            {/* Right: Physical Testing (CMJ / Sprint / Custom Metrics) Chart */}
            {allTestTypes.length > 0 && (
              <section
                className={`${
                  summary.latestNordbordByAthlete.length > 0 ? 'xl:col-span-5' : 'xl:col-span-12'
                } rounded-xs border p-5 space-y-4 ${theme.surface}`}
              >
                <div className={`pb-3 border-b flex flex-wrap items-center justify-between gap-2 ${theme.divider}`}>
                  <div>
                    <h3 className="font-serif text-xl">{activeTestName}</h3>
                    <p className={`text-xs font-mono mt-0.5 ${theme.muted}`}>
                      Squad latest · Avg {formatNum(squadTestChart.avg)} {activeTestUnit}
                    </p>
                  </div>
                  {allTestTypes.length > 1 && (
                    <select
                      value={effectiveTestKey}
                      onChange={(e) => setSelectedTestKey(e.target.value)}
                      aria-label="Select Physical Testing Metric"
                      className={`px-2.5 py-1.5 rounded-xs border text-xs font-medium outline-none ${theme.input}`}
                    >
                      {allTestTypes.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.test} ({t.unit})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="h-[290px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={squadTestChart.rows}
                      margin={{ top: 10, right: 16, left: 0, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} vertical={false} />
                      <XAxis
                        dataKey="athlete_id"
                        tick={{ fontSize: 10.5, fill: theme.tickColor }}
                        interval={0}
                        angle={squadTestChart.rows.length > 5 ? -20 : 0}
                        textAnchor={squadTestChart.rows.length > 5 ? 'end' : 'middle'}
                      />
                      <YAxis tick={{ fontSize: 10.5, fill: theme.tickColor }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: theme.tooltipBg,
                          borderColor: theme.tooltipBorder,
                          borderRadius: '4px',
                          fontSize: '12px'
                        }}
                        formatter={(val) => [`${val} ${activeTestUnit}`, activeTestName]}
                      />
                      {squadTestChart.avg !== null && (
                        <ReferenceLine
                          y={squadTestChart.avg}
                          stroke={theme.compareHex}
                          strokeDasharray="4 4"
                          label={{
                            value: `Avg ${formatNum(squadTestChart.avg)}`,
                            position: 'insideTopRight',
                            fill: theme.compareHex,
                            fontSize: 10
                          }}
                        />
                      )}
                      <Bar dataKey="value" name={activeTestName} fill={theme.accentHex} radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Longitudinal Trend Mini-Panel when multi-date records exist */}
                {activeTrendStats && activeTrendStats.sorted.length >= 2 && (
                  <div className={`pt-3 border-t space-y-2 ${theme.divider}`}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold">
                        Longitudinal Trend · {activeTrendAthlete} (Δ {activeTrendStats.delta >= 0 ? '+' : ''}
                        {formatNum(activeTrendStats.delta)} {activeTestUnit})
                      </span>
                      {trendAthletes.length > 1 && (
                        <select
                          value={activeTrendAthlete}
                          onChange={(e) => setSelectedTrendAthlete(e.target.value)}
                          className={`px-2 py-1 rounded-xs border text-[11px] font-mono outline-none ${theme.input}`}
                        >
                          {trendAthletes.map((id) => (
                            <option key={id} value={id}>
                              {id}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className="h-[130px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={activeTrendStats.sorted} margin={{ top: 6, right: 12, left: 0, bottom: 4 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} vertical={false} />
                          <XAxis dataKey="date" tick={{ fontSize: 10, fill: theme.tickColor }} />
                          <YAxis tick={{ fontSize: 10, fill: theme.tickColor }} domain={['auto', 'auto']} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: theme.tooltipBg,
                              borderColor: theme.tooltipBorder,
                              borderRadius: '4px',
                              fontSize: '11px'
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke={theme.accentHex}
                            strokeWidth={2}
                            dot={{ r: 3.5, fill: theme.accentHex }}
                          />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Verified Local Data Tables */}
          <section className={`rounded-xs border overflow-hidden ${theme.surface}`}>
            <div className={`px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2 ${theme.divider}`}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTableTab('nordbord')}
                  className={`px-3 py-1.5 rounded-xs border text-xs font-medium transition-colors ${
                    activeTableTab === 'nordbord' ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover}`
                  }`}
                >
                  NordBord Screening ({nordbordRecords.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTableTab('testing')}
                  className={`px-3 py-1.5 rounded-xs border text-xs font-medium transition-colors ${
                    activeTableTab === 'testing' ? theme.goldButton : `${theme.surfaceSubtle} ${theme.hover}`
                  }`}
                >
                  Physical Testing Log ({testResults.length})
                </button>
              </div>
              <span className={`text-[11px] font-mono ${theme.muted}`}>
                Asymmetry Guardrail: ≤10% OK · 10–15% Monitor · &gt;15% Clinical Alert Flag
              </span>
            </div>

            {activeTableTab === 'nordbord' ? (
              nordbordRecords.length === 0 ? (
                <div className={`p-6 text-center text-xs ${theme.muted}`}>
                  No NordBord rows imported yet. Upload a CSV with <code className="font-mono">left_hamstring_n</code> and <code className="font-mono">right_hamstring_n</code> or click <strong>Log NordBord</strong>.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs tabular-nums">
                    <thead>
                      <tr className={`border-b text-[11px] ${theme.divider} ${theme.muted} ${theme.surfaceSubtle}`}>
                        <th className="py-2.5 px-4 text-left font-medium">Player</th>
                        <th className="py-2.5 px-3 text-left font-mono font-medium">Date</th>
                        <th className="py-2.5 px-3 text-right font-mono font-medium">Left (N)</th>
                        <th className="py-2.5 px-3 text-right font-mono font-medium">Right (N)</th>
                        <th className="py-2.5 px-3 text-right font-mono font-medium">Δ L/R (N)</th>
                        <th className="py-2.5 px-3 text-right font-mono font-medium">Asymmetry %</th>
                        <th className="py-2.5 px-3 text-right font-mono font-medium">CMJ (cm)</th>
                        <th className="py-2.5 px-3 text-left font-medium">Status</th>
                        <th className="py-2.5 px-3 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${theme.divider}`}>
                      {[...nordbordRecords]
                        .sort((a, b) => b.date.localeCompare(a.date))
                        .map((r) => {
                          const asym = computeBilateralAsymmetry(r.left_n, r.right_n);
                          const isFlag = (asym.pct ?? 0) > 15;
                          const isMonitor = !isFlag && (asym.pct ?? 0) >= 10;
                          return (
                            <tr key={`${r.athlete_id}-${r.date}`} className={theme.hover}>
                              <td className="py-2.5 px-4 font-semibold">{r.athlete_id}</td>
                              <td className="py-2.5 px-3 font-mono">{r.date}</td>
                              <td className="py-2.5 px-3 text-right font-mono">{r.left_n}</td>
                              <td className="py-2.5 px-3 text-right font-mono">{r.right_n}</td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {Math.abs(r.left_n - r.right_n).toFixed(1)}
                              </td>
                              <td
                                className={`py-2.5 px-3 text-right font-mono font-semibold ${
                                  isFlag ? 'text-[#E11D48]' : isMonitor ? 'text-amber-500' : theme.goldText
                                }`}
                              >
                                {asym.pct !== null ? `${asym.pct.toFixed(1)}%` : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {r.cmj_cm !== null && r.cmj_cm !== undefined ? r.cmj_cm : '—'}
                              </td>
                              <td className="py-2.5 px-3">
                                {isFlag ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-[#E11D48]/15 text-[#E11D48] font-mono text-[10.5px] font-semibold">
                                    <ShieldAlert className="w-3 h-3" />
                                    FLAG &gt;15% ({asym.strongerSide})
                                  </span>
                                ) : isMonitor ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-amber-500/15 text-amber-600 dark:text-amber-400 font-mono text-[10.5px] font-semibold">
                                    MONITOR ({asym.strongerSide})
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-mono text-[10.5px] font-semibold">
                                    <ShieldCheck className="w-3 h-3" />
                                    OK
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => deleteNordbordRecord(r)}
                                  className={`p-1 rounded hover:text-[#E11D48] ${theme.muted}`}
                                  title="Delete row"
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
              )
            ) : testResults.length === 0 ? (
              <div className={`p-6 text-center text-xs ${theme.muted}`}>
                No physical testing rows imported yet. Upload a CSV containing <code className="font-mono">cmj_cm</code> or standard 5-column <code className="font-mono">date,athlete_id,test,value,unit</code>.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs tabular-nums">
                  <thead>
                    <tr className={`border-b text-[11px] ${theme.divider} ${theme.muted} ${theme.surfaceSubtle}`}>
                      <th className="py-2.5 px-4 text-left font-medium">Player</th>
                      <th className="py-2.5 px-3 text-left font-mono font-medium">Date</th>
                      <th className="py-2.5 px-3 text-left font-medium">Test Component</th>
                      <th className="py-2.5 px-3 text-right font-mono font-medium">Value</th>
                      <th className="py-2.5 px-3 text-left font-mono font-medium">Unit</th>
                      <th className="py-2.5 px-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${theme.divider}`}>
                    {[...testResults]
                      .sort((a, b) => b.date.localeCompare(a.date))
                      .map((r) => (
                        <tr key={`${r.athlete_id}-${r.test}-${r.unit}-${r.date}`} className={theme.hover}>
                          <td className="py-2.5 px-4 font-semibold">{r.athlete_id}</td>
                          <td className="py-2.5 px-3 font-mono">{r.date}</td>
                          <td className="py-2.5 px-3">{r.test}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold">{formatNum(r.value)}</td>
                          <td className="py-2.5 px-3 font-mono">{r.unit}</td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => deleteTestResult(r)}
                              className={`p-1 rounded hover:text-[#E11D48] ${theme.muted}`}
                              title="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* Non-Diagnostic Clinical Stop-and-Referral Guardrails */}
      <section className={`p-4 rounded-xs border text-xs space-y-1.5 ${theme.surfaceSubtle}`}>
        <div className="font-mono font-semibold text-[11px] uppercase tracking-wider">
          Non-Diagnostic Screening &amp; Clinical Referral Protocol
        </div>
        <p className={theme.muted}>
          {STOP_REFERRAL_CRITERIA.join(' · ')}
        </p>
      </section>
    </div>
  );
}
