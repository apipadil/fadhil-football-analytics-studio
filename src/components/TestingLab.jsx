import React, { useMemo, useRef } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine
} from 'recharts';
import {
  Upload,
  Download,
  RotateCcw,
  Plus,
  Trash2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Info
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { exportRowsToCSV, formatNum } from '../services/footballAnalytics.js';

export function TestingLab() {
  const {
    theme,
    darkMode,
    testResults,
    datasetSource,
    athleteIds,
    selectedAthleteId,
    setSelectedAthleteId,
    availableTests,
    selectedTestKey,
    setSelectedTestKey,
    activeTestName,
    activeTestUnit,
    activePlayer,
    activePositionSpec,
    seriesStats,
    benchmarkCard,
    benchmarkTier,
    setBenchmarkTier,
    importCSVText,
    deleteTestResult,
    resetDemoDataset,
    setAddModalOpen,
    showToast
  } = usePerformance();

  const fileInputRef = useRef(null);

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importCSVText(String(reader.result || ''), file.name);
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleDownloadCSV = () => {
    const csv = exportRowsToCSV(seriesStats.sorted);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedAthleteId}_${activeTestName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported strict UTF-8 CSV series.', 'success');
  };

  const handleDownloadReport = () => {
    const tableLines = benchmarkCard.items.map(
      (i) =>
        `| ${i.test} (${i.unit}) | ${formatNum(i.latestValue)} | ${i.range ? `${i.range[0]}–${i.range[1]}` : '—'} | ${i.status} |`
    );
    const md = [
      `# Football Positional Physical Benchmark Report — ${selectedAthleteId}`,
      `Position: ${activePositionSpec.label} (${activePlayer.exactRole}) | Benchmark Tier: ${benchmarkTier.toUpperCase()}`,
      `Provenance: ${datasetSource}`,
      ``,
      `## Full Battery Summary`,
      `| Test (Unit) | Latest | ${benchmarkTier.toUpperCase()} Position Norm | Status |`,
      `| --- | --- | --- | --- |`,
      ...tableLines,
      ``,
      `- Derived COD Deficit (505 − 10 m): ${benchmarkCard.codDeficit ?? 'N/A'} s (Nimphius et al.)`,
      `- NordBord Interlimb Asymmetry: ${benchmarkCard.nordbordAsym.pct}% (${benchmarkCard.nordbordAsym.flag})`,
      `- Transparent Role-Fit Index: ${benchmarkCard.roleFitScore}/100`
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedAthleteId}_Football_Benchmark_Report.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Football Benchmark Report (.md).', 'success');
  };

  const cohortComparison = useMemo(() => {
    const latestByAthlete = new Map();
    testResults
      .filter((r) => r.test === activeTestName && r.unit === activeTestUnit)
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((r) => latestByAthlete.set(r.athlete_id, r));

    return Array.from(latestByAthlete.values()).sort((a, b) =>
      seriesStats.meta.polarity === 'lower' ? a.value - b.value : b.value - a.value
    );
  }, [testResults, activeTestName, activeTestUnit, seriesStats.meta.polarity]);

  const normRange = seriesStats.benchmarkEval?.range;

  return (
    <div className="space-y-7 animate-fade-up">
      <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleCSVUpload} className="hidden" />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${theme.goldText}`}>
            Football Physical Battery · Positional Norms & SWC
          </div>
          <h2 className="font-serif text-3xl mt-1">Testing & Positional Benchmarks</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            8-test football performance battery benchmarked strictly by playing position ({activePositionSpec.label}) with Senior Pro vs U19/U21 Academy corridors, COD Deficit, and zero unit-pooling.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className={`inline-flex p-1 rounded-full border ${theme.surfaceSubtle}`}>
            <button
              onClick={() => setBenchmarkTier('pro')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${benchmarkTier === 'pro' ? theme.goldButton : theme.muted}`}
            >
              Senior Pro
            </button>
            <button
              onClick={() => setBenchmarkTier('academy')}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${benchmarkTier === 'academy' ? theme.goldButton : theme.muted}`}
            >
              U19/U21 Academy
            </button>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold ${theme.goldBg}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            onClick={handleDownloadCSV}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDownloadReport}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button
            onClick={resetDemoDataset}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
            title="Restore football demo squad"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold ${theme.goldButton}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Test</span>
          </button>
        </div>
      </div>

      <div className={`p-4 sm:p-5 rounded-3xl border grid grid-cols-1 md:grid-cols-12 gap-4 items-center ${theme.surface}`}>
        <div className="md:col-span-4 space-y-1.5">
          <label className={`block text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            Squad Player & Position
          </label>
          <select
            value={selectedAthleteId}
            onChange={(e) => setSelectedAthleteId(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-mono font-semibold outline-none ${theme.input}`}
          >
            {athleteIds.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-5 space-y-1.5">
          <label className={`block text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            Football Test Component (Strict Unit)
          </label>
          <select
            value={selectedTestKey}
            onChange={(e) => setSelectedTestKey(e.target.value)}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold outline-none ${theme.input}`}
          >
            {availableTests.map((t) => (
              <option key={t.key} value={t.key}>
                {t.test} ({t.unit})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <span className={`block text-[10px] uppercase tracking-[0.16em] font-semibold ${theme.muted}`}>
            {activePlayer.position} Benchmark Verdict
          </span>
          <div
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
              seriesStats.benchmarkEval?.tone === 'elite' || seriesStats.benchmarkEval?.tone === 'good'
                ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-400'
                : seriesStats.benchmarkEval?.tone === 'caution'
                  ? 'bg-amber-500/12 border-amber-500/30 text-amber-400'
                  : `${theme.surfaceSubtle} ${theme.mutedStrong}`
            }`}
          >
            {seriesStats.benchmarkEval?.tone === 'caution' ? (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{seriesStats.benchmarkEval?.status}</span>
          </div>
        </div>
      </div>

      {/* Position-Specific Supporting Determinants Banner */}
      <div className={`p-5 rounded-3xl border grid grid-cols-1 lg:grid-cols-12 gap-4 items-center ${theme.surface}`}>
        <div className="lg:col-span-5 space-y-1">
          <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
            Position-Tailored Physical Architecture · {activePositionSpec.label}
          </div>
          <h3 className="font-serif text-lg">{activePositionSpec.archetype}</h3>
          <p className={`text-xs leading-relaxed ${theme.muted}`}>
            Core tests carry <strong>2× weight</strong> in the positional physical score; supporting tests track secondary robustness. Cohort below is a de-identified Club S&C template (or your uploaded CSV).
          </p>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(activePositionSpec.supportingComponents || []).map((comp) => (
            <div key={comp} className={`p-3 rounded-2xl border text-[11px] leading-snug ${theme.surfaceSubtle} ${theme.mutedStrong}`}>
              • {comp}
            </div>
          ))}
        </div>
      </div>

      <div className={`p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
              Position-Specific Benchmark Matrix · {activePositionSpec.label} ({benchmarkTier.toUpperCase()})
            </div>
            <h3 className="font-serif text-lg mt-0.5">
              Core vs Supporting Battery — Click any row to inspect longitudinal curve
            </h3>
          </div>
          <span className={`px-3 py-1 rounded-full border text-[11px] font-mono ${theme.surfaceSubtle}`}>
            COD Deficit (505 − 10m): <strong className={theme.goldText}>{benchmarkCard.codDeficit ?? '—'} s</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] uppercase tracking-wider ${theme.divider} ${theme.muted}`}>
                <th className="py-2.5 pr-3">Priority</th>
                <th className="py-2.5 px-3">Test Component & Positional Rationale</th>
                <th className="py-2.5 px-3">Player Latest</th>
                <th className="py-2.5 px-3">{activePlayer.position} {benchmarkTier.toUpperCase()} Norm</th>
                <th className="py-2.5 px-3">Block Δ</th>
                <th className="py-2.5 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {benchmarkCard.items.map((item) => {
                const isSelected = item.key === selectedTestKey;
                return (
                  <tr
                    key={item.key}
                    onClick={() => setSelectedTestKey(item.key)}
                    className={`cursor-pointer transition-colors ${isSelected ? theme.surfaceElevated : theme.hover}`}
                  >
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                          item.priority === 'Core' ? theme.goldBg : `${theme.surfaceSubtle} ${theme.muted}`
                        }`}
                      >
                        {item.priority}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold">
                        {item.test} <span className={`font-mono font-normal ${theme.muted}`}>({item.unit})</span>
                      </div>
                      <div className={`text-[11px] mt-0.5 max-w-md ${theme.muted}`}>{item.rationale}</div>
                    </td>
                    <td className={`py-2.5 px-3 font-mono font-bold whitespace-nowrap ${theme.goldText}`}>
                      {formatNum(item.latestValue)} {item.unit}
                    </td>
                    <td className={`py-2.5 px-3 font-mono whitespace-nowrap ${theme.mutedStrong}`}>
                      {item.range ? `${item.range[0]} – ${item.range[1]} ${item.unit}` : '—'}
                    </td>
                    <td className={`py-2.5 px-3 font-mono whitespace-nowrap ${theme.muted}`}>
                      {item.delta !== null ? `${item.delta >= 0 ? '+' : ''}${formatNum(item.delta)}` : '—'}
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          item.tone === 'elite'
                            ? 'bg-emerald-500/18 text-emerald-400'
                            : item.tone === 'good'
                              ? 'bg-sky-500/15 text-sky-400'
                              : item.tone === 'caution'
                                ? 'bg-amber-500/15 text-amber-400'
                                : `${theme.surfaceSubtle} ${theme.muted}`
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-8 p-6 rounded-3xl border space-y-5 ${theme.surface}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
                Longitudinal Curve vs Official {activePlayer.position} Corridor
              </div>
              <h3 className="font-serif text-lg mt-0.5">
                {selectedAthleteId} · {activeTestName} ({activeTestUnit})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF6A]" /> Observed
              </span>
              {normRange && (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <span className="w-3 h-2.5 rounded-xs bg-emerald-500/25 border border-emerald-400/50" />
                  {activePlayer.position} {benchmarkTier.toUpperCase()} ({normRange[0]}–{normRange[1]})
                </span>
              )}
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={seriesStats.sorted} margin={{ top: 12, right: 18, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="fbGoldFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF6A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF6A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                <XAxis dataKey="shortDate" tick={{ fontSize: 11, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.tooltipBg,
                    borderColor: theme.tooltipBorder,
                    borderRadius: '14px',
                    fontSize: '12px'
                  }}
                />
                {normRange && (
                  <ReferenceArea y1={normRange[0]} y2={normRange[1]} fill="#34D399" fillOpacity={0.11} />
                )}
                <ReferenceLine y={seriesStats.cohortMean} stroke="#38BDF8" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="bandUpper" name="+TE/SWC" stroke="#94A3B8" strokeOpacity={0.45} strokeDasharray="3 3" dot={false} />
                <Line type="monotone" dataKey="bandLower" name="-TE/SWC" stroke="#94A3B8" strokeOpacity={0.45} strokeDasharray="3 3" dot={false} />
                <Area
                  type="monotone"
                  dataKey="value"
                  name={`${activeTestName} (${activeTestUnit})`}
                  stroke="#D4AF6A"
                  strokeWidth={2.5}
                  fill="url(#fbGoldFill)"
                  dot={{ r: 4, fill: '#D4AF6A', stroke: darkMode ? '#090A0E' : '#FFFFFF', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className={`p-4 rounded-2xl border flex items-start gap-2.5 text-xs leading-relaxed ${theme.surfaceSubtle} ${theme.mutedStrong}`}>
            <Info className={`w-4 h-4 shrink-0 mt-0.5 ${theme.goldText}`} />
            <div>
              <strong>Protocol ({seriesStats.meta.citation}):</strong> {seriesStats.meta.protocol}{' '}
              <span className={theme.muted}>{seriesStats.meta.decisionLimit}</span>
            </div>
          </div>
        </div>

        <div className={`xl:col-span-4 p-6 rounded-3xl border space-y-5 ${theme.surface}`}>
          <div>
            <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.muted}`}>
              Squad Ranking · Same Unit Only
            </div>
            <h3 className="font-serif text-lg mt-0.5">{activeTestName} ({activeTestUnit})</h3>
          </div>

          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cohortComparison} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.gridStroke} />
                <XAxis type="number" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="athlete_id" width={50} tick={{ fontSize: 11, fill: theme.tickColor, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.tooltipBg,
                    borderColor: theme.tooltipBorder,
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="value" name={`${activeTestName} (${activeTestUnit})`} radius={[0, 8, 8, 0]}>
                  {cohortComparison.map((entry) => (
                    <Cell key={entry.athlete_id} fill={entry.athlete_id === selectedAthleteId ? '#D4AF6A' : darkMode ? '#2B3245' : '#D5CCB9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className={`pt-3 border-t space-y-2 ${theme.divider}`}>
            <div className={`text-[10px] uppercase tracking-wider font-semibold ${theme.muted}`}>
              Logged Dates ({seriesStats.count})
            </div>
            <div className="max-h-[140px] overflow-y-auto space-y-1.5">
              {seriesStats.sorted.map((row) => (
                <div key={`${row.date}-${row.value}`} className={`flex items-center justify-between px-3 py-1.5 rounded-xl border text-xs font-mono ${theme.surfaceSubtle}`}>
                  <span>{row.date}</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${theme.goldText}`}>{formatNum(row.value)} {row.unit}</span>
                    <button onClick={() => deleteTestResult(row)} className="text-rose-400 hover:opacity-80 no-print">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
