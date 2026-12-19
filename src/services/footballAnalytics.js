import {
  FOOTBALL_TEST_CATALOG,
  POSITION_BENCHMARKS
} from '../data/footballData.js';

export const REQUIRED_CSV_HEADERS = ['date', 'athlete_id', 'test', 'value', 'unit'];

export function formatNum(val, decimals = 2) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  const n = Number(val);
  return Number.isInteger(n) ? String(n) : n.toFixed(decimals).replace(/\.?0+$/, '');
}

export function getTestMeta(test, unit) {
  const key = `${test}|${unit}`;
  if (FOOTBALL_TEST_CATALOG[key]) return FOOTBALL_TEST_CATALOG[key];
  const lower = `${test} ${unit}`.toLowerCase();
  const isLowerBetter =
    lower.includes('sprint') ||
    lower.includes('cod') ||
    lower.includes('505') ||
    lower.includes('time') ||
    unit.toLowerCase() === 's';
  return {
    test,
    unit,
    category: 'Custom Football Metric',
    polarity: isLowerBetter ? 'lower' : 'higher',
    typicalError: null,
    protocol: 'Uploaded custom metric — confirm standardized surface, warm-up, and timing device.',
    decisionLimit: 'Arithmetic change is not automatically good or bad; interpret using test direction & protocol.',
    citation: 'User-supplied local CSV'
  };
}

export function parseTestingCSV(rawText) {
  const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!cleanText) throw new Error('The CSV file is empty.');
  if (new Blob([cleanText]).size > 2_000_000) throw new Error('CSV exceeds the 2 MB local processing limit.');

  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) throw new Error('CSV must include headers plus at least one observation row.');

  const headers = lines[0].split(',').map((h) => h.trim());
  if (
    headers.length !== REQUIRED_CSV_HEADERS.length ||
    REQUIRED_CSV_HEADERS.some((req) => !headers.includes(req))
  ) {
    throw new Error(`Expected exact CSV headers: ${REQUIRED_CSV_HEADERS.join(', ')}`);
  }

  const idxMap = Object.fromEntries(headers.map((h, i) => [h, i]));
  const seen = new Set();
  const rows = [];

  for (let i = 1; i < lines.length; i += 1) {
    const parts = lines[i].split(',').map((p) => p.trim());
    if (parts.length !== REQUIRED_CSV_HEADERS.length) {
      throw new Error(`Malformed column count on CSV row ${i + 1}.`);
    }
    const dateStr = parts[idxMap.date];
    const athlete_id = parts[idxMap.athlete_id];
    const test = parts[idxMap.test];
    const unit = parts[idxMap.unit];
    const value = Number(parts[idxMap.value]);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      throw new Error(`Invalid ISO date "${dateStr}" on row ${i + 1}. Expected YYYY-MM-DD.`);
    }
    if (!athlete_id || !test || !unit || !Number.isFinite(value)) {
      throw new Error(`Missing or non-numeric field on row ${i + 1}.`);
    }

    const dedupKey = `${athlete_id}|${test}|${unit}|${dateStr}`;
    if (seen.has(dedupKey)) {
      throw new Error(`Duplicate observation on row ${i + 1} (${athlete_id}, ${test}, ${dateStr}).`);
    }
    seen.add(dedupKey);
    rows.push({ date: dateStr, athlete_id, test, value, unit });
  }

  return rows;
}

export function exportRowsToCSV(rows) {
  const header = REQUIRED_CSV_HEADERS.join(',');
  const body = rows.map((r) => `${r.date},${r.athlete_id},${r.test},${r.value},${r.unit}`);
  return [header, ...body].join('\n');
}

function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((acc, v) => acc + v, 0) / arr.length;
}

function sampleStdDev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((acc, v) => acc + (v - m) ** 2, 0) / (arr.length - 1));
}

/**
 * Evaluates a single latest value against an official position benchmark [low, high].
 */
