import React, { useState, useRef, useEffect } from 'react';
import { X, Send, RotateCcw, MessageSquare } from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';

export function CopilotDrawer() {
  const {
    theme,
    copilotOpen,
    setCopilotOpen,
    copilotMessages,
    setCopilotMessages,
    copilotBusy,
    sendCopilotQuestion,
    selectedAthleteId,
    activePlayer,
    activeTestName,
    hasApiKey
  } = usePerformance();

  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (copilotOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [copilotMessages, copilotOpen]);

  if (!copilotOpen) return null;

  const quickPrompts = [
    `Summarize real Euro 2024 metrics for ${activePlayer?.name || selectedAthleteId}`,
    `Check local Physical Testing & NordBord records for ${activePlayer?.shortName || selectedAthleteId}`,
    'Explain how to import real athlete CSV/JSON lab files'
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendCopilotQuestion(draft);
    setDraft('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55">
      <div className="flex-1" onClick={() => setCopilotOpen(false)} />
      <aside className={`w-full max-w-md h-full border-l flex flex-col ${theme.rail}`}>
        <div className={`px-5 py-4 border-b flex items-center justify-between ${theme.divider}`}>
          <div className="flex items-center gap-2.5">
            <MessageSquare className={`w-4 h-4 ${theme.goldText}`} />
            <div>
              <div className="font-serif text-sm leading-tight">Analyst Notes &amp; Q&amp;A</div>
              <div className={`text-[11px] font-mono ${theme.muted}`}>
                {hasApiKey ? 'Gemini Live' : 'Local Real-Data Engine'} · {activePlayer?.shortName || selectedAthleteId} ({activePlayer?.position || '—'})
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCopilotMessages((prev) => prev.slice(0, 1))}
              className={`p-1.5 rounded-lg border ${theme.surfaceSubtle} ${theme.hover}`}
              title="Reset notes"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCopilotOpen(false)}
              className={`p-1.5 rounded-lg border ${theme.surfaceSubtle} ${theme.hover}`}
              aria-label="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {copilotMessages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[92%] px-3.5 py-2.5 rounded-lg text-xs leading-relaxed whitespace-pre-line border ${
                  msg.role === 'user' ? theme.goldBg : `${theme.surface} ${theme.mutedStrong}`
                }`}
              >
                {msg.text}
              </div>
              {msg.engine && <span className={`text-[10px] font-mono mt-1 ${theme.muted}`}>{msg.engine}</span>}
            </div>
          ))}
          {copilotBusy && (
            <div className={`text-xs font-mono ${theme.muted}`}>Computing summary...</div>
          )}
          <div ref={endRef} />
        </div>

        <div className={`px-5 py-3 border-t flex flex-wrap gap-1.5 ${theme.divider}`}>
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => sendCopilotQuestion(p)}
              className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors text-left ${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`}
            >
              {p}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className={`p-4 border-t flex items-center gap-2 ${theme.divider}`}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about positional norms, COD deficit, or ACWR..."
            className={`flex-1 px-3 py-2 rounded-lg border text-xs outline-none ${theme.input}`}
          />
          <button
            type="submit"
            disabled={copilotBusy || !draft.trim()}
            className={`p-2 rounded-lg disabled:opacity-40 transition-colors ${theme.goldButton}`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
