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
  Info
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { exportRowsToCSV, formatNum } from '../services/footballAnalytics.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';

export function TestingLab() {
  const {
    theme,
    darkMode,
    testResults,
    datasetSource,
    allStudioPlayers,
    hasRealTestRows,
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
    showToast('Exported UTF-8 CSV series.', 'success');
  };

  const handleDownloadReport = () => {
    const tableLines = benchmarkCard.items.map(
      (i) =>
        `| ${i.priority} | ${i.test} (${i.unit}) | ${formatNum(i.latestValue)} | ${i.range ? `${i.range[0]}–${i.range[1]}` : '—'} | ${i.status} |`
    );
    const md = [
      `# Football Positional Physical Benchmark Report — ${selectedAthleteId}`,
      `Position: ${activePositionSpec.label} (${activePlayer.exactRole}) | Tier: ${benchmarkTier.toUpperCase()}`,
      `Provenance: ${datasetSource}`,
      '',
      `| Priority | Test (Unit) | Latest | ${benchmarkTier.toUpperCase()} Norm | Status |`,
      `| --- | --- | --- | --- | --- |`,
      ...tableLines,
      '',
      `- COD Deficit (505 − 10 m): ${benchmarkCard.codDeficit ?? 'N/A'} s (Nimphius et al.)`,
      `- NordBord Asymmetry: ${benchmarkCard.nordbordAsym.pct}% (${benchmarkCard.nordbordAsym.flag})`
    ].join('\n');

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedAthleteId}_Benchmark_Report.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported Benchmark Report (.md).', 'success');
  };

  const cohortComparison = useMemo(() => {
    const latestByAthlete = new Map();
    testResults
      .filter((r) => r.test === activeTestName && r.unit === activeTestUnit)
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((r) => latestByAthlete.set(r.athlete_id, { ...r, displayLabel: r.athlete_id }));

    if (!latestByAthlete.has(selectedAthleteId) && seriesStats.latest) {
      latestByAthlete.set(selectedAthleteId, {
        ...seriesStats.latest,
        athlete_id: selectedAthleteId,
        displayLabel: (activePlayer.shortLabel || selectedAthleteId).slice(0, 10)
      });
    }

    return Array.from(latestByAthlete.values()).sort((a, b) =>
      seriesStats.meta.polarity === 'lower' ? a.value - b.value : b.value - a.value
    );
  }, [testResults, activeTestName, activeTestUnit, seriesStats.meta.polarity, seriesStats.latest, selectedAthleteId, activePlayer.shortLabel]);

  const normRange = seriesStats.benchmarkEval?.range;

  return (
    <div className="space-y-6">
      <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={handleCSVUpload} className="hidden" />

      {/* Page Header */}
      <div className={`pb-5 border-b-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded border text-[11px] font-mono ${
                !hasRealTestRows
                  ? darkMode
                    ? 'bg-[#2C2418] border-[#594420] text-[#E6C07B]'
                    : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
                  : theme.tag
              }`}
            >
              {hasRealTestRows ? 'Logged / Cohort Data' : 'Benchmark / Demo'}
            </span>
            <span className={`text-xs font-mono ${theme.muted}`}>
              {allStudioPlayers.length} Players Unlocked · Zero Unit Pooling
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">Physical Testing &amp; Positional Benchmarks</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Position-weighted 8-test battery for {activePositionSpec.label} with Senior Pro vs U19/U21 Academy corridors, COD Deficit, and ±TE/SWC noise bands.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className={`inline-flex p-0.5 rounded-lg border ${theme.surfaceSubtle}`}>
            <button
              onClick={() => setBenchmarkTier('pro')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium ${benchmarkTier === 'pro' ? theme.goldButton : theme.muted}`}
            >
              Senior Pro
            </button>
            <button
              onClick={() => setBenchmarkTier('academy')}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium ${benchmarkTier === 'academy' ? theme.goldButton : theme.muted}`}
            >
              U19/U21
            </button>
          </div>
          <button onClick={() => fileInputRef.current?.click()} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${theme.surface} ${theme.hover}`}>
            <Upload className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button onClick={handleDownloadCSV} className={`p-2 rounded-lg border ${theme.surface} ${theme.hover}`} title="Export CSV">
            <Download className="w-3.5 h-3.5" />
          </button>
          <button onClick={handleDownloadReport} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${theme.surface} ${theme.hover}`}>
            <FileText className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>
          <button onClick={resetDemoDataset} className={`p-2 rounded-lg border ${theme.surface} ${theme.hover}`} title="Restore template cohort">
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => setAddModalOpen(true)} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}>
            <Plus className="w-3.5 h-3.5" />
            <span>Log Test</span>
          </button>
        </div>
      </div>

      {/* Selector Strip (Search + Filter across all 172 players) */}
      <div className={`p-4 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-4 items-end ${theme.surface}`}>
        <div className="md:col-span-5">
          <PlayerSearchPicker
            players={allStudioPlayers}
            value={selectedAthleteId}
            onChange={setSelectedAthleteId}
            label={`Active Player (${allStudioPlayers.length} Euro 2024 + S&C Pool)`}
            accentHex={theme.accentHex}
            placeholder="Search any Euro 2024 or club athlete..."
            ariaLabel="Select player for Physical Testing"
          />
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <label className={`block text-xs font-medium ${theme.muted}`}>Test Component &amp; Unit</label>
          <select
            value={selectedTestKey}
            onChange={(e) => setSelectedTestKey(e.target.value)}
            aria-label="Test Component & Unit"
            className={`w-full px-3 py-2 rounded-lg border text-xs font-medium outline-none ${theme.input}`}
          >
            {availableTests.map((t) => (
              <option key={t.key} value={t.key}>{t.test} ({t.unit})</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <span className={`block text-xs font-medium ${theme.muted}`}>{activePlayer.position} Benchmark Status</span>
          <div className={`px-3 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${
            seriesStats.benchmarkEval?.tone === 'caution' ? 'text-[#D49B42]' : theme.goldText
          }`}>
            {seriesStats.benchmarkEval?.status}
          </div>
        </div>
      </div>

      {!hasRealTestRows && (
        <div
          className={`px-4 py-2.5 rounded-lg border text-xs flex flex-wrap items-center justify-between gap-2 ${
            darkMode
              ? 'bg-[#251E12] border-[#594420] text-[#E6C07B]'
              : 'bg-[#FAF4E8] border-[#DFC79A] text-[#7D5417]'
          }`}
        >
          <span>
            <strong className="font-mono uppercase mr-1.5">Benchmark / Demo:</strong>
            Private club lab records for <strong>{activePlayer.name}</strong> are non-public. Displaying illustrative {activePlayer.position} Senior Pro positional norms — click <strong>Log Test</strong> or upload CSV to record real observations locally.
          </span>
        </div>
      )}

      {/* Supporting Components & Matrix (Single Flat Panel) */}
      <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
        <div className={`px-5 py-4 border-b grid grid-cols-1 lg:grid-cols-12 gap-4 ${theme.divider} ${theme.surfaceSubtle}`}>
          <div className="lg:col-span-5 space-y-1">
            <h3 className="font-serif text-base">{activePositionSpec.label} — {activePositionSpec.archetype}</h3>
            <p className={`text-xs ${theme.muted}`}>
              Core tests receive 2× weight; Supporting tests track durability. Derived COD Deficit (505 − 10m):{' '}
              <strong className={`font-mono tabular-nums ${theme.goldText}`}>{benchmarkCard.codDeficit ?? '—'} s</strong>
            </p>
          </div>
          <ul className={`lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs ${theme.mutedStrong}`}>
            {(activePositionSpec.supportingComponents || []).map((comp) => (
              <li key={comp}>— {comp}</li>
            ))}
          </ul>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr className={`border-b text-[11px] font-medium ${theme.divider} ${theme.muted}`}>
                <th className="py-2.5 pl-5 pr-3">Tier</th>
                <th className="py-2.5 px-3">Test Component &amp; Positional Rationale</th>
                <th className="py-2.5 px-3 text-right">Latest</th>
                <th className="py-2.5 px-3 text-right">{activePlayer.position} {benchmarkTier.toUpperCase()} Norm</th>
                <th className="py-2.5 px-3 text-right">Block Δ</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${theme.divider}`}>
              {benchmarkCard.items.map((item) => {
                const isSelected = item.key === selectedTestKey;
                return (
                  <tr
                    key={item.key}
                    onClick={() => setSelectedTestKey(item.key)}
                    className={`cursor-pointer transition-colors ${isSelected ? theme.surfaceElevated : theme.hover}`}
                  >
                    <td className="py-2.5 pl-5 pr-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-mono ${item.priority === 'Core' ? theme.goldBg : theme.tag}`}>
                        {item.priority}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium">
                        {item.test} <span className={`font-mono font-normal ${theme.muted}`}>({item.unit})</span>
                      </div>
                      <div className={`text-[11px] mt-0.5 max-w-md ${theme.muted}`}>{item.rationale}</div>
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono font-semibold whitespace-nowrap ${theme.goldText}`}>
                      {formatNum(item.latestValue)} {item.unit}
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono whitespace-nowrap ${theme.mutedStrong}`}>
                      {item.range ? `${item.range[0]}–${item.range[1]} ${item.unit}` : '—'}
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono whitespace-nowrap ${
                      item.delta === null
                        ? theme.muted
                        : (item.meta.polarity === 'lower' ? item.delta < 0 : item.delta > 0)
                          ? theme.goldText
                          : (item.meta.polarity === 'lower' ? item.delta > 0 : item.delta < 0)
                            ? 'text-[#D49B42]'
                            : theme.muted
                    }`}>
                      {item.delta !== null ? `${item.delta >= 0 ? '+' : ''}${formatNum(item.delta)}` : '—'}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap font-medium">
                      <span className={item.tone === 'caution' ? 'text-[#D49B42]' : item.tone === 'elite' || item.tone === 'good' ? theme.goldText : theme.muted}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Longitudinal Chart + Squad Ranking */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-8 p-5 rounded-xl border space-y-4 ${theme.surface}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg">
                {activePlayer.name} · {activeTestName} ({activeTestUnit})
              </h3>
              <p className={`text-xs font-mono tabular-nums ${theme.muted}`}>
                {seriesStats.signalLabel} · SWC {formatNum(seriesStats.swc)} {activeTestUnit}
                {seriesStats.te ? ` · TE ${formatNum(seriesStats.te)} ${activeTestUnit}` : ''}
                {seriesStats.mdc95 ? ` · MDC95 ${formatNum(seriesStats.mdc95)} ${activeTestUnit}` : ''}
                {seriesStats.cohortN ? ` · Cohort n=${seriesStats.cohortN}` : ''}
              </p>
            </div>
            {normRange && (
              <span className={`text-xs font-mono tabular-nums ${theme.goldText}`}>
                Shaded {activePlayer.position} {benchmarkTier.toUpperCase()}: {normRange[0]}–{normRange[1]} {activeTestUnit}
              </span>
            )}
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={seriesStats.sorted} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.gridStroke} />
                <XAxis dataKey="shortDate" tick={{ fontSize: 11, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.tooltipBg,
                    borderColor: theme.tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                {normRange && (
                  <ReferenceArea y1={normRange[0]} y2={normRange[1]} fill={theme.accentHex} fillOpacity={0.1} />
                )}
                <ReferenceLine y={seriesStats.cohortMean} stroke={theme.compareHex} strokeDasharray="4 4" />
                <Line type="monotone" dataKey="bandUpper" name="+TE/SWC" stroke={theme.tickColor} strokeOpacity={0.45} strokeDasharray="3 3" dot={false} />
                <Line type="monotone" dataKey="bandLower" name="-TE/SWC" stroke={theme.tickColor} strokeOpacity={0.45} strokeDasharray="3 3" dot={false} />
                <Area
                  type="monotone"
                  dataKey="value"
                  name={`${activeTestName} (${activeTestUnit})`}
                  stroke={theme.accentHex}
                  strokeWidth={2.2}
                  fill={theme.accentHex}
                  fillOpacity={0.12}
                  dot={{ r: 3.5, fill: theme.accentHex, stroke: darkMode ? '#14181F' : '#FFFFFF', strokeWidth: 1.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className={`pt-3 border-t space-y-1.5 text-xs leading-relaxed ${theme.divider} ${theme.muted}`}>
            <div className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <div>
                <strong className={theme.mutedStrong}>Protocol ({seriesStats.meta.citation}):</strong> {seriesStats.meta.protocol}{' '}
                {seriesStats.meta.decisionLimit}
              </div>
            </div>
            <div className={`text-[11px] font-mono ${theme.muted}`}>
              Reliability Guide: TE = typical test error · SWC = 0.2× cohort SD (smallest practical squad shift) · MDC95 = 1.96×√2×TE (95% confident individual change).
            </div>
          </div>
        </div>

        <div className={`xl:col-span-4 p-5 rounded-xl border space-y-4 ${theme.surface}`}>
          <div>
            <h3 className="font-serif text-lg">Squad Comparison</h3>
            <p className={`text-xs ${theme.muted}`}>Latest observation · same unit ({activeTestUnit})</p>
          </div>

          <div className="h-[205px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cohortComparison} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.gridStroke} />
                <XAxis type="number" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="displayLabel" width={68} tick={{ fontSize: 10.5, fill: theme.tickColor, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme.tooltipBg,
                    borderColor: theme.tooltipBorder,
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="value" name={`${activeTestName} (${activeTestUnit})`} radius={[0, 4, 4, 0]}>
                  {cohortComparison.map((entry) => (
                    <Cell key={entry.athlete_id} fill={entry.athlete_id === selectedAthleteId ? theme.accentHex : darkMode ? '#2B313E' : '#D4D2C9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className={`pt-3 border-t space-y-1.5 ${theme.divider}`}>
            <div className={`text-xs font-medium ${theme.muted}`}>Logged Dates ({seriesStats.count})</div>
            <div className={`max-h-[145px] overflow-y-auto divide-y ${theme.divider}`}>
              {seriesStats.sorted.map((row) => (
                <div key={`${row.date}-${row.value}`} className="flex items-center justify-between py-1.5 text-xs font-mono tabular-nums">
                  <span className={theme.mutedStrong}>{row.date}</span>
                  <div className="flex items-center gap-2.5">
                    <span className={`font-semibold ${theme.goldText}`}>{formatNum(row.value)} {row.unit}</span>
                    {!row._synthetic && (
                      <button onClick={() => deleteTestResult(row)} className="text-[#D46A6A] hover:opacity-80 no-print" title="Delete">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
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
