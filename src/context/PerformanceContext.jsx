import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import statsbombData from '../data/statsbombEuro2024.json';
import { getThemeTokens } from '../data/footballData.js';
import {
  parseTestingCSV,
  parseTestingJSON,
  parseNordbordCSV,
  parseNordbordJSON,
  parseCoachLabCSV,
  parseCoachLabJSON,
  computeSeriesStats,
  computeBilateralAsymmetry,
  askFootballAnalyst
} from '../services/footballAnalytics.js';
import {
  FORMATIONS,
  buildRealRoster,
  buildDefaultFormationLineup
} from '../services/formations.js';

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
  id: 'welcome-real-data-analyst',
  role: 'analyst',
  engine: 'Local Real-Data Engine',
  timestamp: new Date().toISOString(),
  text:
    'Welcome to FASE Lab (100% Real-Data Mode). All numbers shown come strictly from Hudl StatsBomb Open Data (UEFA Euro 2024), SkillCorner Open Data (A-League 2024/25), or your own imported CSV/JSON athlete lab files—zero dummy or simulated values.'
};

export function PerformanceProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => loadStorage('ffps_dark_mode_v3', false));
  const [focusMode, setFocusMode] = useState(false);
  const [activeSection, setActiveSection] = useState('scouting'); // scouting | overview | physical | dossier | coachlab
  const [loadTab, setLoadTab] = useState('matchday_events');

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

  // 100% Real User-Imported Lab Data (fresh keys -> starts cleanly empty [])
  const [testResults, setTestResults] = useState(() => loadStorage('ffps_real_tests_v3', []));
  const [testSourceLabel, setTestSourceLabel] = useState(() =>
    loadStorage('ffps_real_tests_source_v3', 'No local lab file imported yet')
  );
  const [nordbordRecords, setNordbordRecords] = useState(() =>
    loadStorage('ffps_real_nordbord_v1', [])
  );
  const [nordbordSourceLabel, setNordbordSourceLabel] = useState(() =>
    loadStorage('ffps_real_nordbord_source_v1', 'No local NordBord file imported yet')
  );

  // Dynamic Formation State (strictly real Euro 2024 players)
  const [formationKey, setFormationKey] = useState(() =>
    loadStorage('ffps_real_formation_key_v2', '4-3-3')
  );
  const [formationLineups, setFormationLineups] = useState(() =>
    loadStorage('ffps_real_formation_lineups_v2', {})
  );

  const euroPlayers = statsbombData.screenerPlayers || [];
  const goalkeepers = statsbombData.goalkeepers || [];

  const defaultPlayerId = useMemo(() => {
    const yamal = euroPlayers.find((p) => p.name.includes('Lamine Yamal'));
    return yamal?.id || euroPlayers[0]?.id || '';
  }, [euroPlayers]);

  const [selectedAthleteId, setSelectedAthleteId] = useState(() => defaultPlayerId);
  const [selectedTestKey, setSelectedTestKey] = useState('');

  const [copilotMessages, setCopilotMessages] = useState(() =>
    loadStorage('ffps_copilot_messages_v3', [DEFAULT_COPILOT_GREETING])
  );
  const [copilotBusy, setCopilotBusy] = useState(false);

  useEffect(() => saveStorage('ffps_dark_mode_v3', darkMode), [darkMode]);
  useEffect(() => saveStorage('ffps_gemini_key', apiKey), [apiKey]);
  useEffect(() => saveStorage('ffps_real_tests_v3', testResults), [testResults]);
  useEffect(() => saveStorage('ffps_real_tests_source_v3', testSourceLabel), [testSourceLabel]);
  useEffect(() => saveStorage('ffps_real_nordbord_v1', nordbordRecords), [nordbordRecords]);
  useEffect(() => saveStorage('ffps_real_nordbord_source_v1', nordbordSourceLabel), [nordbordSourceLabel]);
  useEffect(() => saveStorage('ffps_real_formation_key_v2', formationKey), [formationKey]);
  useEffect(() => saveStorage('ffps_real_formation_lineups_v2', formationLineups), [formationLineups]);
  useEffect(() => saveStorage('ffps_copilot_messages_v3', copilotMessages.slice(-30)), [copilotMessages]);

  const theme = useMemo(() => getThemeTokens(darkMode), [darkMode]);

  const allRealPlayers = useMemo(
    () => buildRealRoster(euroPlayers, goalkeepers, testResults, nordbordRecords),
    [euroPlayers, goalkeepers, testResults, nordbordRecords]
  );

  const effectiveAthleteId = useMemo(
    () =>
      allRealPlayers.some((p) => p.id === selectedAthleteId)
        ? selectedAthleteId
        : allRealPlayers[0]?.id || '',
    [allRealPlayers, selectedAthleteId]
  );

  const activePlayer = useMemo(
    () => allRealPlayers.find((p) => p.id === effectiveAthleteId) || allRealPlayers[0] || null,
    [allRealPlayers, effectiveAthleteId]
  );

  // Strictly real user-imported observations for the selected player (empty if none)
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
    : availableTests[0]?.key || '';

  const [activeTestName, activeTestUnit] = effectiveTestKey ? effectiveTestKey.split('|') : ['', ''];

  const seriesStats = useMemo(() => {
    if (!effectiveTestKey) return null;
    return computeSeriesStats(athleteRows, testResults, activeTestName, activeTestUnit);
  }, [athleteRows, testResults, effectiveTestKey, activeTestName, activeTestUnit]);

  const playerNordbordRecords = useMemo(
    () =>
      nordbordRecords
        .filter((r) => r.athlete_id === effectiveAthleteId)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [nordbordRecords, effectiveAthleteId]
  );

  const activeFormation = useMemo(
    () => FORMATIONS[formationKey] || FORMATIONS['4-3-3'],
    [formationKey]
  );

  const activeLineup = useMemo(() => {
    const defaults = buildDefaultFormationLineup(activeFormation.id, allRealPlayers);
    const saved = formationLineups[activeFormation.id] || {};
    const validIds = new Set(allRealPlayers.map((p) => p.id));
    const merged = { ...defaults };
    for (const [slotId, pid] of Object.entries(saved)) {
      if (validIds.has(pid)) merged[slotId] = pid;
    }
    return merged;
  }, [activeFormation.id, allRealPlayers, formationLineups]);

  const assignPlayerToSlot = useCallback(
    (formId, slotId, playerId) => {
      setFormationLineups((prev) => ({
        ...prev,
        [formId]: {
          ...(prev[formId] || {}),
          [slotId]: playerId
        }
      }));
      setSelectedAthleteId(playerId);
      const picked = allRealPlayers.find((p) => p.id === playerId);
      if (picked) {
        showToast(`Assigned ${picked.name} to ${slotId} (${formId}).`, 'info');
      }
    },
    [allRealPlayers, showToast]
  );

  const resetFormationLineup = useCallback(
    (formId) => {
      setFormationLineups((prev) => {
        const next = { ...prev };
        delete next[formId];
        return next;
      });
      showToast(`Restored default Euro 2024 XI for ${formId}.`, 'info');
    },
    [showToast]
  );

  const applyPresetLineup = useCallback(
    (formId, nextLineup, label) => {
      if (!nextLineup) return;
      setFormationLineups((prev) => ({
        ...prev,
        [formId]: { ...nextLineup }
      }));
      showToast(`Loaded ${label} in ${formId}.`, 'success');
    },
    [showToast]
  );

  const swapFormationSlots = useCallback(
    (formId, slotA, slotB, currentLineup) => {
      if (!slotA || !slotB || slotA === slotB) return;
      const pidA = currentLineup?.[slotA];
      const pidB = currentLineup?.[slotB];
      if (!pidA || !pidB) return;
      setFormationLineups((prev) => ({
        ...prev,
        [formId]: {
          ...(prev[formId] || currentLineup),
          [slotA]: pidB,
          [slotB]: pidA
        }
      }));
      const pA = allRealPlayers.find((p) => p.id === pidA);
      const pB = allRealPlayers.find((p) => p.id === pidB);
      showToast(`Swapped ${pA?.shortName || slotA} (${slotA}) ↔ ${pB?.shortName || slotB} (${slotB}).`, 'info');
    },
    [allRealPlayers, showToast]
  );

  const importTestingFile = useCallback(
    (rawText, fileName = 'uploaded.csv', merge = true) => {
      try {
        const isJson = fileName.toLowerCase().endsWith('.json') || rawText.trim().startsWith('[') || rawText.trim().startsWith('{');
        const parsed = isJson ? parseTestingJSON(rawText) : parseTestingCSV(rawText);
        setTestResults((prev) => {
          if (!merge) return parsed;
          const map = new Map(prev.map((r) => [`${r.athlete_id}|${r.test}|${r.unit}|${r.date}`, r]));
          parsed.forEach((r) => map.set(`${r.athlete_id}|${r.test}|${r.unit}|${r.date}`, r));
          return Array.from(map.values());
        });
        setTestSourceLabel(`Local Import · ${fileName} (${parsed.length} rows)`);
        setSelectedAthleteId(parsed[0].athlete_id);
        setSelectedTestKey(`${parsed[0].test}|${parsed[0].unit}`);
        showToast(`Imported ${parsed.length} real lab observations from ${fileName}.`, 'success');
        return true;
      } catch (err) {
        showToast(err.message || 'Lab file validation failed.', 'error');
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
      setTestSourceLabel('Local Client Log / Import');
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
      showToast(`Removed ${target.date} observation for ${target.athlete_id}.`, 'info');
    },
    [showToast]
  );

  const clearTestResults = useCallback(() => {
    setTestResults([]);
    setTestSourceLabel('No local lab file imported yet');
    showToast('Cleared all local lab test records.', 'info');
  }, [showToast]);

  const importNordbordFile = useCallback(
    (rawText, fileName = 'nordbord.csv', merge = true) => {
      try {
        const isJson = fileName.toLowerCase().endsWith('.json') || rawText.trim().startsWith('[') || rawText.trim().startsWith('{');
        const parsed = isJson ? parseNordbordJSON(rawText) : parseNordbordCSV(rawText);
        setNordbordRecords((prev) => {
          if (!merge) return parsed;
          const map = new Map(prev.map((r) => [`${r.athlete_id}|${r.date}`, r]));
          parsed.forEach((r) => map.set(`${r.athlete_id}|${r.date}`, r));
          return Array.from(map.values());
        });
        setNordbordSourceLabel(`Local Import · ${fileName} (${parsed.length} rows)`);
        setSelectedAthleteId(parsed[0].athlete_id);
        showToast(`Imported ${parsed.length} real NordBord records from ${fileName}.`, 'success');
        return true;
      } catch (err) {
        showToast(err.message || 'NordBord file validation failed.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const addNordbordRecord = useCallback(
    (record) => {
      const clean = {
        date: String(record.date).trim(),
        athlete_id: String(record.athlete_id).trim(),
        left_n: Number(record.left_n),
        right_n: Number(record.right_n),
        mass_kg: record.mass_kg !== '' && record.mass_kg !== null && record.mass_kg !== undefined && Number(record.mass_kg) > 0 ? Number(record.mass_kg) : null,
        notes: String(record.notes || '').trim()
      };
      if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.date) || !clean.athlete_id || !Number.isFinite(clean.left_n) || !Number.isFinite(clean.right_n) || clean.left_n <= 0 || clean.right_n <= 0) {
        showToast('Enter valid ISO date, athlete ID, and positive Left/Right Newton values.', 'error');
        return false;
      }
      setNordbordRecords((prev) => {
        const filtered = prev.filter((r) => !(r.athlete_id === clean.athlete_id && r.date === clean.date));
        return [...filtered, clean];
      });
      setNordbordSourceLabel('Local Client Log / Import');
      setSelectedAthleteId(clean.athlete_id);
      showToast(`Saved NordBord observation (${clean.left_n} / ${clean.right_n} N) for ${clean.athlete_id}.`, 'success');
      return true;
    },
    [showToast]
  );

  const deleteNordbordRecord = useCallback(
    (target) => {
      setNordbordRecords((prev) =>
        prev.filter((r) => !(r.athlete_id === target.athlete_id && r.date === target.date))
      );
      showToast(`Removed ${target.date} NordBord entry.`, 'info');
    },
    [showToast]
  );

  const clearNordbordRecords = useCallback(() => {
    setNordbordRecords([]);
    setNordbordSourceLabel('No local NordBord file imported yet');
    showToast('Cleared all local NordBord records.', 'info');
  }, [showToast]);

  const importCoachLabFile = useCallback(
    (rawText, fileName = 'coach_lab.csv', merge = true) => {
      try {
        const isJson =
          fileName.toLowerCase().endsWith('.json') ||
          rawText.trim().startsWith('[') ||
          rawText.trim().startsWith('{');
        const { nordbord, tests } = isJson
          ? parseCoachLabJSON(rawText)
          : parseCoachLabCSV(rawText);

        if (nordbord.length > 0) {
          setNordbordRecords((prev) => {
            if (!merge) return nordbord;
            const map = new Map(prev.map((r) => [`${r.athlete_id}|${r.date}`, r]));
            nordbord.forEach((r) => map.set(`${r.athlete_id}|${r.date}`, r));
            return Array.from(map.values());
          });
          setNordbordSourceLabel(`Local Import · ${fileName} (${nordbord.length} rows)`);
        }

        if (tests.length > 0) {
          setTestResults((prev) => {
            if (!merge) return tests;
            const map = new Map(prev.map((r) => [`${r.athlete_id}|${r.test}|${r.unit}|${r.date}`, r]));
            tests.forEach((r) => map.set(`${r.athlete_id}|${r.test}|${r.unit}|${r.date}`, r));
            return Array.from(map.values());
          });
          setTestSourceLabel(`Local Import · ${fileName} (${tests.length} rows)`);
          setSelectedTestKey(`${tests[0].test}|${tests[0].unit}`);
        }

        const firstAthlete = nordbord[0]?.athlete_id || tests[0]?.athlete_id;
        if (firstAthlete) setSelectedAthleteId(firstAthlete);

        const parts = [];
        if (nordbord.length) parts.push(`${nordbord.length} NordBord`);
        if (tests.length) parts.push(`${tests.length} testing`);
        showToast(`Imported ${parts.join(' + ')} real records from ${fileName} (100% local).`, 'success');
        return true;
      } catch (err) {
        showToast(err.message || 'Coach Lab file validation failed.', 'error');
        return false;
      }
    },
    [showToast]
  );

  const clearCoachLabData = useCallback(() => {
    setNordbordRecords([]);
    setTestResults([]);
    setNordbordSourceLabel('No local NordBord file imported yet');
    setTestSourceLabel('No local lab file imported yet');
    showToast('Cleared all local Coach Lab records.', 'info');
  }, [showToast]);

  const liveContext = useMemo(() => {
    const latestNord = playerNordbordRecords[playerNordbordRecords.length - 1] || null;
    const nordAsym = latestNord
      ? computeBilateralAsymmetry(latestNord.left_n, latestNord.right_n).pct
      : null;
    return {
      playerId: effectiveAthleteId,
      playerName: activePlayer?.name || effectiveAthleteId,
      position: activePlayer?.position || null,
      team: activePlayer?.team || null,
      matches: activePlayer?.matches ?? null,
      minutes: activePlayer?.minutes ?? null,
      xTPer90: activePlayer?.metrics?.xTPer90 ?? null,
      pressuresPer90: activePlayer?.metrics?.pressuresPer90 ?? null,
      pressResistPct: activePlayer?.metrics?.pressResistPct ?? null,
      labObservationsCount: athleteRows.length,
      testLabel: activeTestName || null,
      unit: activeTestUnit || null,
      latestValue: seriesStats?.latest?.value ?? null,
      nordbordLatest: latestNord,
      nordbordAsymPct: nordAsym
    };
  }, [effectiveAthleteId, activePlayer, athleteRows.length, activeTestName, activeTestUnit, seriesStats, playerNordbordRecords]);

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
    const normalized = section === 'testing' || section === 'load' ? 'coachlab' : section;
    setActiveSection(normalized);
    if (subTab) setLoadTab(subTab);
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
    toast,
    showToast,
    euroPlayers,
    goalkeepers,
    allRealPlayers,
    selectedAthleteId: effectiveAthleteId,
    setSelectedAthleteId,
    activePlayer,
    formationKey,
    setFormationKey,
    activeFormation,
    activeLineup,
    assignPlayerToSlot,
    resetFormationLineup,
    applyPresetLineup,
    swapFormationSlots,
    testResults,
    testSourceLabel,
    athleteRows,
    availableTests,
    selectedTestKey: effectiveTestKey,
    setSelectedTestKey,
    activeTestName,
    activeTestUnit,
    seriesStats,
    importTestingFile,
    addTestResult,
    deleteTestResult,
    clearTestResults,
    nordbordRecords,
    nordbordSourceLabel,
    playerNordbordRecords,
    importNordbordFile,
    importCoachLabFile,
    clearCoachLabData,
    addNordbordRecord,
    deleteNordbordRecord,
    clearNordbordRecords,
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