export function evaluateAgainstPositionBenchmark(value, positionCode, test, unit, tier = 'pro') {
  const pos = POSITION_BENCHMARKS[positionCode];
  const key = `${test}|${unit}`;
  const meta = getTestMeta(test, unit);
  const range = pos?.tests?.[key]?.[tier];
  if (!range || value === null || value === undefined) {
    return { status: 'No Norm', tone: 'neutral', range: null, scorePct: 50 };
  }

  const [low, high] = range;
  const span = Math.max(0.0001, high - low);

  if (meta.polarity === 'lower') {
    // Lower is better: <= low exceeds norm, between low..high is inside corridor, > high is below norm
    if (value <= low) {
      return { status: 'Exceeds Benchmark', tone: 'elite', range, scorePct: 96 };
    }
    if (value <= high) {
      const pct = Math.round(62 + ((high - value) / span) * 30);
      return { status: 'Within Benchmark', tone: 'good', range, scorePct: pct };
    }
    const deficit = Math.min(1, (value - high) / span);
    return { status: 'Development Gap', tone: 'caution', range, scorePct: Math.max(20, Math.round(58 - deficit * 35)) };
  }

  // Higher is better
  if (value >= high) {
    return { status: 'Exceeds Benchmark', tone: 'elite', range, scorePct: 96 };
  }
  if (value >= low) {
    const pct = Math.round(62 + ((value - low) / span) * 30);
    return { status: 'Within Benchmark', tone: 'good', range, scorePct: pct };
  }
  const deficit = Math.min(1, (low - value) / span);
  return { status: 'Development Gap', tone: 'caution', range, scorePct: Math.max(20, Math.round(58 - deficit * 35)) };
}

export function classifyAcwr(acwr) {
  const val = Number(acwr);
  if (!Number.isFinite(val)) {
    return {
      band: 'unknown',
      label: 'Unavailable',
      shortLabel: 'N/A',
      tone: 'neutral',
      guidance: 'Insufficient daily workload logs to compute EWMA ACWR.'
    };
  }
  if (val < 0.8) {
    return {
      band: 'low',
      label: 'Taper / Low (<0.80)',
      shortLabel: 'Taper / Low',
      tone: 'caution',
      guidance: 'Post-rest dip or taper — check active matchday load before adding extra volume.'
    };
  }
  if (val <= 1.3) {
    return {
      band: 'optimal',
      label: 'Optimal Corridor (0.80–1.30)',
      shortLabel: 'Optimal',
      tone: 'good',
      guidance: 'Progressive load within target 0.80–1.30 monitoring corridor.'
    };
  }
  if (val <= 1.5) {
    return {
      band: 'elevated',
      label: 'Elevated Caution (1.31–1.50)',
      shortLabel: 'Elevated',
      tone: 'caution',
      guidance: 'Approaching spike threshold — cap MD-3 HSR volume and monitor MD+2 CMJ.'
    };
  }
  return {
    band: 'spike',
    label: 'Spike Risk (>1.50)',
    shortLabel: 'Spike Risk',
    tone: 'risk',
    guidance: 'Acute load spike (>1.50) — review MD-3 HSR cap and recovery spacing.'
  };
}

