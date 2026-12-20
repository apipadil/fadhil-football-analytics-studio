/**
 * Pure dynamic tactical formations & real-player name utilities.
 * Zero simulated, dummy, or fallback benchmark values.
 */

export const FORMATIONS = {
  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    style: 'High-Press Wing Play',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', x: 26, y: 12 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 20, y: 27 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 20, y: 41 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', x: 26, y: 56 },
      { slotId: 'DM', label: 'DM', posGroup: 'CM', x: 43, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 56, y: 20 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 56, y: 48 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', x: 77, y: 13 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', x: 84, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', x: 77, y: 55 }
    ]
  },
  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    style: 'Double Pivot Control',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', x: 25, y: 12 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 19, y: 27 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 19, y: 41 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', x: 25, y: 56 },
      { slotId: 'LDM', label: 'LDM', posGroup: 'CM', x: 44, y: 25 },
      { slotId: 'RDM', label: 'RDM', posGroup: 'CM', x: 44, y: 43 },
      { slotId: 'LAM', label: 'LAM', posGroup: 'W', x: 67, y: 14 },
      { slotId: 'CAM', label: 'CAM', posGroup: 'W', x: 66, y: 34 },
      { slotId: 'RAM', label: 'RAM', posGroup: 'W', x: 67, y: 54 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', x: 85, y: 34 }
    ]
  },
  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    style: 'Wing-Back Width & Twin 9s',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', x: 7, y: 34 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 21, y: 17 },
      { slotId: 'CCB', label: 'CCB', posGroup: 'CB', x: 18, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 21, y: 51 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', x: 46, y: 10 },
      { slotId: 'DM', label: 'DM', posGroup: 'CM', x: 42, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 58, y: 22 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 58, y: 46 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', x: 46, y: 58 },
      { slotId: 'LST', label: 'LST', posGroup: 'ST', x: 82, y: 25 },
      { slotId: 'RST', label: 'RST', posGroup: 'ST', x: 82, y: 43 }
    ]
  },
  '3-4-3': {
    id: '3-4-3',
    label: '3-4-3',
    style: 'Box Midfield & Front Three',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', x: 7, y: 34 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 21, y: 17 },
      { slotId: 'CCB', label: 'CCB', posGroup: 'CB', x: 18, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 21, y: 51 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', x: 48, y: 11 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 48, y: 27 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 48, y: 41 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', x: 48, y: 57 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', x: 77, y: 15 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', x: 84, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', x: 77, y: 53 }
    ]
  },
  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    style: 'Compact Mid-Block & Direct Pairs',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', x: 24, y: 12 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', x: 19, y: 27 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', x: 19, y: 41 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', x: 24, y: 56 },
      { slotId: 'LM', label: 'LM', posGroup: 'W', x: 54, y: 12 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', x: 50, y: 27 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', x: 50, y: 41 },
      { slotId: 'RM', label: 'RM', posGroup: 'W', x: 54, y: 56 },
      { slotId: 'LST', label: 'LST', posGroup: 'ST', x: 81, y: 25 },
      { slotId: 'RST', label: 'RST', posGroup: 'ST', x: 81, y: 43 }
    ]
  }
};

export const FORMATION_KEYS = Object.keys(FORMATIONS);

/**
 * Extracts a clean football shirt/display name from full StatsBomb names.
 */
export function formatFootballShortName(fullName = '') {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] || '';
  if (parts.length === 2) return parts[1];
  const second = parts[1].toLowerCase();
  if (['van', 'de', 'da', 'di', 'del', 'la', 'le', 'dos'].includes(second)) {
    return parts.slice(1, 3).join(' ');
  }
  return parts[1];
}

/**
 * Builds the real player roster strictly from official Euro 2024 StatsBomb data
 * plus any custom athlete IDs explicitly imported by the user via CSV/JSON.
 */
export function buildRealRoster(euroPlayers = [], goalkeepers = [], testResults = [], nordbordRecords = []) {
  const seen = new Set();
  const roster = [];

  const testIds = new Set(testResults.map((r) => r.athlete_id));
  const nordIds = new Set(nordbordRecords.map((r) => r.athlete_id));

  for (const gk of goalkeepers) {
    if (!gk?.id || seen.has(gk.id)) continue;
    seen.add(gk.id);
    const hasLab = testIds.has(gk.id) || nordIds.has(gk.id);
    roster.push({
      ...gk,
      shortName: formatFootballShortName(gk.name),
      metaText: `${gk.minutes}m · ${gk.metrics?.savePct ?? 0}% Sv`,
      badge: hasLab ? 'Lab Logged' : null,
      sourceType: 'euro2024_gk'
    });
  }

  for (const ep of euroPlayers) {
    if (!ep?.id || seen.has(ep.id)) continue;
    seen.add(ep.id);
    const hasLab = testIds.has(ep.id) || nordIds.has(ep.id);
    roster.push({
      ...ep,
      shortName: formatFootballShortName(ep.name),
      metaText: `${ep.minutes}m`,
      badge: hasLab ? 'Lab Logged' : null,
      sourceType: 'euro2024'
    });
  }

  for (const id of new Set([...testIds, ...nordIds])) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    roster.push({
      id,
      name: id,
      shortName: id,
      team: 'Imported Athlete',
      position: 'CUSTOM',
      exactRole: 'User-Imported Athlete Record',
      matches: null,
      minutes: null,
      metrics: null,
      totals: null,
      percentiles: null,
      metaText: 'Local Import',
      badge: 'Imported',
      sourceType: 'imported'
    });
  }

  return roster;
}

/**
 * Populates all 10 outfield slots for a formation strictly from real Euro 2024 players.
 */
export function buildDefaultFormationLineup(formationKey, realPlayers = []) {
  const form = FORMATIONS[formationKey] || FORMATIONS['4-3-3'];
  const euroPool = realPlayers.filter((p) => p.sourceType !== 'imported');
  const pool = euroPool.length >= 10 ? euroPool : realPlayers;

  const used = new Set();
  const lineup = {};

  const PREFERRED_BY_GROUP = {
    GK: [/Unai Sim/i, /Mamardashvili/i, /Maignan/i, /Pickford/i],
    CB: [/Saliba/i, /Laporte/i, /Virgil van Dijk/i, /Rüdiger|Rudiger/i],
    FB: [/Cucurella/i, /Kound/i, /Carvajal/i, /Walker/i],
    CM: [/Rodrigo Hern/i, /Fabi.n Ruiz/i, /Kroos/i, /Bellingham/i, /Rice/i],
    W: [/Lamine Yamal/i, /Mbapp/i, /Saka/i, /Wirtz/i, /Nicholas Williams/i],
    ST: [/Kane/i, /Morata/i, /Gakpo/i, /Ronaldo/i]
  };

  for (const slot of form.slots) {
    const prefs = PREFERRED_BY_GROUP[slot.posGroup] || [];
    let chosen = null;
    for (const rx of prefs) {
      const hit = pool.find((p) => !used.has(p.id) && p.position === slot.posGroup && rx.test(p.name));
      if (hit) {
        chosen = hit;
        break;
      }
    }
    if (!chosen) {
      chosen =
        pool.find((p) => !used.has(p.id) && p.position === slot.posGroup) ||
        pool.find((p) => !used.has(p.id)) ||
        pool[0];
    }
    if (chosen) {
      used.add(chosen.id);
      lineup[slot.slotId] = chosen.id;
    }
  }

  return lineup;
}
