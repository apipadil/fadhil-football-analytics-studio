import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  getThemeTokens,
  FOOTBALL_SQUAD,
  INITIAL_FOOTBALL_TESTS,
  FOOTBALL_WORKLOAD,
  FOOTBALL_MOBILITY_SCREEN,
  POSITION_BENCHMARKS
} from '../data/footballData.js';
import {
  parseTestingCSV,
  computeSeriesStats,
  computePlayerBenchmarkCard,
  computeWorkloadMetrics,
  askFootballAnalyst
} from '../services/footballAnalytics.js';

const PerformanceContext = createContext(null);

function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

const DEFAULT_COPILOT_GREETING = {
  id: 'welcome-football-analyst',
  role: 'analyst',
  engine: 'Local Football Intelligence Engine',
  timestamp: new Date().toISOString(),
  text:
    'Welcome to Fadhil Football Performance Studio. Every benchmark in this platform is grounded in official football sports-science norms (FIFA Training Centre GPS, PubMed/Sports Medicine positional speed & CMJ, Buchheit 30-15 IFT, Opar & Timmins NordBord, Nimphius COD Deficit, and Opta/StatsBomb scouting taxonomy).\n\nSelect any player on the 4-3-3 pitch or ask me to audit positional gaps, head-to-head scouting fit, or Matchday microcycle loads.'
};