export function computeSeriesStats(athleteRows, allCohortRows, test, unit, positionCode = 'FB', tier = 'pro') {
  const sorted = [...athleteRows]
    .filter((r) => r.test === test && r.unit === unit)
    .sort((a, b) => a.date.localeCompare(b.date));

  const meta = getTestMeta(test, unit);
  // Deduplicate cohort to one latest observation per unique athlete so repeated longitudinal logs
  // do not inflate cohort n or bias cohortMean, cohortSD, SWC, and cohortZ.
  const latestByAthlete = new Map();
  allCohortRows
    .filter((r) => r.test === test && r.unit === unit)
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach((r) => latestByAthlete.set(r.athlete_id, r.value));

  const cohortValues = Array.from(latestByAthlete.values());
  const cohortN = cohortValues.length;
  const cohortMean = mean(cohortValues);
  const cohortSD = sampleStdDev(cohortValues);
  const swc = cohortSD > 0 ? 0.2 * cohortSD : 0;
  const mdc95 = meta.typicalError ? Number((1.96 * Math.SQRT2 * meta.typicalError).toFixed(3)) : null;
  const benchmarkEval = evaluateAgainstPositionBenchmark(
    sorted.length ? sorted[sorted.length - 1].value : null,
    positionCode,
    test,
    unit,
    tier
  );

  if (!sorted.length) {
    return {
      meta,
      count: 0,
      sorted: [],
      first: null,
      latest: null,
      delta: null,
      pctChange: null,
      cvPct: null,
      cohortN,
      cohortMean,
      cohortZ: 0,
      swc,
      te: meta.typicalError,
      mdc95,
      exceedsMdc95: false,
      maxGapDays: 0,
      signalLabel: 'No Data',
      signalTone: 'neutral',
      benchmarkEval
    };
  }

  const values = sorted.map((r) => r.value);
  const first = sorted[0];
  const latest = sorted[sorted.length - 1];
  const delta = sorted.length > 1 ? latest.value - first.value : null;
  const pctChange = sorted.length > 1 && first.value !== 0 ? ((latest.value - first.value) / Math.abs(first.value)) * 100 : null;
  const withinMean = mean(values);
  const withinSD = sampleStdDev(values);
  const cvPct = withinMean !== 0 && sorted.length > 1 ? (withinSD / Math.abs(withinMean)) * 100 : null;
  const cohortZ = cohortSD > 0 ? (latest.value - cohortMean) / cohortSD : 0;

  const threshold = Math.max(swc || 0, meta.typicalError || 0);
  const exceedsMdc95 = mdc95 !== null && delta !== null ? Math.abs(delta) >= mdc95 : false;
  let signalLabel = 'Single Observation';
  let signalTone = 'neutral';

  if (delta !== null) {
    const directionalDelta = meta.polarity === 'lower' ? -delta : delta;
    if (threshold > 0 && Math.abs(delta) < threshold) {
      signalLabel = 'Within Noise (≤ SWC/TE)';
      signalTone = 'neutral';
    } else if (directionalDelta > 0) {
      signalLabel = exceedsMdc95 ? 'True Improvement (≥ MDC95)' : 'Meaningful Improvement (> TE/SWC)';
      signalTone = 'positive';
    } else if (directionalDelta < 0) {
      signalLabel = exceedsMdc95 ? 'True Regression (≥ MDC95) · Review' : 'Negative Shift · Review Load';
      signalTone = 'caution';
    } else {
      signalLabel = 'Unchanged';
      signalTone = 'neutral';
    }
  }

  let maxGapDays = 0;
  for (let i = 1; i < sorted.length; i += 1) {
    const diff = Math.round((new Date(sorted[i].date) - new Date(sorted[i - 1].date)) / 86400000);
    if (diff > maxGapDays) maxGapDays = diff;
  }

  const bandHalf = meta.typicalError ?? swc ?? 0;
  const enriched = sorted.map((pt) => ({
    ...pt,
    shortDate: pt.date.slice(5),
    bandUpper: Number((pt.value + bandHalf).toFixed(3)),
    bandLower: Number((pt.value - bandHalf).toFixed(3))
  }));

  return {
    meta,
    count: sorted.length,
    sorted: enriched,
    first,
    latest,
    delta,
    pctChange,
    cvPct,
    cohortN,
    cohortMean,
    cohortZ,
    swc,
    te: meta.typicalError,
    mdc95,
    exceedsMdc95,
    maxGapDays,
    signalLabel,
    signalTone,
    benchmarkEval
  };
}

/**
 * Computes full positional physical benchmark scorecard for a player (all tests + COD Deficit).
 */
