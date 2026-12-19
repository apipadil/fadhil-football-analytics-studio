import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Minimize2, CheckCircle2, AlertCircle, Info, MessageSquare } from 'lucide-react';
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
    <div className={`p-6 rounded-xl border space-y-4 ${theme.surface}`}>
      <div className={`text-xs font-mono ${theme.muted}`}>Loading module...</div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`h-24 rounded-lg border ${theme.surfaceSubtle}`} />
        <div className={`h-24 rounded-lg border ${theme.surfaceSubtle}`} />
        <div className={`h-24 rounded-lg border ${theme.surfaceSubtle}`} />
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
    <div className={`min-h-screen w-full transition-colors duration-200 flex flex-col lg:flex-row overflow-x-hidden ${theme.page}`}>
      {toast && (
        <div
          className={`fixed top-4 right-4 z-[60] max-w-sm flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
            toast.type === 'error'
              ? 'bg-[#261618] border-[#6E3036] text-[#F5D0D4]'
              : toast.type === 'info'
                ? `${theme.surfaceElevated}`
                : 'bg-[#11231B] border-[#275C44] text-[#CBEAD9]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#D46A6A] shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className={`w-4 h-4 shrink-0 ${theme.goldText}`} />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#3AB57E] shrink-0" />
          )}
          <span className="leading-snug">{toast.message}</span>
        </div>
      )}

      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-7 lg:px-10 lg:pt-8 lg:pb-20 max-w-[1360px] mx-auto w-full space-y-6">
        {focusMode && (
          <div className={`flex items-center justify-between px-4 py-2 rounded-lg border text-xs no-print ${theme.surfaceElevated}`}>
            <span className={theme.mutedStrong}>
              Presentation mode active — sidebar hidden for screen-sharing.
            </span>
            <button
              onClick={() => setFocusMode(false)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Minimize2 className="w-3.5 h-3.5" /> Exit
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
          className={`hidden lg:inline-flex fixed bottom-5 right-5 z-30 items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors no-print ${theme.surfaceElevated} ${theme.hover}`}
          title="Open Analyst Notes (Ctrl+K)"
        >
          <MessageSquare className={`w-3.5 h-3.5 ${theme.goldText}`} />
          <span>Analyst Notes</span>
          <kbd className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${theme.tag}`}>Ctrl+K</kbd>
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
