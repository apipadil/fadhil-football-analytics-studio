import React, { useState } from 'react';
import { X, Plus, Download, Trash2, KeyRound, ShieldCheck } from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { DATA_PROVENANCE_NOTICE } from '../data/footballData.js';
import { COACH_LAB_CSV_TEMPLATE_HEADER } from '../services/footballAnalytics.js';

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
    athlete_id: selectedAthleteId || '',
    test: activeTestName || '10 m Sprint',
    value: '',
    unit: activeTestUnit || 's'
  });

  if (!addModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (addTestResult(form)) setAddModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className={`w-full max-w-md rounded-xs border p-6 space-y-5 ${theme.surface}`}>
        <div className={`flex items-center justify-between pb-3 border-b ${theme.divider}`}>
          <div>
            <h3 className="font-serif text-lg">Log Test Observation</h3>
            <p className={`text-xs mt-0.5 ${theme.muted}`}>Stored locally in strict 5-column schema.</p>
          </div>
          <button onClick={() => setAddModalOpen(false)} className={`p-1.5 rounded-xs border ${theme.surfaceSubtle}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-[11px] font-medium mb-1 ${theme.muted}`}>Date (YYYY-MM-DD)</label>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`} />
            </div>
            <div>
              <label className={`block text-[11px] font-medium mb-1 ${theme.muted}`}>Player ID (De-identified)</label>
              <input type="text" required placeholder="FB-01" value={form.athlete_id} onChange={(e) => setForm({ ...form, athlete_id: e.target.value })} className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`} />
            </div>
          </div>

          <div>
            <label className={`block text-[11px] font-medium mb-1 ${theme.muted}`}>Test Component</label>
            <input type="text" required placeholder="10 m Sprint" value={form.test} onChange={(e) => setForm({ ...form, test: e.target.value })} className={`w-full px-3 py-2 rounded-xs border outline-none ${theme.input}`} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`block text-[11px] font-medium mb-1 ${theme.muted}`}>Numeric Value</label>
              <input type="number" step="any" required placeholder="1.67" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className={`w-full px-3 py-2 rounded-xs border font-mono tabular-nums outline-none ${theme.input}`} />
            </div>
            <div>
              <label className={`block text-[11px] font-medium mb-1 ${theme.muted}`}>Unit (Exact)</label>
              <input type="text" required placeholder="s" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={`w-full px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`} />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setAddModalOpen(false)} className={`px-3.5 py-2 rounded-xs border font-medium ${theme.surfaceSubtle}`}>
              Cancel
            </button>
            <button type="submit" className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xs font-semibold ${theme.goldButton}`}>
              <Plus className="w-3.5 h-3.5" /> Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SettingsModal() {
  const { theme, settingsOpen, setSettingsOpen, apiKey, setApiKey, clearTestResults, clearNordbordRecords, showToast } = usePerformance();
  const [keyDraft, setKeyDraft] = useState(apiKey);

  if (!settingsOpen) return null;

  const handleDownloadTemplate = () => {
    const schemaOnly = `${COACH_LAB_CSV_TEMPLATE_HEADER}\n`;
    const blob = new Blob([schemaOnly], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'coach_lab_csv_template.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded blank Coach Lab CSV template (header only — zero dummy rows).', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className={`w-full max-w-lg rounded-xs border p-6 space-y-5 ${theme.surface}`}>
        <div className={`flex items-center justify-between pb-3 border-b ${theme.divider}`}>
          <div>
            <h3 className="font-serif text-lg">Settings &amp; Data Governance</h3>
            <p className={`text-xs mt-0.5 ${theme.muted}`}>Local-first configuration and CSV templates.</p>
          </div>
          <button onClick={() => setSettingsOpen(false)} className={`p-1.5 rounded-xs border ${theme.surfaceSubtle}`}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 text-xs">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-medium">
              <KeyRound className={`w-3.5 h-3.5 ${theme.goldText}`} />
              <span>Optional Gemini API Key</span>
            </div>
            <p className={theme.muted}>
              Stored only in your browser. Leave blank to run the built-in local rule engine.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={keyDraft}
                onChange={(e) => setKeyDraft(e.target.value)}
                placeholder="AIza..."
                className={`flex-1 px-3 py-2 rounded-xs border font-mono outline-none ${theme.input}`}
              />
              <button
                onClick={() => {
                  setApiKey(keyDraft.trim());
                  showToast('Saved API key locally.', 'success');
                }}
                className={`px-4 py-2 rounded-xs font-semibold ${theme.goldButton}`}
              >
                Save
              </button>
            </div>
          </div>

          <div className={`pt-4 border-t space-y-3 ${theme.divider}`}>
            <div className="flex items-center gap-2 font-medium">
              <ShieldCheck className={`w-3.5 h-3.5 ${theme.goldText}`} />
              <span>Data Provenance &amp; Template</span>
            </div>
            <p className={`leading-relaxed ${theme.muted}`}>{DATA_PROVENANCE_NOTICE}</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleDownloadTemplate}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border font-medium ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <Download className="w-3.5 h-3.5" /> Download CSV Template
              </button>
              <button
                onClick={() => {
                  clearTestResults();
                  clearNordbordRecords();
                  setSettingsOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xs border font-medium text-[#D46A6A] ${theme.surfaceSubtle} ${theme.hover}`}
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear Local Lab Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