export function computePlayerBenchmarkCard(player, allResults, tier = 'pro') {
  const playerRows = allResults.filter((r) => r.athlete_id === player.id);
  const posSpec = POSITION_BENCHMARKS[player.position] || POSITION_BENCHMARKS.FB;
  const testKeys = Object.keys(posSpec.tests);

  const items = testKeys
    .map((key) => {
      const [test, unit] = key.split('|');
      const matches = playerRows
        .filter((r) => r.test === test && r.unit === unit)
        .sort((a, b) => a.date.localeCompare(b.date));
      const latest = matches.length ? matches[matches.length - 1] : null;
      const first = matches.length ? matches[0] : null;
      const evalRes = evaluateAgainstPositionBenchmark(latest?.value ?? null, player.position, test, unit, tier);
      const prioritySpec = posSpec.testPriorities?.[key] || {
        priority: 'Supporting',
        rationale: 'General physical robustness indicator.'
      };
      return {
        key,
        test,
        unit,
        latestValue: latest?.value ?? null,
        delta: latest && first && matches.length > 1 ? latest.value - first.value : null,
        priority: prioritySpec.priority,
        rationale: prioritySpec.rationale,
        ...evalRes,
        meta: getTestMeta(test, unit)
      };
    })
    .sort((a, b) => (a.priority === 'Core' ? 0 : 1) - (b.priority === 'Core' ? 0 : 1));

  // Compute COD Deficit (505 - 10m Sprint) per Nimphius et al.
  const sprint10 = items.find((i) => i.key === '10 m Sprint|s')?.latestValue;
  const cod505 = items.find((i) => i.key === '505 COD|s')?.latestValue;
  const codDeficit = sprint10 && cod505 ? Number((cod505 - sprint10).toFixed(2)) : null;

  // Position-Weighted Physical Score (Core tests weighted 2x, Supporting tests 1x)
  const weightedSum = items.reduce((acc, i) => acc + i.scorePct * (i.priority === 'Core' ? 2 : 1), 0);
  const weightDenom = items.reduce((acc, i) => acc + (i.priority === 'Core' ? 2 : 1), 0);
  const physicalAvg = weightDenom > 0 ? weightedSum / weightDenom : 50;
  const tacticalAvg = mean((player.tacticalRadar || []).map((t) => t.value));
  const asym = computeBilateralAsymmetry(player.nordbord?.leftN ?? 380, player.nordbord?.rightN ?? 380);
  const bilateralForce = ((player.nordbord?.leftN ?? 380) + (player.nordbord?.rightN ?? 380)) / 2;
  const robustnessScore = Math.max(
    45,
    Math.min(98, Math.round((bilateralForce >= 360 ? 90 : 74) - (asym.pct > 10 ? (asym.pct - 10) * 3 : 0)))
  );
  const roleFitScore = Math.round(physicalAvg * 0.35 + tacticalAvg * 0.40 + robustnessScore * 0.25);

  return {
    items,
    codDeficit,
    physicalScore: Math.round(physicalAvg),
    tacticalScore: Math.round(tacticalAvg),
    robustnessScore,
    roleFitScore,
    nordbordAsym: asym
  };
}

export function computeWorkloadMetrics(dailyLogs) {
  if (!dailyLogs || !dailyLogs.length) {
    return { series: [], latest: null, latestActive: null, last7Peak: null };
  }
  const lambdaAcute = 2 / (7 + 1);
  const lambdaChronic = 2 / (28 + 1);
  let acute = dailyLogs[0].duration * dailyLogs[0].rpe;
  let chronic = acute;

  const series = dailyLogs.map((entry, idx) => {
    const load = Number((entry.duration * entry.rpe).toFixed(1));
    if (idx > 0) {
      acute = load * lambdaAcute + acute * (1 - lambdaAcute);
      chronic = load * lambdaChronic + chronic * (1 - lambdaChronic);
    }
    const acwr = chronic > 0 ? Number((acute / chronic).toFixed(2)) : 1.0;
    const window7 = dailyLogs.slice(Math.max(0, idx - 6), idx + 1).map((d) => d.duration * d.rpe);
    const weeklyTotal = window7.reduce((a, b) => a + b, 0);
    const m7 = mean(window7);
    const sd7 = sampleStdDev(window7);
    const monotony = sd7 > 1 ? Number((m7 / sd7).toFixed(2)) : 0;
    const strain = Math.round(weeklyTotal * monotony);
    return {
      ...entry,
      load,
      acute: Number(acute.toFixed(1)),
      chronic: Number(chronic.toFixed(1)),
      acwr,
      weeklyTotal: Math.round(weeklyTotal),
      monotony,
      strain
    };
  });

  const latest = series[series.length - 1];
  const wellnessVals = series.map((s) => s.wellness);
  const wMean = mean(wellnessVals);
  const wSD = sampleStdDev(wellnessVals);
  const wellnessZ = wSD > 0 ? Number(((latest.wellness - wMean) / wSD).toFixed(2)) : 0;

  const latestActive = [...series].reverse().find((s) => s.load > 0) || latest;
  const last7 = series.slice(-7);
  const last7PeakRaw = last7.reduce((best, pt) => (pt.acwr > best.acwr ? pt : best), last7[0]);

  return {
    series,
    latest: { ...latest, wellnessZ, status: classifyAcwr(latest.acwr) },
    latestActive: { ...latestActive, status: classifyAcwr(latestActive.acwr) },
    last7Peak: { ...last7PeakRaw, status: classifyAcwr(last7PeakRaw.acwr) }
  };
}

