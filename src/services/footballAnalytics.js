import { FOOTBALL_TEST_CATALOG } from '../data/footballData.js';

export const REQUIRED_CSV_HEADERS = ['date', 'athlete_id', 'test', 'value', 'unit'];
export const REQUIRED_NORDBORD_HEADERS = ['date', 'athlete_id', 'left_n', 'right_n'];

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
    String(unit || '').toLowerCase() === 's';
  return {
    test,
    unit,
    category: 'User-Imported Metric',
    polarity: isLowerBetter ? 'lower' : 'higher',
    typicalError: null,
    protocol: 'User-supplied local observation — confirm standardized surface, warm-up, and timing device.',
    decisionLimit: 'Interpret longitudinal deltas using test direction and standardized measurement protocol.',
    citation: 'User-supplied local import'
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

export function parseTestingJSON(rawText) {
  const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!cleanText) throw new Error('The JSON file is empty.');
  const parsed = JSON.parse(cleanText);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.observations) ? parsed.observations : null;
  if (!arr || arr.length === 0) {
    throw new Error('JSON must be a non-empty array of { date, athlete_id, test, value, unit } objects.');
  }

  const seen = new Set();
  const rows = [];
  arr.forEach((item, idx) => {
    const dateStr = String(item?.date || '').trim();
    const athlete_id = String(item?.athlete_id || '').trim();
    const test = String(item?.test || '').trim();
    const unit = String(item?.unit || '').trim();
    const value = Number(item?.value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      throw new Error(`Invalid ISO date "${dateStr}" at JSON index ${idx}.`);
    }
    if (!athlete_id || !test || !unit || !Number.isFinite(value)) {
      throw new Error(`Missing or invalid field at JSON index ${idx}.`);
    }
    const dedupKey = `${athlete_id}|${test}|${unit}|${dateStr}`;
    if (seen.has(dedupKey)) {
      throw new Error(`Duplicate observation at JSON index ${idx} (${athlete_id}, ${test}, ${dateStr}).`);
    }
    seen.add(dedupKey);
    rows.push({ date: dateStr, athlete_id, test, value, unit });
  });
  return rows;
}

export function exportRowsToCSV(rows) {
  const header = REQUIRED_CSV_HEADERS.join(',');
  const body = rows.map((r) => `${r.date},${r.athlete_id},${r.test},${r.value},${r.unit}`);
  return [header, ...body].join('\n');
}

export function parseNordbordCSV(rawText) {
  const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!cleanText) throw new Error('The NordBord CSV file is empty.');
  const lines = cleanText.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) throw new Error('CSV must include headers plus at least one NordBord observation.');

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  if (REQUIRED_NORDBORD_HEADERS.some((req) => !headers.includes(req))) {
    throw new Error(`Required NordBord CSV headers: ${REQUIRED_NORDBORD_HEADERS.join(', ')} (optional: mass_kg, notes)`);
  }

  const idx = Object.fromEntries(headers.map((h, i) => [h, i]));
  const seen = new Set();
  const records = [];

  for (let i = 1; i < lines.length; i += 1) {
    const parts = lines[i].split(',').map((p) => p.trim());
    const date = parts[idx.date] || '';
    const athlete_id = parts[idx.athlete_id] || '';
    const left_n = Number(parts[idx.left_n]);
    const right_n = Number(parts[idx.right_n]);
    const massRaw = idx.mass_kg !== undefined ? parts[idx.mass_kg] : '';
    const mass_kg = massRaw !== '' && Number.isFinite(Number(massRaw)) && Number(massRaw) > 0 ? Number(massRaw) : null;
    const notes = idx.notes !== undefined ? parts[idx.notes] || '' : '';

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error(`Invalid ISO date "${date}" on row ${i + 1}. Expected YYYY-MM-DD.`);
    }
    if (!athlete_id || !Number.isFinite(left_n) || !Number.isFinite(right_n) || left_n <= 0 || right_n <= 0) {
      throw new Error(`Invalid athlete_id or Newton values on row ${i + 1}.`);
    }
    const dedupKey = `${athlete_id}|${date}`;
    if (seen.has(dedupKey)) {
      throw new Error(`Duplicate NordBord observation on row ${i + 1} (${athlete_id}, ${date}).`);
    }
    seen.add(dedupKey);
    records.push({ date, athlete_id, left_n, right_n, mass_kg, notes });
  }
  return records;
}

