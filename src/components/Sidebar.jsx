import React from 'react';
import {
  Compass,
  Activity,
  Crosshair,
  Gauge,
  HeartPulse,
  Briefcase,
  MessageSquare,
  SlidersHorizontal,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  X,
  Menu,
  Plus,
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
    testResults,
    nordbordRecords
  } = usePerformance();

  const navItems = [
    {
      id: 'scouting',
      label: 'Player Scouting',
      sub: 'Euro 2024 · StatsBomb',
      icon: Crosshair
    },
    {
      id: 'physical',
      label: 'Physical & Off-Ball',
      sub: 'SkillCorner · A-League 24/25',
      icon: Gauge
    },
    {
      id: 'overview',
      label: 'Squad Overview',
      sub: '5 Formations · 195 Real',
      icon: Compass
    },
    {
      id: 'testing',
      label: 'Physical Testing',
      sub: 'Local CSV / JSON Lab',
      icon: Activity,
      badge: testResults.length > 0 ? testResults.length : null
    },
    {
      id: 'load',
      label: 'Matchday & NordBord',
      sub: 'Real Output + Lab',
      icon: HeartPulse,
      badge: nordbordRecords.length > 0 ? nordbordRecords.length : null
    },
    {
      id: 'dossier',
      label: 'Analyst Profile',
      sub: 'A4 Brief & Sources',
      icon: Briefcase
    }
  ];

  return (
    <>
      {!focusMode && (
        <header
          className={`lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b ${theme.rail}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className={`p-2 rounded-lg border ${theme.surfaceSubtle}`}
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="font-serif text-sm leading-none truncate">Fadhil Football Analytics</div>
              <div className={`text-[11px] font-mono tabular-nums mt-0.5 ${theme.muted}`}>
                {activePlayer?.shortName || selectedAthleteId} ({activePlayer?.position || '—'})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCopilotOpen(true)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border ${theme.surfaceSubtle}`}
            >
              <MessageSquare className={`w-3.5 h-3.5 ${theme.goldText}`} />
              <span>Notes</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className={`p-2 rounded-lg border ${theme.surfaceSubtle}`}
              aria-label="Settings"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </header>
      )}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`${focusMode ? 'hidden' : 'fixed lg:sticky'} top-0 left-0 z-50 lg:z-20 h-screen w-[264px] shrink-0 border-r flex flex-col justify-between p-4 transition-transform duration-200 overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${theme.rail}`}
      >
        <div className="space-y-5">
          {/* Opta Analyst-Style Editorial Brand Masthead */}
          <div className={`flex items-center justify-between pb-4 border-b-2 ${darkMode ? 'border-[#F4F2EC]/25' : 'border-[#111318]'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-[#E11D48] text-white flex items-center justify-center font-mono text-[11px] font-bold tracking-tight shrink-0">
                FA
              </div>
              <div>
                <h1 className="font-serif text-[16px] leading-none tracking-tight">The Pitch Lab</h1>
                <p className={`opta-kicker mt-1 ${theme.muted}`}>Fadhil Analyst</p>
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

          {/* Active Real Player Summary (100% Real Data) */}
          <div className={`pb-4 border-b space-y-1.5 ${theme.divider}`}>
            <div className="flex items-center justify-between text-[11px]">
              <span className={theme.muted}>Active Real Player</span>
              <span className={`font-mono font-medium ${theme.goldText}`}>{activePlayer?.position || '—'}</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-sm font-semibold truncate">{activePlayer?.shortName || activePlayer?.name || selectedAthleteId}</span>
              <span className={`font-mono text-xs tabular-nums shrink-0 ${theme.mutedStrong}`}>
                {activePlayer?.position === 'GK' && typeof activePlayer?.metrics?.savePct === 'number'
                  ? `${activePlayer.metrics.savePct.toFixed(1)}% Sv`
                  : typeof activePlayer?.metrics?.xTPer90 === 'number'
                    ? `${activePlayer.metrics.xTPer90.toFixed(3)} xT`
                    : 'Local Lab'}
              </span>
            </div>
            <div className={`text-[11px] truncate ${theme.muted}`}>
              {activePlayer?.team || '100% Real Data Mode'}
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-0.5">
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
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-sm text-left transition-colors border-l-2 ${
                    active
                      ? `border-l-[#E11D48] ${theme.surface} border-y border-r ${theme.divider}`
                      : `border-l-transparent ${theme.hover}`
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      strokeWidth={1.75}
                      className={`w-4 h-4 shrink-0 ${active ? theme.goldText : theme.muted}`}
                    />
                    <div className="min-w-0">
                      <div className={`text-[13px] font-medium truncate ${active ? '' : theme.mutedStrong}`}>
                        {item.label}
                      </div>
                      <div className={`text-[11px] truncate ${theme.muted}`}>{item.sub}</div>
                    </div>
                  </div>
                  {item.badge != null && (
                    <span className={`text-[11px] font-mono tabular-nums ${theme.muted}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls */}
        <div className={`pt-4 mt-6 border-t space-y-2 ${theme.divider}`}>
          <button
            onClick={() => {
              setCopilotOpen(true);
              setMobileOpen(false);
            }}
            className={`w-full py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-between transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
            title="Open Analyst Notes (Ctrl+K)"
          >
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className={`w-3.5 h-3.5 ${theme.goldText}`} />
              <span>Analyst Notes</span>
            </span>
            <kbd className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${theme.tag}`}>Ctrl+K</kbd>
          </button>

          <button
            onClick={() => setAddModalOpen(true)}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${theme.goldButton}`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Test Result</span>
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`py-2 rounded-lg border flex items-center justify-center text-xs transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
              title="Toggle Dark / Light Theme"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setFocusMode(!focusMode)}
              className={`py-2 rounded-lg border flex items-center justify-center text-xs transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
              title="Presentation Mode"
              aria-label="Presentation mode"
            >
              {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className={`py-2 rounded-lg border flex items-center justify-center text-xs transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
              title="Settings & Governance"
              aria-label="Settings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`w-full py-2 px-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-colors ${theme.surfaceSubtle} ${theme.hover} ${theme.mutedStrong}`}
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub Repository</span>
          </a>
        </div>
      </aside>
    </>
  );
}