export function simulateNextMicrocycle(dailyLogs, plannedLoads) {
  const tags = ['MD-4', 'MD-3', 'MD-2', 'MD-1', 'MD', 'MD+1', 'MD+2'];
  const sim = [
    ...dailyLogs,
    ...plannedLoads.map((load, i) => ({
      day: `Sim ${tags[i]}`,
      mdTag: tags[i],
      type: 'Simulated Microcycle',
      duration: load > 0 ? 60 : 0,
      rpe: load > 0 ? load / 60 : 0,
      wellness: 4.1,
      hsrM: Math.round(load * 0.9)
    }))
  ];
  const full = computeWorkloadMetrics(sim);
  const simSeries = full.series.slice(dailyLogs.length);
  const peakPoint = simSeries.reduce((best, pt) => (pt.acwr > best.acwr ? pt : best), simSeries[0] || full.latest);

  return {
    ...full.latest,
    endStatus: classifyAcwr(full.latest.acwr),
    peakAcwr: peakPoint.acwr,
    peakDay: peakPoint.day,
    peakMdTag: peakPoint.mdTag,
    peakLoad: peakPoint.load,
    peakStatus: classifyAcwr(peakPoint.acwr),
    simSeries
  };
}

export function computeBilateralAsymmetry(leftVal, rightVal) {
  const l = Number(leftVal);
  const r = Number(rightVal);
  const maxAbs = Math.max(Math.abs(l), Math.abs(r));
  if (maxAbs === 0) return { pct: 0, dominant: 'Balanced', flag: 'Normal' };
  const pct = Number(((Math.abs(l - r) / maxAbs) * 100).toFixed(1));
  const dominant = Math.abs(l - r) < 0.05 ? 'Balanced' : l > r ? 'Left > Right' : 'Right > Left';
  const flag = pct >= 15 ? 'High Risk Flag (≥15%)' : pct >= 10 ? 'Monitor (10–15%)' : 'Balanced (<10%)';
  return { pct, dominant, flag };
}

