import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, RotateCcw } from 'lucide-react';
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
    `Audit ${selectedAthleteId} (${activePlayer.position}) vs Pro ${activeTestName} benchmark`,
    `Evaluate ${selectedAthleteId} scouting Role-Fit, COD Deficit & NordBord`,
    `Review Matchday MD-4 to MD workload & EWMA ACWR guardrails`
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendCopilotQuestion(draft);
    setDraft('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs">
      <div className="flex-1" onClick={() => setCopilotOpen(false)} />
      <aside className={`w-full max-w-md h-full border-l flex flex-col shadow-2xl ${theme.rail}`}>
        <div className={`p-5 border-b flex items-center justify-between ${theme.divider}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D8B46C] to-[#9E7832] text-[#090A0E] font-serif font-bold flex items-center justify-center">
              XI
            </div>
            <div>
              <div className="font-serif text-base leading-none">Football Analyst Copilot</div>
              <div className={`text-[10px] font-mono mt-1 ${theme.muted}`}>
                {hasApiKey ? 'Gemini Live Connected' : 'Local Football Engine'} · {selectedAthleteId} ({activePlayer.position})
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCopilotMessages((prev) => prev.slice(0, 1))}
              className={`p-2 rounded-xl border ${theme.surfaceSubtle} ${theme.hover}`}
              title="Reset chat"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setCopilotOpen(false)}
              className={`p-2 rounded-xl border ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {copilotMessages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[90%] px-4 py-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line border ${
                  msg.role === 'user' ? theme.goldBg : `${theme.surfaceElevated} ${theme.mutedStrong}`
                }`}
              >
                {msg.text}
              </div>
              {msg.engine && <span className={`text-[10px] font-mono mt-1 px-1 ${theme.muted}`}>{msg.engine}</span>}
            </div>
          ))}
          {copilotBusy && (
            <div className={`text-xs font-mono flex items-center gap-2 ${theme.goldText}`}>
              <Sparkles className="w-3.5 h-3.5 animate-soft-pulse" /> Synthesizing football intelligence...
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className={`px-5 py-3 border-t flex flex-wrap gap-1.5 ${theme.divider}`}>
          {quickPrompts.map((p) => (
            <button
              key={p}
              onClick={() => sendCopilotQuestion(p)}
              className={`text-[10px] px-2.5 py-1 rounded-full border transition-all text-left ${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`}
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
            placeholder="Ask about positional norms, COD deficit, scouting, or ACWR..."
            className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs outline-none ${theme.input}`}
          />
          <button
            type="submit"
            disabled={copilotBusy || !draft.trim()}
            className={`p-2.5 rounded-xl disabled:opacity-40 transition-all ${theme.goldButton}`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
