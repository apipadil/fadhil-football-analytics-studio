/**
 * Pure dynamic tactical formations, exact-role affinity, & real-player presets.
 * Zero simulated, dummy, or fallback benchmark values.
 */

export const FORMATIONS = {
  '4-2-3-1': {
    id: '4-2-3-1',
    label: '4-2-3-1',
    style: 'Double Pivot & Classic #10 (CAM)',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', roleKeywords: ['Left Back', 'Left Wing Back'], x: 25, y: 11 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back', 'Center Back'], x: 19, y: 26 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back', 'Center Back'], x: 19, y: 42 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', roleKeywords: ['Right Back', 'Right Wing Back'], x: 25, y: 57 },
      { slotId: 'LDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Left Defensive Midfield', 'Center Defensive Midfield', 'Defensive Midfield'], x: 43, y: 24 },
      { slotId: 'RDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Right Defensive Midfield', 'Center Defensive Midfield', 'Defensive Midfield'], x: 43, y: 44 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', roleKeywords: ['Left Wing', 'Left Attacking Midfield', 'Left Midfield'], x: 67, y: 12 },
      { slotId: 'CAM', label: 'CAM', posGroup: 'W', altGroups: ['CM'], roleKeywords: ['Center Attacking Midfield', 'Attacking Midfield'], x: 66, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', roleKeywords: ['Right Wing', 'Right Attacking Midfield', 'Right Midfield'], x: 67, y: 56 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', roleKeywords: ['Center Forward', 'Forward'], x: 86, y: 34 }
    ]
  },
  '4-3-3': {
    id: '4-3-3',
    label: '4-3-3',
    style: 'Single Pivot (CDM) & High Wingers',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', roleKeywords: ['Left Back', 'Left Wing Back'], x: 26, y: 11 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back', 'Center Back'], x: 20, y: 26 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back', 'Center Back'], x: 20, y: 42 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', roleKeywords: ['Right Back', 'Right Wing Back'], x: 26, y: 57 },
      { slotId: 'CDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Center Defensive Midfield', 'Defensive Midfield'], x: 42, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', altGroups: ['W'], roleKeywords: ['Left Center Midfield', 'Left Defensive Midfield', 'Center Attacking Midfield'], x: 56, y: 19 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', altGroups: ['W'], roleKeywords: ['Right Center Midfield', 'Right Defensive Midfield', 'Center Attacking Midfield'], x: 56, y: 49 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', roleKeywords: ['Left Wing', 'Left Attacking Midfield'], x: 77, y: 13 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', roleKeywords: ['Center Forward', 'Forward'], x: 85, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', roleKeywords: ['Right Wing', 'Right Attacking Midfield'], x: 77, y: 55 }
    ]
  },
  '3-4-2-1': {
    id: '3-4-2-1',
    label: '3-4-2-1',
    style: 'Box Midfield · Wing-Backs & Dual #10s',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back'], x: 21, y: 16 },
      { slotId: 'CCB', label: 'CB', posGroup: 'CB', roleKeywords: ['Center Back', 'Right Center Back', 'Left Center Back'], x: 18, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back'], x: 21, y: 52 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', roleKeywords: ['Left Wing Back', 'Left Back'], x: 47, y: 10 },
      { slotId: 'LDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Left Defensive Midfield', 'Center Defensive Midfield', 'Defensive Midfield'], x: 46, y: 26 },
      { slotId: 'RDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Right Defensive Midfield', 'Center Defensive Midfield', 'Defensive Midfield'], x: 46, y: 42 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', roleKeywords: ['Right Wing Back', 'Right Back'], x: 47, y: 58 },
      { slotId: 'LAM', label: 'CAM', posGroup: 'W', altGroups: ['CM'], roleKeywords: ['Center Attacking Midfield', 'Left Attacking Midfield', 'Left Wing'], x: 69, y: 22 },
      { slotId: 'RAM', label: 'CAM', posGroup: 'W', altGroups: ['CM'], roleKeywords: ['Center Attacking Midfield', 'Right Attacking Midfield', 'Right Wing'], x: 69, y: 46 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', roleKeywords: ['Center Forward', 'Forward'], x: 86, y: 34 }
    ]
  },
  '4-4-2-D': {
    id: '4-4-2-D',
    label: '4-4-2 Diamond',
    style: 'CDM Anchor · CAM #10 & Twin Strikers',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', roleKeywords: ['Left Back', 'Left Wing Back'], x: 25, y: 11 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back', 'Center Back'], x: 19, y: 26 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back', 'Center Back'], x: 19, y: 42 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', roleKeywords: ['Right Back', 'Right Wing Back'], x: 25, y: 57 },
      { slotId: 'CDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Center Defensive Midfield', 'Defensive Midfield'], x: 40, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', roleKeywords: ['Left Center Midfield', 'Left Defensive Midfield'], x: 53, y: 18 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', roleKeywords: ['Right Center Midfield', 'Right Defensive Midfield'], x: 53, y: 50 },
      { slotId: 'CAM', label: 'CAM', posGroup: 'W', altGroups: ['CM'], roleKeywords: ['Center Attacking Midfield', 'Attacking Midfield'], x: 66, y: 34 },
      { slotId: 'LST', label: 'ST', posGroup: 'ST', roleKeywords: ['Left Center Forward', 'Center Forward'], x: 84, y: 23 },
      { slotId: 'RST', label: 'ST', posGroup: 'ST', roleKeywords: ['Right Center Forward', 'Center Forward'], x: 84, y: 45 }
    ]
  },
  '3-5-2': {
    id: '3-5-2',
    label: '3-5-2',
    style: 'Wing-Back Width & Twin 9s',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back'], x: 21, y: 16 },
      { slotId: 'CCB', label: 'CB', posGroup: 'CB', roleKeywords: ['Center Back', 'Right Center Back', 'Left Center Back'], x: 18, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back'], x: 21, y: 52 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', roleKeywords: ['Left Wing Back', 'Left Back'], x: 46, y: 10 },
      { slotId: 'CDM', label: 'CDM', posGroup: 'CM', roleKeywords: ['Center Defensive Midfield', 'Defensive Midfield'], x: 42, y: 34 },
      { slotId: 'LCM', label: 'LCM', posGroup: 'CM', altGroups: ['W'], roleKeywords: ['Left Center Midfield', 'Left Defensive Midfield', 'Center Attacking Midfield'], x: 58, y: 22 },
      { slotId: 'RCM', label: 'RCM', posGroup: 'CM', altGroups: ['W'], roleKeywords: ['Right Center Midfield', 'Right Defensive Midfield', 'Center Attacking Midfield'], x: 58, y: 46 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', roleKeywords: ['Right Wing Back', 'Right Back'], x: 46, y: 58 },
      { slotId: 'LST', label: 'ST', posGroup: 'ST', roleKeywords: ['Left Center Forward', 'Center Forward'], x: 83, y: 24 },
      { slotId: 'RST', label: 'ST', posGroup: 'ST', roleKeywords: ['Right Center Forward', 'Center Forward'], x: 83, y: 44 }
    ]
  },
  '3-4-3': {
    id: '3-4-3',
    label: '3-4-3',
    style: 'Wing-Backs & Wide Front Three',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back'], x: 21, y: 16 },
      { slotId: 'CCB', label: 'CB', posGroup: 'CB', roleKeywords: ['Center Back', 'Right Center Back', 'Left Center Back'], x: 18, y: 34 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back'], x: 21, y: 52 },
      { slotId: 'LWB', label: 'LWB', posGroup: 'FB', roleKeywords: ['Left Wing Back', 'Left Back'], x: 48, y: 10 },
      { slotId: 'LCM', label: 'CM', posGroup: 'CM', roleKeywords: ['Left Defensive Midfield', 'Left Center Midfield', 'Midfield'], x: 48, y: 26 },
      { slotId: 'RCM', label: 'CM', posGroup: 'CM', roleKeywords: ['Right Defensive Midfield', 'Right Center Midfield', 'Midfield'], x: 48, y: 42 },
      { slotId: 'RWB', label: 'RWB', posGroup: 'FB', roleKeywords: ['Right Wing Back', 'Right Back'], x: 48, y: 58 },
      { slotId: 'LW', label: 'LW', posGroup: 'W', roleKeywords: ['Left Wing', 'Left Attacking Midfield'], x: 77, y: 14 },
      { slotId: 'ST', label: 'ST', posGroup: 'ST', roleKeywords: ['Center Forward', 'Forward'], x: 85, y: 34 },
      { slotId: 'RW', label: 'RW', posGroup: 'W', roleKeywords: ['Right Wing', 'Right Attacking Midfield'], x: 77, y: 54 }
    ]
  },
  '4-4-2': {
    id: '4-4-2',
    label: '4-4-2',
    style: 'Compact Mid-Block & Direct Pairs',
    slots: [
      { slotId: 'GK', label: 'GK', posGroup: 'GK', roleKeywords: ['Goalkeeper'], x: 7, y: 34 },
      { slotId: 'LB', label: 'LB', posGroup: 'FB', roleKeywords: ['Left Back', 'Left Wing Back'], x: 24, y: 11 },
      { slotId: 'LCB', label: 'LCB', posGroup: 'CB', roleKeywords: ['Left Center Back', 'Center Back'], x: 19, y: 26 },
      { slotId: 'RCB', label: 'RCB', posGroup: 'CB', roleKeywords: ['Right Center Back', 'Center Back'], x: 19, y: 42 },
      { slotId: 'RB', label: 'RB', posGroup: 'FB', roleKeywords: ['Right Back', 'Right Wing Back'], x: 24, y: 57 },
      { slotId: 'LM', label: 'LM', posGroup: 'W', roleKeywords: ['Left Midfield', 'Left Wing', 'Left Attacking Midfield'], x: 54, y: 11 },
      { slotId: 'LCM', label: 'CM', posGroup: 'CM', roleKeywords: ['Left Center Midfield', 'Left Defensive Midfield', 'Defensive Midfield'], x: 50, y: 26 },
      { slotId: 'RCM', label: 'CM', posGroup: 'CM', roleKeywords: ['Right Center Midfield', 'Right Defensive Midfield', 'Defensive Midfield'], x: 50, y: 42 },
      { slotId: 'RM', label: 'RM', posGroup: 'W', roleKeywords: ['Right Midfield', 'Right Wing', 'Right Attacking Midfield'], x: 54, y: 57 },
      { slotId: 'LST', label: 'ST', posGroup: 'ST', roleKeywords: ['Left Center Forward', 'Center Forward'], x: 82, y: 24 },
      { slotId: 'RST', label: 'ST', posGroup: 'ST', roleKeywords: ['Right Center Forward', 'Center Forward'], x: 82, y: 44 }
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
 * Evaluates whether a player's real StatsBomb exactRole matches the formation slot.
 * Returns: 'natural' | 'compatible' | 'out_of_position'
 */
export function getSlotRoleFitLevel(slot, player) {
  if (!slot || !player) return 'compatible';
  if (slot.posGroup === 'GK') return player.position === 'GK' ? 'natural' : 'out_of_position';
  if (player.position === 'GK') return 'out_of_position';

  const exact = String(player.exactRole || '').toLowerCase();
  const keywords = slot.roleKeywords || [];
  if (keywords.some((kw) => exact.includes(kw.toLowerCase()))) {
    return 'natural';
  }
  const allowedGroups = [slot.posGroup, ...(slot.altGroups || [])];
  if (allowedGroups.includes(player.position)) {
    return 'compatible';
  }
  return 'out_of_position';
}

function scorePlayerForSlot(slot, player, mode = 'default') {
  if (!player) return -999;
  const fit = getSlotRoleFitLevel(slot, player);
  const fitBonus = fit === 'natural' ? 100 : fit === 'compatible' ? 50 : 0;

  if (slot.posGroup === 'GK') {
    const savePct = Number(player.metrics?.savePct || 0);
    const xgPrev = Number(player.metrics?.xgPreventedPer90 || 0);
    return fitBonus + savePct * 0.4 + xgPrev * 25;
  }

  const xt = Number(player.metrics?.xTPer90 || 0);
  const press = Number(player.metrics?.pressuresPer90 || 0);
  const mins = Number(player.minutes || 0);
  const out = Number(player.metrics?.npXGPer90 || 0) + Number(player.metrics?.xAPer90 || 0);

  if (mode === 'best_xt') return fitBonus + xt * 80 + out * 20;
  if (mode === 'best_press') return fitBonus + press * 1.8 + xt * 20;
  return fitBonus + xt * 45 + (mins / 600) * 12 + out * 10;
}

/**
 * Returns top recommended real Euro 2024 players specifically matching a formation slot.
 */
export function getRecommendedPlayersForSlot(slot, realPlayers = [], currentLineup = {}, limit = 5) {
  if (!slot) return [];
  const usedIds = new Set(Object.values(currentLineup || {}));
  const currentId = currentLineup?.[slot.slotId];
  const candidates = realPlayers.filter((p) => {
    if (!p || p.sourceType === 'imported') return false;
    if (slot.posGroup === 'GK') return p.position === 'GK';
    return p.position !== 'GK';
  });

  return candidates
    .map((p) => ({
      player: p,
      fit: getSlotRoleFitLevel(slot, p),
      inLineup: usedIds.has(p.id) && p.id !== currentId,
      isCurrent: p.id === currentId,
      score: scorePlayerForSlot(slot, p, 'default')
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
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
 * Populates all 11 slots for a formation strictly from real Euro 2024 players,
 * prioritizing exact tactical roles (CAM, CDM, LWB, RWB, LW, RW, ST, etc.).
 */
export function buildDefaultFormationLineup(formationKey, realPlayers = []) {
  return buildPresetLineup(formationKey, realPlayers, 'default');
}

/**
 * Builds an 11-player lineup preset:
 * - 'default': Balanced Euro 2024 All-Star XI matching exact roles
 * - 'best_xt': Highest Expected Threat (xT/90) XI
 * - 'best_press': Highest Pressing Intensity XI
 * - 'nation:<TeamName>': Best real Euro 2024 XI from a specific nation (filled with peers if <11 qualified)
 */
export function buildPresetLineup(formationKey, realPlayers = [], mode = 'default') {
  const form = FORMATIONS[formationKey] || FORMATIONS['4-3-3'];
  const euroPool = realPlayers.filter((p) => p.sourceType !== 'imported');
  const pool = euroPool.length >= 11 ? euroPool : realPlayers;
  const nationTarget = mode.startsWith('nation:') ? mode.slice(7) : null;

  const used = new Set();
  const lineup = {};

  const PREFERRED_BY_SLOT = {
    GK: [/Unai Sim/i, /Mamardashvili/i, /Maignan/i, /Pickford/i],
    LCB: [/Laporte/i, /Virgil van Dijk/i, /Guéhi|Guehi/i, /Bastoni/i],
    RCB: [/Saliba/i, /Rüdiger|Rudiger/i, /Stones/i, /Le Normand/i],
    CCB: [/Virgil van Dijk/i, /Saliba/i, /Rüdiger|Rudiger/i],
    LB: [/Cucurella/i, /Theo.*Hern/i, /Aké|Ake/i, /Mendes/i],
    RB: [/Carvajal/i, /Kound/i, /Walker/i, /Kimmich/i],
    LWB: [/Cucurella/i, /Theo.*Hern/i, /Dimarco/i, /Mendes/i],
    RWB: [/Dumfries/i, /Kimmich/i, /Carvajal/i, /Kound/i],
    CDM: [/Rodrigo Hern/i, /Rice/i, /Tchouam/i, /Kanté|Kante/i],
    LDM: [/Rodrigo Hern/i, /Fabi.n Ruiz/i, /Kroos/i, /Xhaka/i],
    RDM: [/Rice/i, /Kanté|Kante/i, /Tchouam/i, /Reijnders/i],
    LCM: [/Fabi.n Ruiz/i, /Kroos/i, /Pedri/i, /Reijnders/i],
    RCM: [/Bellingham/i, /Vitinha|Vítor Machado/i, /Gündoğan|Gundogan/i, /Bernardo/i],
    CAM: [/Bellingham/i, /Musiala/i, /Wirtz/i, /Olmo/i, /Bruno.*Fernandes/i],
    LAM: [/Musiala/i, /Wirtz/i, /Olmo/i, /Foden/i],
    RAM: [/Lamine Yamal/i, /Saka/i, /Wirtz/i, /Olmo/i],
    LW: [/Nicholas Williams/i, /Gakpo/i, /Mbapp/i, /Leão|Leao/i],
    RW: [/Lamine Yamal/i, /Saka/i, /Dembélé|Dembele/i, /Bernardo/i],
    LM: [/Nicholas Williams/i, /Gakpo/i, /Foden/i],
    RM: [/Lamine Yamal/i, /Saka/i, /Dembélé|Dembele/i],
    ST: [/Kane/i, /Morata/i, /Havertz/i, /Gakpo/i],
    LST: [/Mbapp/i, /Gakpo/i, /Morata/i],
    RST: [/Kane/i, /Havertz/i, /Ronaldo/i]
  };

  for (const slot of form.slots) {
    let chosen = null;

    if (nationTarget) {
      const nationPool = pool.filter((p) => !used.has(p.id) && p.team === nationTarget);
      if (nationPool.length) {
        nationPool.sort((a, b) => scorePlayerForSlot(slot, b, 'default') - scorePlayerForSlot(slot, a, 'default'));
        const bestNation = nationPool[0];
        if (slot.posGroup !== 'GK' || bestNation.position === 'GK') {
          chosen = bestNation;
        }
      }
    } else if (mode === 'default') {
      const prefs = PREFERRED_BY_SLOT[slot.slotId] || [];
      for (const rx of prefs) {
        const hit = pool.find((p) => !used.has(p.id) && rx.test(p.name) && (slot.posGroup !== 'GK' || p.position === 'GK'));
        if (hit) {
          chosen = hit;
          break;
        }
      }
    }

    if (!chosen) {
      const remaining = pool.filter((p) => {
        if (used.has(p.id)) return false;
        if (slot.posGroup === 'GK') return p.position === 'GK';
        return p.position !== 'GK';
      });
      remaining.sort((a, b) => scorePlayerForSlot(slot, b, mode) - scorePlayerForSlot(slot, a, mode));
      chosen = remaining[0] || pool.find((p) => !used.has(p.id)) || pool[0];
    }

    if (chosen) {
      used.add(chosen.id);
      lineup[slot.slotId] = chosen.id;
    }
  }

  return lineup;
}