export function parseNordbordJSON(rawText) {
  const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!cleanText) throw new Error('The NordBord JSON file is empty.');
  const parsed = JSON.parse(cleanText);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.records) ? parsed.records : null;
  if (!arr || arr.length === 0) {
    throw new Error('JSON must be a non-empty array of { date, athlete_id, left_n, right_n, mass_kg?, notes? } objects.');
  }

  const seen = new Set();
  const records = [];
  arr.forEach((item, idx) => {
    const date = String(item?.date || '').trim();
    const athlete_id = String(item?.athlete_id || '').trim();
    const left_n = Number(item?.left_n);
    const right_n = Number(item?.right_n);
    const mass_kg =
      item?.mass_kg !== undefined && item?.mass_kg !== null && Number.isFinite(Number(item.mass_kg)) && Number(item.mass_kg) > 0
        ? Number(item.mass_kg)
        : null;
    const notes = String(item?.notes || '').trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error(`Invalid ISO date "${date}" at JSON index ${idx}.`);
    }
    if (!athlete_id || !Number.isFinite(left_n) || !Number.isFinite(right_n) || left_n <= 0 || right_n <= 0) {
      throw new Error(`Invalid athlete_id or Newton values at JSON index ${idx}.`);
    }
    const dedupKey = `${athlete_id}|${date}`;
    if (seen.has(dedupKey)) {
      throw new Error(`Duplicate NordBord observation at JSON index ${idx} (${athlete_id}, ${date}).`);
    }
    seen.add(dedupKey);
    records.push({ date, athlete_id, left_n, right_n, mass_kg, notes });
  });
  return records;
}

export function exportNordbordToCSV(records) {
  const header = 'date,athlete_id,left_n,right_n,mass_kg,notes';
  const body = records.map(
    (r) => `${r.date},${r.athlete_id},${r.left_n},${r.right_n},${r.mass_kg ?? ''},${String(r.notes || '').replace(/,/g, ';')}`
  );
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

export function computeSeriesStats(athleteRows, allCohortRows, test, unit) {
  const sorted = [...athleteRows]
    .filter((r) => r.test === test && r.unit === unit)
    .sort((a, b) => a.date.localeCompare(b.date));

  const meta = getTestMeta(test, unit);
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
      signalTone: 'neutral'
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
    signalTone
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

  if (apiKey && apiKey.trim().length > 10) {
    try {
      const systemPrompt = [
        'You are an Applied Football Performance Analyst inside Fadhil Afif’s Football Analytics Studio.',
        'STRICT POLICY: Report ONLY real measured figures present in LIVE FOOTBALL CONTEXT (StatsBomb Open Data, SkillCorner Open Data, or user-imported lab records). Never invent or assume missing lab/medical numbers.',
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
      // Fallback to local rule engine
    }
  }

  const lines = [
    `Real-Data Brief — ${liveContext.playerName || liveContext.playerId} (${liveContext.position || 'N/A'})`
  ];
  if (liveContext.xTPer90 !== null && liveContext.xTPer90 !== undefined) {
    lines.push(
      `• UEFA Euro 2024 (Hudl StatsBomb): ${liveContext.minutes} min (${liveContext.matches} matches) · xT/90 ${liveContext.xTPer90} · Pressures/90 ${liveContext.pressuresPer90} · Press Retention ${liveContext.pressResistPct}%.`
    );
  }
  if (liveContext.labObservationsCount > 0) {
    lines.push(
      `• User-Imported Lab Data: ${liveContext.labObservationsCount} test observations logged (latest ${liveContext.testLabel}: ${formatNum(liveContext.latestValue)} ${liveContext.unit}).`
    );
  } else {
    lines.push('• Physical Testing Lab: No recorded local lab observations for this player yet (import CSV/JSON or log real test data).');
  }
  if (liveContext.nordbordLatest) {
    lines.push(
      `• User-Imported NordBord (${liveContext.nordbordLatest.date}): L ${liveContext.nordbordLatest.left_n} N · R ${liveContext.nordbordLatest.right_n} N · Asymmetry ${liveContext.nordbordAsymPct}%.`
    );
  } else {
    lines.push('• NordBord Screening: No recorded NordBord data for this player yet.');
  }

  return {
    engine: 'Local Real-Data Engine',
    text: lines.join('\n')
  };
}
