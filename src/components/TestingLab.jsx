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
  ReferenceLine
} from 'recharts';
import {
  Upload,
  Download,
  Plus,
  Trash2,
  Info,
  FileSpreadsheet
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { exportRowsToCSV, formatNum } from '../services/footballAnalytics.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';

export function TestingLab() {
  const {
    theme,
    darkMode,
    testResults,
    testSourceLabel,
    allRealPlayers,
    selectedAthleteId,
    setSelectedAthleteId,
    athleteRows,
    availableTests,
    selectedTestKey,
    setSelectedTestKey,
    activeTestName,
    activeTestUnit,
    activePlayer,
    seriesStats,
    importTestingFile,
    deleteTestResult,
    clearTestResults,
    setAddModalOpen,
    showToast
  } = usePerformance();

  const fileInputRef = useRef(null);

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importTestingFile(String(reader.result || ''), file.name, true);
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleDownloadCSV = () => {
    if (!seriesStats?.sorted?.length) return;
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

  const handleDownloadBlankTemplate = () => {
    const headerOnly = 'date,athlete_id,test,value,unit\n';
    const blob = new Blob([headerOnly], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'physical_testing_schema_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded blank 5-column CSV schema (zero dummy rows).', 'info');
  };

  const cohortComparison = useMemo(() => {
    if (!seriesStats || !activeTestName || !activeTestUnit) return [];
    const latestByAthlete = new Map();
    testResults
      .filter((r) => r.test === activeTestName && r.unit === activeTestUnit)
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((r) => latestByAthlete.set(r.athlete_id, r));

    return Array.from(latestByAthlete.values()).sort((a, b) =>
      seriesStats.meta.polarity === 'lower' ? a.value - b.value : b.value - a.value
    );
  }, [testResults, activeTestName, activeTestUnit, seriesStats]);

  const summaryByTest = useMemo(() => {
    return availableTests.map((t) => {
      const rows = athleteRows
        .filter((r) => r.test === t.test && r.unit === t.unit)
        .sort((a, b) => a.date.localeCompare(b.date));
      const latest = rows[rows.length - 1];
      const first = rows[0];
      return {
        ...t,
        count: rows.length,
        latestValue: latest?.value ?? null,
        latestDate: latest?.date ?? '—',
        delta: rows.length > 1 ? latest.value - first.value : null
      };
    });
  }, [availableTests, athleteRows]);

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.json,text/csv,application/json"
        onChange={handleFileImport}
        className="hidden"
      />

      {/* Page Header */}
      <div className={`pb-5 border-b-2 flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
              <span className="w-2 h-2 bg-[#E11D48] inline-block" />
              100% Client Real Lab Data · Zero Dummy Values
            </span>
            <span className={`text-xs font-mono ${theme.muted}`}>
              {testResults.length} local observations · {testSourceLabel}
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl mt-1.5">Physical Testing Lab (CSV / JSON)</h2>
          <p className={`text-sm mt-1 max-w-2xl ${theme.muted}`}>
            Import real athlete testing logs (UTF-8 CSV or JSON) or log individual measurements locally to track longitudinal change, SWC, TE, and MDC95 without unit pooling.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV / JSON</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadBlankTemplate}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${theme.surface} ${theme.hover}`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Blank Schema</span>
          </button>
          {seriesStats?.count > 0 && (
            <button
              type="button"
              onClick={handleDownloadCSV}
              className={`p-2 rounded-lg border ${theme.surface} ${theme.hover}`}
              title="Export CSV"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}
          {testResults.length > 0 && (
            <button
              type="button"
              onClick={clearTestResults}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium text-[#D46A6A] ${theme.surface} ${theme.hover}`}
              title="Clear all locally imported lab tests"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Real Test</span>
          </button>
        </div>
      </div>

      {/* Player Search + Filter Selector */}
      <div className={`p-4 rounded-xl border grid grid-cols-1 md:grid-cols-12 gap-4 items-end ${theme.surface}`}>
        <div className="md:col-span-6">
          <PlayerSearchPicker
            players={allRealPlayers}
            value={selectedAthleteId}
            onChange={setSelectedAthleteId}
            label={`Active Athlete (${allRealPlayers.length} Real Pool)`}
            accentHex={theme.accentHex}
            placeholder="Search any Euro 2024 player or imported athlete..."
            ariaLabel="Select player for Physical Testing"
          />
        </div>

        <div className="md:col-span-4 space-y-1.5">
          <label className={`block text-xs font-medium ${theme.muted}`}>Recorded Test Component</label>
          <select
            value={selectedTestKey}
            onChange={(e) => setSelectedTestKey(e.target.value)}
            disabled={availableTests.length === 0}
            aria-label="Test Component & Unit"
            className={`w-full px-3 py-2 rounded-lg border text-xs font-medium outline-none disabled:opacity-50 ${theme.input}`}
          >
            {availableTests.length === 0 ? (
              <option value="">No lab tests recorded for this player</option>
            ) : (
              availableTests.map((t) => (
                <option key={t.key} value={t.key}>
                  {t.test} ({t.unit})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="md:col-span-2 space-y-1.5">
          <span className={`block text-xs font-medium ${theme.muted}`}>Player Records</span>
          <div className={`px-3 py-2 rounded-lg border text-xs font-mono font-semibold tabular-nums ${theme.surfaceSubtle}`}>
            {athleteRows.length} rows
          </div>
        </div>
      </div>

      {/* Clean Empty State when no real lab data exists for the selected player */}
      {athleteRows.length === 0 || !seriesStats ? (
        <section className={`p-10 rounded-xs border text-center space-y-4 ${theme.surface}`}>
          <div className={`w-11 h-11 mx-auto rounded-full border flex items-center justify-center ${theme.surfaceSubtle}`}>
            <FileSpreadsheet className={`w-5 h-5 ${theme.muted}`} />
          </div>
          <div className="space-y-1.5 max-w-xl mx-auto">
            <h3 className="font-serif text-xl">
              No recorded lab/physical testing data for {activePlayer?.name || selectedAthleteId}
            </h3>
            <p className={`text-xs leading-relaxed ${theme.muted}`}>
              Private club force-plate, photocell sprint, CMJ, and intermittent shuttle measurements are not available in public open datasets. This platform never fabricates or simulates lab results—import your own real athlete CSV/JSON file or log a verified test observation locally.
            </p>
          </div>
          <div className={`text-[11px] font-mono ${theme.muted}`}>
            CSV columns: <code>date,athlete_id,test,value,unit</code> · JSON: array of objects with the same 5 keys
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Real CSV / JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log Observation for {activePlayer?.shortName || selectedAthleteId}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBlankTemplate}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Blank CSV Schema</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Recorded Tests Summary Table (100% Real User Data) */}
          <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
            <div className={`px-5 py-3.5 border-b ${theme.divider} ${theme.surfaceSubtle}`}>
              <h3 className="font-serif text-base">
                Recorded Lab Summary · {activePlayer?.name || selectedAthleteId}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums">
                <thead>
                  <tr className={`border-b text-[11px] font-medium ${theme.divider} ${theme.muted}`}>
                    <th className="py-2.5 pl-5 pr-3">Test Component</th>
                    <th className="py-2.5 px-3 text-right">Observations</th>
                    <th className="py-2.5 px-3 text-right">Latest Date</th>
                    <th className="py-2.5 px-3 text-right">Latest Value</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Delta (First → Latest)</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${theme.divider}`}>
                  {summaryByTest.map((row) => {
                    const active = row.key === selectedTestKey;
                    return (
                      <tr
                        key={row.key}
                        onClick={() => setSelectedTestKey(row.key)}
                        className={`cursor-pointer transition-colors ${active ? theme.surfaceElevated : theme.hover}`}
                      >
                        <td className="py-2.5 pl-5 pr-3 font-medium">
                          {row.test} <span className={`font-mono ${theme.muted}`}>({row.unit})</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono">{row.count}</td>
                        <td className="py-2.5 px-3 text-right font-mono">{row.latestDate}</td>
                        <td className={`py-2.5 px-3 text-right font-mono font-semibold ${theme.goldText}`}>
                          {formatNum(row.latestValue)} {row.unit}
                        </td>
                        <td className="py-2.5 pl-3 pr-5 text-right font-mono">
                          {row.delta !== null ? `${row.delta >= 0 ? '+' : ''}${formatNum(row.delta)} ${row.unit}` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Longitudinal Chart + Imported Cohort Comparison */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className={`xl:col-span-8 p-5 rounded-xl border space-y-4 ${theme.surface}`}>
              <div>
                <h3 className="font-serif text-lg">
                  {activePlayer?.name || selectedAthleteId} · {activeTestName} ({activeTestUnit})
                </h3>
                <p className={`text-xs font-mono tabular-nums ${theme.muted}`}>
                  {seriesStats.signalLabel}
                  {seriesStats.swc > 0 ? ` · SWC ${formatNum(seriesStats.swc)} ${activeTestUnit}` : ''}
                  {seriesStats.te ? ` · TE ${formatNum(seriesStats.te)} ${activeTestUnit}` : ''}
                  {seriesStats.mdc95 ? ` · MDC95 ${formatNum(seriesStats.mdc95)} ${activeTestUnit}` : ''}
                  {` · Imported Cohort n=${seriesStats.cohortN}`}
                </p>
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
                    {seriesStats.cohortN > 1 && (
                      <ReferenceLine y={seriesStats.cohortMean} stroke={theme.compareHex} strokeDasharray="4 4" />
                    )}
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

              <div className={`pt-3 border-t text-xs leading-relaxed flex items-start gap-2 ${theme.divider} ${theme.muted}`}>
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <div>
                  <strong className={theme.mutedStrong}>Protocol ({seriesStats.meta.citation}):</strong> {seriesStats.meta.protocol}
                </div>
              </div>
            </div>

            <div className={`xl:col-span-4 p-5 rounded-xl border space-y-4 ${theme.surface}`}>
              <div>
                <h3 className="font-serif text-lg">Imported Cohort Comparison</h3>
                <p className={`text-xs ${theme.muted}`}>Latest real observation · exact unit ({activeTestUnit})</p>
              </div>

              <div className="h-[205px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cohortComparison} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme.gridStroke} />
                    <XAxis type="number" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: theme.tickColor }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="athlete_id" width={72} tick={{ fontSize: 10.5, fill: theme.tickColor, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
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
                        <button onClick={() => deleteTestResult(row)} className="text-[#D46A6A] hover:opacity-80 no-print" title="Delete">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
