import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Minimize2, CheckCircle2, AlertCircle, Info, Sparkles } from 'lucide-react';
import { PerformanceProvider, usePerformance } from './context/PerformanceContext';
import { Sidebar } from './components/Sidebar';
import { CopilotDrawer } from './components/CopilotDrawer';
import { AddTestModal, SettingsModal } from './components/Modals';

const OverviewView = lazy(() =>
  import('./components/OverviewView').then((m) => ({ default: m.OverviewView }))
);
const TestingLab = lazy(() =>
  import('./components/TestingLab').then((m) => ({ default: m.TestingLab }))
);
const PlayerScoutingStudio = lazy(() =>
  import('./components/PlayerScoutingStudio').then((m) => ({ default: m.PlayerScoutingStudio }))
);
const MatchdayLoadLab = lazy(() =>
  import('./components/MatchdayLoadLab').then((m) => ({ default: m.MatchdayLoadLab }))
);
const DossierView = lazy(() =>
  import('./components/DossierView').then((m) => ({ default: m.DossierView }))
);

function ModuleLoadingFallback({ theme }) {
  return (
    <div className={`p-8 rounded-3xl border animate-pulse space-y-4 ${theme.surface}`}>
      <div className="h-3 w-44 rounded-full bg-white/10" />
      <div className="h-8 w-80 rounded-xl bg-white/10" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <div className="h-28 rounded-2xl bg-white/[0.06]" />
        <div className="h-28 rounded-2xl bg-white/[0.06]" />
        <div className="h-28 rounded-2xl bg-white/[0.06]" />
      </div>
    </div>
  );
}

function StudioShell() {
  const {
    theme,
    focusMode,
    setFocusMode,
    activeSection,
    copilotOpen,
    setCopilotOpen,
    settingsOpen,
    addModalOpen,
    toast
  } = usePerformance();

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCopilotOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCopilotOpen]);

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 flex flex-col lg:flex-row overflow-x-hidden ${theme.page}`}>
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[60] max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-2xl border shadow-2xl text-xs font-medium backdrop-blur-xl animate-fade-up ${
            toast.type === 'error'
              ? 'bg-rose-950/90 border-rose-500/35 text-rose-100'
              : toast.type === 'info'
                ? 'bg-[#171B26]/95 border-[#D4AF6A]/40 text-[#F4F1EA]'
                : 'bg-[#101C18]/95 border-emerald-500/35 text-emerald-100'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 text-[#D8B46C] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="leading-snug">{toast.message}</span>
        </div>
      )}

      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-9 max-w-[1360px] mx-auto w-full space-y-6">
        {focusMode && (
          <div className={`flex items-center justify-between px-4 py-2.5 rounded-full border text-xs no-print ${theme.goldBg}`}>
            <span className="font-medium">
              Presentation Mode active — navigation hidden for clean coach & recruitment walkthroughs.
            </span>
            <button
              onClick={() => setFocusMode(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#090A0E] text-[#F4F1EA] font-semibold"
            >
              <Minimize2 className="w-3 h-3" /> Exit
            </button>
          </div>
        )}

        <Suspense fallback={<ModuleLoadingFallback theme={theme} />}>
          {activeSection === 'overview' && <OverviewView />}
          {activeSection === 'testing' && <TestingLab />}
          {activeSection === 'scouting' && <PlayerScoutingStudio />}
          {activeSection === 'load' && <MatchdayLoadLab />}
          {activeSection === 'dossier' && <DossierView />}
        </Suspense>
      </main>

      {!copilotOpen && !focusMode && (
        <button
          onClick={() => setCopilotOpen(true)}
          className={`hidden lg:inline-flex fixed bottom-6 right-6 z-30 items-center gap-2.5 px-4 py-2.5 rounded-full border shadow-2xl backdrop-blur-xl text-xs font-semibold transition-all hover:scale-[1.02] no-print ${theme.surfaceElevated}`}
          title="Open Football Analyst Copilot (Ctrl+K)"
        >
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#D8B46C] to-[#9E7832] text-[#090A0E] font-serif text-xs font-bold flex items-center justify-center">
            XI
          </span>
          <span>Ask Scout AI</span>
          <Sparkles className={`w-3.5 h-3.5 ${theme.goldText}`} />
        </button>
      )}

      <CopilotDrawer />
      <AddTestModal key={addModalOpen ? 'add-open' : 'add-closed'} />
      <SettingsModal key={settingsOpen ? 'settings-open' : 'settings-closed'} />
    </div>
  );
}

export default function App() {
  return (
    <PerformanceProvider>
      <StudioShell />
    </PerformanceProvider>
  );
}