export async function askFootballAnalyst(question, liveContext, apiKey = '') {
  const q = String(question || '').trim();
  const qLower = q.toLowerCase();

  if (apiKey && apiKey.trim().length > 10) {
    try {
      const systemPrompt = [
        'You are an Applied Football Performance Analyst & Recruitment Scientist inside Fadhil Afif’s Football Performance Studio.',
        'Always separate measured testing/tracking evidence from scouting/coaching judgment. Never infer causality from correlation or diagnose medical injuries.',
        'Reference exact football positional benchmarks (FIFA Training Centre, Buchheit 30-15 IFT, Opar & Timmins NordBord, Nimphius COD Deficit) when relevant. Keep under 190 words.',
        `LIVE FOOTBALL CONTEXT: ${JSON.stringify(liveContext)}`
      ].join('\n');

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nQuestion: ${q}` }] }]
          })
        }
      );
      if (resp.ok) {
        const json = await resp.json();
        const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (txt) return { text: txt.trim(), engine: 'Gemini Live Football Analyst' };
      }
    } catch {
      // Fallback to local engine
    }
  }

  const {
    playerId,
    playerRole,
    position,
    testLabel,
    unit,
    latestValue,
    delta,
    benchmarkStatus,
    benchmarkRange,
    roleFitScore,
    codDeficit,
    acwr,
    nordbordAsymPct
  } = liveContext;

  if (qLower.includes('scout') || qLower.includes('recruit') || qLower.includes('compare') || qLower.includes('fit')) {
    return {
      engine: 'Local Football Intelligence Engine',
      text: [
        `Scouting Evaluation — ${playerId} (${playerRole}, ${position}):`,
        `• Transparent Role-Fit Index: ${roleFitScore}/100 (weighted 35% Positional Physical Benchmarks · 40% Tactical KPIs · 25% Hamstring/Load Robustness).`,
        `• COD Deficit (505 − 10 m): ${codDeficit !== null ? `${codDeficit} s` : 'N/A'} — isolates true deceleration & 180° turning ability independent of linear speed (Nimphius et al.).`,
        `• NordBord Hamstring Asymmetry: ${nordbordAsymPct}% (Opar & Timmins emphasize bilateral eccentric peak force alongside longitudinal asymmetry tracking).`,
        '• Decision Limit: Treat synthetic demo metrics as a portfolio showcase of methodology; real club recruitment requires multi-match sample size (≥ 900 min) and live video verification.'
      ].join('\n')
    };
  }

  if (qLower.includes('benchmark') || qLower.includes('position') || qLower.includes('norm') || qLower.includes('sprint') || qLower.includes('yo-yo')) {
    return {
      engine: 'Local Football Intelligence Engine',
      text: [
        `Positional Benchmark Audit — ${playerId} (${position}):`,
        `• Active Test: ${testLabel} (${unit}) | Latest: ${formatNum(latestValue)} ${unit} | Δ vs Baseline: ${delta !== null && delta !== undefined ? (delta >= 0 ? '+' : '') + formatNum(delta) : 'N/A'} ${unit}.`,
        `• Official Position Target Corridor: ${benchmarkRange ? `${benchmarkRange[0]} – ${benchmarkRange[1]} ${unit}` : 'Custom metric'} → ${benchmarkStatus}.`,
        '• Evidence Context: Positional norms differ meaningfully (e.g., Wingers/Full-Backs demand sub-4.00 s 30 m & 800–1,180 m HSR per FIFA Training Centre, while CMs prioritize Yo-Yo IR1 ≥ 2,200 m & 30-15 IFT ≥ 20 km/h).'
      ].join('\n')
    };
  }

  if (qLower.includes('load') || qLower.includes('acwr') || qLower.includes('matchday') || qLower.includes('nordbord')) {
    const peakStr = liveContext.peakAcwr != null ? `${liveContext.peakAcwr} on ${liveContext.peakDay || 'MD'}` : '—';
    return {
      engine: 'Local Football Intelligence Engine',
      text: [
        `Matchday Microcycle & Robustness Brief (${playerId}):`,
        `• Peak 7d EWMA ACWR: ${peakStr} (latest day-end ${acwr ?? '—'}; monitoring corridor 0.80–1.30, spike review >1.50). Schedule extensive HSR on MD-3 and NordBord eccentric checks on MD-4.`,
        `• NordBord Asymmetry: ${nordbordAsymPct}%. Per Opar & Timmins, prioritize building bilateral eccentric force (> 350 N) rather than reacting to single-day asymmetry noise.`,
        '• Guardrail: ACWR and NordBord are load-management flags, not standalone diagnostic injury predictors.'
      ].join('\n')
    };
  }

  return {
    engine: 'Local Football Intelligence Engine',
    text: [
      `Executive Football Brief — ${playerId} (${playerRole}):`,
      `• Role-Fit Score: ${roleFitScore}/100 | Active Metric: ${testLabel} = ${formatNum(latestValue)} ${unit} (${benchmarkStatus}).`,
      `• Matchday Load: EWMA ACWR ${acwr ?? '—'} | NordBord Asymmetry ${nordbordAsymPct}%.`,
      '• Ask me about positional benchmarks (FIFA / Buchheit / Comfort), COD Deficit, head-to-head scouting fit, or Matchday microcycle planning.'
    ].join('\n')
  };
}
