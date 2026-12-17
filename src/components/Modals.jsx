import React, { useState } from 'react';
import { X, Plus, Download, RotateCcw, KeyRound, ShieldCheck } from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { INITIAL_FOOTBALL_TESTS, DATA_PROVENANCE_NOTICE } from '../data/footballData.js';
import { exportRowsToCSV } from '../services/footballAnalytics.js';

export function AddTestModal() {
  const {
    theme,
    addModalOpen,
    setAddModalOpen,
    selectedAthleteId,
    activeTestName,
    activeTestUnit,
    addTestResult
  } = usePerformance();

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    athlete_id: selectedAthleteId,
    test: activeTestName,
    value: '',
    unit: activeTestUnit
  });

  if (!addModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (addTestResult(form)) setAddModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className={`w-full max-w-md rounded-3xl border p-6 space-y-5 shadow-2xl ${theme.surfaceElevated}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
              Football Testing Ledger
            </div>
            <h3 className="font-serif text-xl mt-0.5">Log New Football Test</h3>
          </div>
          <button onClick={() => setAddModalOpen(false)} className={`p-2 rounded-xl border ${theme.surfaceSubtle}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-[10px] uppercase tracking-wider mb-1 ${theme.muted}`}>Date</label>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
            </div>
            <div>
              <label className={`block text-[10px] uppercase tracking-wider mb-1 ${theme.muted}`}>Player ID (De-ID)</label>
              <input type="text" required placeholder="FB-01" value={form.athlete_id} onChange={(e) => setForm({ ...form, athlete_id: e.target.value })} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
            </div>
          </div>

          <div>
            <label className={`block text-[10px] uppercase tracking-wider mb-1 ${theme.muted}`}>Test Component</label>
            <input type="text" required placeholder="10 m Sprint" value={form.test} onChange={(e) => setForm({ ...form, test: e.target.value })} className={`w-full px-3 py-2 rounded-xl border outline-none ${theme.input}`} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-[10px] uppercase tracking-wider mb-1 ${theme.muted}`}>Value</label>
              <input type="number" step="any" required placeholder="1.67" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
            </div>
            <div>
              <label className={`block text-[10px] uppercase tracking-wider mb-1 ${theme.muted}`}>Unit (Strict)</label>
              <input type="text" required placeholder="s" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={`w-full px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`} />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setAddModalOpen(false)} className={`px-4 py-2 rounded-full border font-semibold ${theme.surfaceSubtle}`}>
              Cancel
            </button>
            <button type="submit" className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full font-semibold ${theme.goldButton}`}>
              <Plus className="w-3.5 h-3.5" /> Save Observation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SettingsModal() {
  const { theme, settingsOpen, setSettingsOpen, apiKey, setApiKey, resetDemoDataset, showToast } = usePerformance();
  const [keyDraft, setKeyDraft] = useState(apiKey);

  if (!settingsOpen) return null;

  const handleDownloadTemplate = () => {
    const sample = exportRowsToCSV(INITIAL_FOOTBALL_TESTS.slice(0, 16));
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'football_testing_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded strict 5-column Football CSV template.', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className={`w-full max-w-lg rounded-3xl border p-6 space-y-5 shadow-2xl ${theme.surfaceElevated}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
              Football Lab Settings & Governance
            </div>
            <h3 className="font-serif text-xl mt-0.5">Preferences</h3>
          </div>
          <button onClick={() => setSettingsOpen(false)} className={`p-2 rounded-xl border ${theme.surfaceSubtle}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className={`p-4 rounded-2xl border space-y-2.5 ${theme.surfaceSubtle}`}>
            <div className="flex items-center gap-2 font-semibold">
              <KeyRound className={`w-4 h-4 ${theme.goldText}`} />
              <span>Optional Gemini API Key (Live Scout Copilot)</span>
            </div>
            <p className={theme.muted}>
              Stored locally in your browser only. Leave empty to use the built-in offline Football Intelligence Engine.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="AIza..."
                className={`flex-1 px-3 py-2 rounded-xl border font-mono outline-none ${theme.input}`}
              />
              <button
                onClick={() => {
                  setApiKey(keyDraft.trim());
                  showToast('Saved API key locally.', 'success');
                }}
                className={`px-4 py-2 rounded-xl font-semibold ${theme.goldButton}`}
              >
                Save
              </button>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border space-y-3 ${theme.surfaceSubtle}`}>
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Football CSV Template & Demo Squad</span>
            </div>
            <p className={theme.muted}>{DATA_PROVENANCE_NOTICE}</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleDownloadTemplate}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-semibold ${theme.surfaceElevated} ${theme.hover}`}
              >
                <Download className="w-3.5 h-3.5" /> Football CSV Template
              </button>
              <button
                onClick={() => {
                  resetDemoDataset();
                  setSettingsOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-semibold ${theme.surfaceElevated} ${theme.hover}`}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore Football Squad
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
