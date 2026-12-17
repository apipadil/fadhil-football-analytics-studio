import React from 'react';
import {
  Compass,
  Activity,
  Crosshair,
  HeartPulse,
  Briefcase,
  MessageSquareText,
  SlidersHorizontal,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  X,
  Menu,
  Plus,
  ShieldCheck,
  Github
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import { GITHUB_REPO_URL } from '../data/footballData.js';

export function Sidebar({ mobileOpen, setMobileOpen }) {
  const {
    theme,
    darkMode,
    setDarkMode,
    focusMode,
    setFocusMode,
    activeSection,
    navigateTo,
    setCopilotOpen,
    setSettingsOpen,
    setAddModalOpen,
    selectedAthleteId,
    activePlayer,
    benchmarkCard,
    testResults,
    syncStatus
  } = usePerformance();

  const navItems = [
    {
      id: 'overview',
      label: 'Squad Hub (4-3-3)',
      sub: 'Position Map & Brief',
      icon: Compass
    },
    {
      id: 'testing',
      label: 'Testing & Benchmarks',
      sub: 'FIFA / PubMed Norms',
      icon: Activity,
      badge: testResults.length
    },
    {
      id: 'scouting',
      label: 'Player Scouting Lab',
      sub: 'Pitch · Radar · H2H Fit',
      icon: Crosshair
    },
    {
      id: 'load',
      label: 'Matchday & NordBord',
      sub: 'MD-4→MD · Hamstring',
      icon: HeartPulse
    },
    {
      id: 'dossier',
      label: 'Analyst Dossier',
      sub: 'CV · Official Sources',
      icon: Briefcase
    }
  ];

  return (
    <>
      {!focusMode && (
        <header
          className={`lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b ${theme.rail}`}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className={`p-2 rounded-xl border ${theme.surfaceSubtle}`}
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div>
              <div className="font-serif text-base leading-none">Fadhil Football Lab</div>
              <div className={`text-[10px] font-mono mt-0.5 ${theme.muted}`}>
                {selectedAthleteId} ({activePlayer.position}) · Fit {benchmarkCard.roleFitScore}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCopilotOpen(true)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${theme.goldBg}`}
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span>Scout AI</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className={`p-2 rounded-xl border ${theme.surfaceSubtle}`}
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`${focusMode ? 'hidden' : 'fixed lg:sticky'} top-0 left-0 z-50 lg:z-20 h-screen w-[276px] shrink-0 border-r flex flex-col justify-between p-5 transition-transform duration-300 overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${theme.rail}`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D8B46C] to-[#9E7832] flex items-center justify-center text-[#0B0C10] font-serif text-base font-bold shadow-[0_6px_20px_rgba(212,175,106,0.28)]">
                XI
              </div>
              <div>
                <h1 className="font-serif text-[16px] leading-none">Fadhil Football Lab</h1>
                <p className={`text-[10px] uppercase tracking-[0.18em] mt-1 ${theme.muted}`}>
                  Performance & Scouting
                </p>
              </div>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className={`lg:hidden p-1.5 rounded-lg ${theme.hover}`}
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className={`p-3.5 rounded-2xl border ${theme.surfaceSubtle}`}>
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em]">
              <span className={theme.muted}>Selected Player</span>
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-400">
                <ShieldCheck className="w-3 h-3" /> {activePlayer.position}
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <div className="font-mono text-xl font-semibold tracking-tight tabular-nums">
                {selectedAthleteId}
              </div>
              <div className="flex flex-col items-end">
                <div className={`font-mono text-xs font-semibold tabular-nums ${theme.goldText}`}>
                  Fit {benchmarkCard.roleFitScore}/100
                </div>
                <div className={`text-[10px] ${theme.muted}`}>
                  {syncStatus === 'synced' ? 'Local Sync On' : 'Local Mode'}
                </div>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    navigateTo(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-left transition-all border ${
                    active ? `${theme.surfaceElevated} shadow-sm` : `border-transparent ${theme.hover}`
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-[#D4AF6A]/18 text-[#D8B46C]' : `${theme.surfaceSubtle} ${theme.muted}`
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className={`text-xs font-semibold truncate ${active ? '' : theme.mutedStrong}`}>
                        {item.label}
                      </div>
                      <div className={`text-[10px] truncate ${theme.muted}`}>{item.sub}</div>
                    </div>
                  </div>
                  {item.badge != null && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${theme.surfaceSubtle} ${theme.muted}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className={`pt-4 mt-6 border-t space-y-2.5 ${theme.divider}`}>
          <button
            onClick={() => setAddModalOpen(true)}
            className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${theme.goldButton}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Football Test</span>
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`py-2 rounded-xl border flex items-center justify-center text-[11px] font-medium transition-all ${theme.surfaceSubtle} ${theme.hover}`}
              title="Toggle Obsidian / Porcelain Theme"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#D8B46C]" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setFocusMode(!focusMode)}
              className={`py-2 rounded-xl border flex items-center justify-center text-[11px] font-medium transition-all ${theme.surfaceSubtle} ${theme.hover}`}
              title="Presentation Mode"
            >
              {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className={`py-2 rounded-xl border flex items-center justify-center text-[11px] font-medium transition-all ${theme.surfaceSubtle} ${theme.hover}`}
              title="Settings & Governance"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`w-full py-2 px-3 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-2 transition-all ${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`}
          >
            <Github className="w-3.5 h-3.5" />
            <span>View Source on GitHub</span>
          </a>
        </div>
      </aside>
    </>
  );
}