export function PerformanceProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => loadStorage('ffps_dark_mode_v3', false));
  const [focusMode, setFocusMode] = useState(false);
  const [activeSection, setActiveSection] = useState('scouting'); // scouting | overview | testing | load | dossier
  const [loadTab, setLoadTab] = useState('workload'); // workload | nordbord
  const [benchmarkTier, setBenchmarkTier] = useState('pro'); // pro | academy

  const [copilotOpen, setCopilotOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [apiKey, setApiKey] = useState(() => loadStorage('ffps_gemini_key', ''));

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  const [testResults, setTestResults] = useState(() =>
    loadStorage('ffps_football_tests_v2', INITIAL_FOOTBALL_TESTS)
  );
  const [datasetSource, setDatasetSource] = useState(() =>
    loadStorage('ffps_dataset_source_v2', 'Synthetic Football Squad Cohort (n=6 Outfield Roles)')
  );
  const [selectedAthleteId, setSelectedAthleteId] = useState('FB-01');
  const [comparePlayerId, setComparePlayerId] = useState('FB-02');
  const [selectedTestKey, setSelectedTestKey] = useState('10 m Sprint|s');

  const [copilotMessages, setCopilotMessages] = useState(() =>
    loadStorage('ffps_copilot_messages_v2', [DEFAULT_COPILOT_GREETING])
  );
  const [copilotBusy, setCopilotBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState('local');
  const hydratingRef = useRef(false);

  useEffect(() => saveStorage('ffps_dark_mode_v3', darkMode), [darkMode]);
  useEffect(() => saveStorage('ffps_gemini_key', apiKey), [apiKey]);
  useEffect(() => saveStorage('ffps_football_tests_v2', testResults), [testResults]);
  useEffect(() => saveStorage('ffps_dataset_source_v2', datasetSource), [datasetSource]);
  useEffect(() => saveStorage('ffps_copilot_messages_v2', copilotMessages.slice(-30)), [copilotMessages]);

  useEffect(() => {
    let active = true;
    fetch('/api/studio-state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setSyncStatus('synced');
        if (!data.empty && data.schemaVersion === 'football-v2' && Array.isArray(data.testResults) && data.testResults.length > 0) {
          hydratingRef.current = true;
          setTestResults(data.testResults);
          if (data.datasetSource) setDatasetSource(data.datasetSource);
          setTimeout(() => {
            hydratingRef.current = false;
          }, 150);
        }
      })
      .catch(() => setSyncStatus('local'));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (syncStatus !== 'synced' || hydratingRef.current) return;
    const timer = setTimeout(() => {
      fetch('/api/studio-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemaVersion: 'football-v2',
          updatedAt: Date.now(),
          testResults,
          datasetSource
        })
      }).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [testResults, datasetSource, syncStatus]);

  const theme = useMemo(() => getThemeTokens(darkMode), [darkMode]);

  const athleteIds = useMemo(() => {
    const ids = Array.from(new Set(testResults.map((r) => r.athlete_id))).sort();
    return ids.length ? ids : ['FB-01'];
  }, [testResults]);

  const effectiveAthleteId = athleteIds.includes(selectedAthleteId) ? selectedAthleteId : athleteIds[0];

  const activePlayer = useMemo(() => {
    return (
      FOOTBALL_SQUAD.find((p) => p.id === effectiveAthleteId) || {
        ...FOOTBALL_SQUAD[0],
        id: effectiveAthleteId,
        codeName: `${effectiveAthleteId} · Custom CSV Player`,
        exactRole: 'Uploaded Football Athlete'
      }
    );
  }, [effectiveAthleteId]);

  const activePositionSpec = useMemo(
    () => POSITION_BENCHMARKS[activePlayer.position] || POSITION_BENCHMARKS.FB,
    [activePlayer.position]
  );

  const athleteRows = useMemo(
    () => testResults.filter((r) => r.athlete_id === effectiveAthleteId),
    [testResults, effectiveAthleteId]
  );

  const availableTests = useMemo(() => {
    const seen = new Map();
    athleteRows.forEach((r) => {
      const k = `${r.test}|${r.unit}`;
      if (!seen.has(k)) seen.set(k, { key: k, test: r.test, unit: r.unit });
    });
    return Array.from(seen.values());
  }, [athleteRows]);

  const effectiveTestKey = availableTests.some((t) => t.key === selectedTestKey)
    ? selectedTestKey
    : availableTests[0]?.key || '10 m Sprint|s';

  const [activeTestName, activeTestUnit] = effectiveTestKey.split('|');

  const seriesStats = useMemo(
    () =>
      computeSeriesStats(
        athleteRows,
        testResults,
        activeTestName,
        activeTestUnit,
        activePlayer.position,
        benchmarkTier
      ),
    [athleteRows, testResults, activeTestName, activeTestUnit, activePlayer.position, benchmarkTier]
  );

  const benchmarkCard = useMemo(
    () => computePlayerBenchmarkCard(activePlayer, testResults, benchmarkTier),
    [activePlayer, testResults, benchmarkTier]
  );

  const workloadData = useMemo(() => {
    const raw = FOOTBALL_WORKLOAD[effectiveAthleteId] || FOOTBALL_WORKLOAD['FB-01'];
    return computeWorkloadMetrics(raw);
  }, [effectiveAthleteId]);

  const mobilityScreen = useMemo(
    () => FOOTBALL_MOBILITY_SCREEN[effectiveAthleteId] || FOOTBALL_MOBILITY_SCREEN['FB-01'],
    [effectiveAthleteId]
  );

  const importCSVText = useCallback(
    (rawText, fileName = 'uploaded.csv') => {
      try {
        const parsed = parseTestingCSV(rawText);
        setTestResults(parsed);
        setDatasetSource(`Local CSV · ${fileName} (${parsed.length} rows)`);
        setSelectedAthleteId(parsed[0].athlete_id);
        setSelectedTestKey(`${parsed[0].test}|${parsed[0].unit}`);
        showToast(`Loaded ${parsed.length} validated football rows from ${fileName}.`, 'success');
        return true;
      } catch (err) {
        showToast(err.message || 'CSV validation failed.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const addTestResult = useCallback(
    (row) => {
      const clean = {
        date: String(row.date).trim(),
        athlete_id: String(row.athlete_id).trim(),
        test: String(row.test).trim(),
        value: Number(row.value),
        unit: String(row.unit).trim()
      };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.date) || !clean.athlete_id || !clean.test || !clean.unit || !Number.isFinite(clean.value)) {
        showToast('Enter valid ISO date, player ID, test, unit, and numeric value.', 'error');
        return false;
      }
      const dup = testResults.some(
        (r) =>
          r.athlete_id === clean.athlete_id &&
          r.test === clean.test &&
          r.unit === clean.unit &&
          r.date === clean.date
      );
      if (dup) {
        showToast('A result already exists for that player, test, unit, and date.', 'error');
        return false;
      }
      setTestResults((prev) => [...prev, clean]);
      setSelectedAthleteId(clean.athlete_id);
      setSelectedTestKey(`${clean.test}|${clean.unit}`);
      showToast(`Logged ${clean.test} (${clean.value} ${clean.unit}) for ${clean.athlete_id}.`, 'success');
      return true;
    },
    [testResults, showToast]
  );

  const deleteTestResult = useCallback(
    (target) => {
      setTestResults((prev) =>
        prev.filter(
          (r) =>
            !(
              r.date === target.date &&
              r.athlete_id === target.athlete_id &&
              r.test === target.test &&
              r.unit === target.unit
            )
        )
      );
      showToast(`Removed ${target.date} test for ${target.athlete_id}.`, 'info');
    },
    [showToast]
  );

  const resetDemoDataset = useCallback(() => {
    setTestResults(INITIAL_FOOTBALL_TESTS);
    setDatasetSource('Synthetic Football Squad Cohort (n=6 Outfield Roles)');
    setSelectedAthleteId('FB-01');
    setSelectedTestKey('10 m Sprint|s');
    showToast('Restored synthetic football squad dataset.', 'info');
  }, [showToast]);

  const liveContext = useMemo(
    () => ({
      playerId: effectiveAthleteId,
      playerRole: activePlayer.exactRole,
      position: activePlayer.position,
      testLabel: activeTestName,
      unit: activeTestUnit,
      latestValue: seriesStats.latest?.value ?? null,
      delta: seriesStats.delta,
      benchmarkStatus: seriesStats.benchmarkEval?.status,
      benchmarkRange: seriesStats.benchmarkEval?.range,
      roleFitScore: benchmarkCard.roleFitScore,
      codDeficit: benchmarkCard.codDeficit,
      acwr: workloadData.latest?.acwr ?? null,
      peakAcwr: workloadData.last7Peak?.acwr ?? null,
      peakDay: workloadData.last7Peak?.day ?? null,
      nordbordAsymPct: benchmarkCard.nordbordAsym.pct
    }),
    [effectiveAthleteId, activePlayer, activeTestName, activeTestUnit, seriesStats, benchmarkCard, workloadData]
  );

  const sendCopilotQuestion = useCallback(
    async (question) => {
      const q = String(question || '').trim();
      if (!q || copilotBusy) return;
      setCopilotMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', timestamp: new Date().toISOString(), text: q }
      ]);
      setCopilotBusy(true);
      try {
        const res = await askFootballAnalyst(q, liveContext, apiKey);
        setCopilotMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'analyst',
            engine: res.engine,
            timestamp: new Date().toISOString(),
            text: res.text
          }
        ]);
      } finally {
        setCopilotBusy(false);
      }
    },
    [copilotBusy, liveContext, apiKey]
  );

  const openCopilotWithQuestion = useCallback(
    (question) => {
      setCopilotOpen(true);
      if (question) setTimeout(() => sendCopilotQuestion(question), 80);
    },
    [sendCopilotQuestion]
  );

  const navigateTo = useCallback((section, subTab = null) => {
    setActiveSection(section);
    if (section === 'load' && subTab) setLoadTab(subTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const value = {
    theme,
    darkMode,
    setDarkMode,
    focusMode,
    setFocusMode,
    activeSection,
    setActiveSection,
    loadTab,
    setLoadTab,
    benchmarkTier,
    setBenchmarkTier,
    navigateTo,
    copilotOpen,
    setCopilotOpen,
    settingsOpen,
    setSettingsOpen,
    addModalOpen,
    setAddModalOpen,
    apiKey,
    setApiKey,
    hasApiKey: Boolean(apiKey && apiKey.trim().length > 10),
    syncStatus,
    toast,
    showToast,
    footballSquad: FOOTBALL_SQUAD,
    testResults,
    datasetSource,
    athleteIds,
    selectedAthleteId: effectiveAthleteId,
    setSelectedAthleteId,
    comparePlayerId,
    setComparePlayerId,
    availableTests,
    selectedTestKey: effectiveTestKey,
    setSelectedTestKey,
    activeTestName,
    activeTestUnit,
    activePlayer,
    activePositionSpec,
    seriesStats,
    benchmarkCard,
    workloadData,
    mobilityScreen,
    importCSVText,
    addTestResult,
    deleteTestResult,
    resetDemoDataset,
    copilotMessages,
    setCopilotMessages,
    copilotBusy,
    sendCopilotQuestion,
    openCopilotWithQuestion
  };

  return <PerformanceContext.Provider value={value}>{children}</PerformanceContext.Provider>;
}

export function usePerformance() {
  const ctx = useContext(PerformanceContext);
  if (!ctx) throw new Error('usePerformance must be used inside PerformanceProvider');
  return ctx;
}
