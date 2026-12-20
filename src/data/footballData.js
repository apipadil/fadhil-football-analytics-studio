export function getThemeTokens(darkMode) {
  if (darkMode) {
    return {
      isDark: true,
      page: 'bg-[#0D1016] text-[#F4F2EC]',
      rail: 'bg-[#11151D] border-[#232836]',
      surface: 'bg-[#151A24] border-[#262C3C]',
      surfaceElevated: 'bg-[#1B2230] border-[#31394D]',
      surfaceSubtle: 'bg-[#10141C] border-[#212735]',
      muted: 'text-[#8C95A6]',
      mutedStrong: 'text-[#D0D5DF]',
      input:
        'bg-[#0E121A] border-[#2E3648] text-[#F4F2EC] placeholder:text-[#667082] focus:border-[#F43F5E]',
      hover: 'hover:bg-[#1E2534]',
      accentHex: '#F43F5E',
      compareHex: '#38BDF8',
      positiveHex: '#34D399',
      goldText: 'text-[#FB7185]',
      goldBg: 'bg-[#F43F5E]/12 border-[#F43F5E]/40 text-[#FDA4AF]',
      goldButton: 'bg-[#E11D48] hover:bg-[#F43F5E] text-[#FFFFFF] border-[#E11D48]',
      tag: 'bg-[#10141C] border-[#2C3446] text-[#B4BCCB]',
      divider: 'border-[#232938]',
      gridStroke: 'rgba(244,242,236,0.08)',
      tickColor: '#8C95A6',
      tooltipBg: '#151A24',
      tooltipBorder: '#31394D'
    };
  }

  return {
    isDark: false,
    page: 'bg-[#F7F5F0] text-[#111318]',
    rail: 'bg-[#F0EDE5] border-[#D8D4C9]',
    surface: 'bg-[#FFFFFF] border-[#DDD9CE]',
    surfaceElevated: 'bg-[#FBF9F4] border-[#CFCAC0]',
    surfaceSubtle: 'bg-[#F3F0E8] border-[#DFDBD0]',
    muted: 'text-[#5A6270]',
    mutedStrong: 'text-[#282E38]',
    input:
      'bg-[#FFFFFF] border-[#CFCAC0] text-[#111318] placeholder:text-[#848C99] focus:border-[#E11D48]',
    hover: 'hover:bg-[#EAE6DC]',
    accentHex: '#E11D48',
    compareHex: '#0F62FE',
    positiveHex: '#059669',
    goldText: 'text-[#BE123C]',
    goldBg: 'bg-[#E11D48]/8 border-[#E11D48]/35 text-[#BE123C]',
    goldButton: 'bg-[#111318] hover:bg-[#262B36] text-[#F7F5F0] border-[#111318]',
    tag: 'bg-[#F3F0E8] border-[#D5D0C4] text-[#3B4250]',
    divider: 'border-[#DFDBD0]',
    gridStroke: 'rgba(17,19,24,0.09)',
    tickColor: '#5A6270',
    tooltipBg: '#FFFFFF',
    tooltipBorder: '#CFCAC0'
  };
}

export const GITHUB_REPO_URL = 'https://github.com/apipadil/fadhil-football-analytics-studio';

export const DATA_PROVENANCE_NOTICE =
  'Two-layer scientific architecture: (1) Scouting & Tactical Event Analytics use 100% REAL public match event data from Hudl StatsBomb Open Data (UEFA Euro 2024 · 51 matches · 187,924 events · 166 qualified players ≥270 min), reproducible via pipeline/build_statsbomb_dataset.mjs. (2) Positional physical testing benchmarks cite peer-reviewed sport-science literature (FIFA Training Centre, Di Salvo 2007, Bradley 2009, Bangsbo 2008, Buchheit 2010, Haugen 2014, Opar 2015, Timmins 2016, Nimphius 2016, Comfort 2019, Turner 2019), paired with a clearly labeled de-identified Club S&C template cohort + local UTF-8 CSV upload (zero fictional medical data attributed to real players).';

// Official / Peer-Reviewed Football Positional Benchmarks + Position-Specific Supporting Components
export const POSITION_BENCHMARKS = {
  CB: {
    code: 'CB',
    label: 'Center-Back',
    archetype: 'Ball-Playing / Aerial Stopper',
    primaryTraits: 'Aerial duel impulse, 10 m recovery burst, maximal lower-body force (duels/braking), line-breaking build-up',
    supportingComponents: [
      'Vertical Impulse & Takeoff Force (CMJ) for box aerial dominance',
      'Relative Lower-Body Maximal Strength (IMTP N/kg) for shielding & contact stability',
      'Penultimate Foot Contact Braking & 180° Hip-Turn Mechanics (505 COD Deficit)',
      'Eccentric Hamstring Force (NordBord) for sudden defensive recovery sprints'
    ],
    testPriorities: {
      'Countermovement Jump|cm': { priority: 'Core', rationale: 'Aerial duel height & set-piece dominance (Turner et al.; Haugen et al.)' },
      'IMTP Peak Force|N/kg': { priority: 'Core', rationale: '1v1 physical shielding, contact stability & deceleration braking (Comfort et al.)' },
      '10 m Sprint|s': { priority: 'Core', rationale: 'First-step defensive recovery & line-stepping burst (Haugen et al.)' },
      '505 COD|s': { priority: 'Core', rationale: '180° hip-turn & recovery against channel runners (Nimphius et al.)' },
      'NordBord Peak Force|N': { priority: 'Supporting', rationale: 'Eccentric braking resilience during out-of-possession recovery sprints (Opar & Timmins)' },
      '30 m Sprint|s': { priority: 'Supporting', rationale: 'High-line recovery speed when defending large space behind' },
      'Yo-Yo IR1|m': { priority: 'Supporting', rationale: 'Aerobic recovery base across 9.8–10.5 km match distance (Di Salvo et al.)' },
      '30-15 IFT|km/h': { priority: 'Supporting', rationale: 'Individualized conditioning speed anchor (Buchheit)' }
    },
    matchGPS: {
      totalDistanceKm: [9.8, 10.5],
      hsrM: [450, 680],
      sprintM: [110, 210],
      outOfPossessionHiPct: '70–85%',
      source: 'FIFA Training Centre; Di Salvo et al. (2007); Bradley et al. (2009)'
    },
    tests: {
      '10 m Sprint|s': { pro: [1.70, 1.78], academy: [1.76, 1.85] },
      '30 m Sprint|s': { pro: [4.00, 4.25], academy: [4.15, 4.38] },
      '505 COD|s': { pro: [2.24, 2.34], academy: [2.32, 2.44] },
      'Countermovement Jump|cm': { pro: [40, 46], academy: [35, 41] },
      'IMTP Peak Force|N/kg': { pro: [42, 49], academy: [36, 43] },
      'Yo-Yo IR1|m': { pro: [1900, 2150], academy: [1650, 1950] },
      '30-15 IFT|km/h': { pro: [18.5, 20.0], academy: [17.5, 19.0] },
      'NordBord Peak Force|N': { pro: [360, 460], academy: [310, 390] }
    },
    scoutingKPIs: ['Progressive Passes', 'Pass Accuracy %', 'Press Resistance', 'Step-In Carries', 'Def. Actions', 'Build-Up xT']
  },
  FB: {
    code: 'FB',
    label: 'Full-Back / Wing-Back',
    archetype: 'High-Width Overlapping / Inverted Runner',
    primaryTraits: 'Repeated high-speed overlaps, top-end recovery sprints, high 30-15 IFT & Yo-Yo IR1, hamstring durability',
    supportingComponents: [
      'Anaerobic Speed Reserve (ASR = Max Sprint Speed − MAS) for repeated touchline overlaps',
      'Late-Swing Eccentric Hamstring Capacity (NordBord) to tolerate 780–1,080 m match HSR',
      'Intermittent Recovery Capacity (30-15 IFT & Yo-Yo IR1) for rapid attack-to-defense transitions',
      'Ankle Dorsiflexion (WBLT) & 180° COD Braking for sharp recovery turns on flanks'
    ],
    testPriorities: {
      '30 m Sprint|s': { priority: 'Core', rationale: 'Long-corridor overlap & defensive recovery top velocity (Haugen et al.; Di Salvo et al.)' },
      '30-15 IFT|km/h': { priority: 'Core', rationale: 'Sustains high-intensity repeated overlaps & HIIT prescription (Buchheit)' },
      'Yo-Yo IR1|m': { priority: 'Core', rationale: 'High-volume intermittent recovery across 11.2–12.5 km (Bangsbo et al.)' },
      'NordBord Peak Force|N': { priority: 'Core', rationale: 'Essential hamstring protection under 240–380 m match sprint loads (Opar & Timmins)' },
      '10 m Sprint|s': { priority: 'Core', rationale: 'Touchline separation & 1v1 defensive closing burst' },
      '505 COD|s': { priority: 'Supporting', rationale: 'Transition deceleration & 180° direction changes (Nimphius et al.)' },
      'Countermovement Jump|cm': { priority: 'Supporting', rationale: 'Back-post aerial duels & neuromuscular readiness marker (MD+2)' },
      'IMTP Peak Force|N/kg': { priority: 'Supporting', rationale: 'Foundational relative force for repeated deceleration loads' }
    },
    matchGPS: {
      totalDistanceKm: [11.2, 12.5],
      hsrM: [780, 1080],
      sprintM: [240, 380],
      outOfPossessionHiPct: '70–85%',
      source: 'FIFA Training Centre; Di Salvo et al. (2007); Bradley et al. (2009)'
    },
    tests: {
      '10 m Sprint|s': { pro: [1.60, 1.70], academy: [1.70, 1.79] },
      '30 m Sprint|s': { pro: [3.80, 4.00], academy: [3.98, 4.18] },
      '505 COD|s': { pro: [2.14, 2.24], academy: [2.22, 2.34] },
      'Countermovement Jump|cm': { pro: [42, 48], academy: [36, 42] },
      'IMTP Peak Force|N/kg': { pro: [40, 47], academy: [35, 42] },
      'Yo-Yo IR1|m': { pro: [2100, 2450], academy: [1850, 2150] },
      '30-15 IFT|km/h': { pro: [20.0, 21.5], academy: [19.0, 20.5] },
      'NordBord Peak Force|N': { pro: [350, 450], academy: [300, 380] }
    },
    scoutingKPIs: ['Expected Threat (xT)', 'Prog. Carries', 'Prog. Passes', 'Box Entries', 'Def. Actions', 'Press Volume']
  },
  CM: {
    code: 'CM',
    label: 'Central / Defensive Midfielder',
    archetype: 'Box-to-Box Engine / Press-Resistant #6',
    primaryTraits: 'Peak match total distance (11.5–13.0 km), elite intermittent aerobic engine, 360° COD & press resistance',
    supportingComponents: [
      'Elite Intermittent Aerobic Power & Lactate Clearance (Yo-Yo IR1 ≥ 2,200 m & 30-15 IFT ≥ 20 km/h)',
      'Multi-Directional Deceleration & 180° Pivot Efficiency (505 COD Deficit) for tight central zones',
      'Short-Distance Press-Trigger Acceleration (10 m Sprint) for 5-second counter-pressing',
      'Thoracic Mobility & Hip Internal Rotation supporting 360° scanning under pressure'
    ],
    testPriorities: {
      'Yo-Yo IR1|m': { priority: 'Core', rationale: 'Highest match total distance (11.5–13.0 km) & relentless transition recovery (Bangsbo; Bradley)' },
      '30-15 IFT|km/h': { priority: 'Core', rationale: 'Captures COD + aerobic speed reserve for central box-to-box conditioning (Buchheit)' },
      '505 COD|s': { priority: 'Core', rationale: 'High-density directional changes & pressing pivots in congested central zones (Nimphius)' },
      '10 m Sprint|s': { priority: 'Core', rationale: 'Rapid 5–10 m closing speed to execute high-press & counter-press traps' },
      'IMTP Peak Force|N/kg': { priority: 'Supporting', rationale: 'Central duel stability & high-frequency deceleration force absorption (Comfort)' },
      'NordBord Peak Force|N': { priority: 'Supporting', rationale: 'Cumulative weekly strain protection across congested fixtures (Opar & Timmins)' },
      'Countermovement Jump|cm': { priority: 'Supporting', rationale: 'MD+2 neuromuscular fatigue & readiness tracking' },
      '30 m Sprint|s': { priority: 'Supporting', rationale: 'Secondary to intermittent engine; relevant for emergency transition recovery' }
    },
    matchGPS: {
      totalDistanceKm: [11.5, 13.0],
      hsrM: [680, 950],
      sprintM: [150, 260],
      outOfPossessionHiPct: '70–85%',
      source: 'FIFA Training Centre; Bradley et al. (2009); Rampinini et al. (2007)'
    },
    tests: {
      '10 m Sprint|s': { pro: [1.68, 1.75], academy: [1.74, 1.83] },
      '30 m Sprint|s': { pro: [3.95, 4.15], academy: [4.08, 4.28] },
      '505 COD|s': { pro: [2.16, 2.26], academy: [2.24, 2.36] },
      'Countermovement Jump|cm': { pro: [38, 44], academy: [34, 40] },
      'IMTP Peak Force|N/kg': { pro: [39, 46], academy: [34, 41] },
      'Yo-Yo IR1|m': { pro: [2200, 2600], academy: [1950, 2300] },
      '30-15 IFT|km/h': { pro: [20.0, 21.5], academy: [19.0, 20.5] },
      'NordBord Peak Force|N': { pro: [340, 430], academy: [295, 370] }
    },
    scoutingKPIs: ['Prog. Passes', 'Press Resistance', 'Expected Threat (xT)', 'Def. Actions', 'Counter-Press', 'Ball Carrying']
  },
  W: {
    code: 'W',
    label: 'Winger / Wide Forward',
    archetype: '1v1 Touchline Isolator / Half-Space Creator',
    primaryTraits: 'Peak match HSR (860–1,180 m) & Sprint (280–440 m), sub-4.0 s 30 m, minimal COD Deficit, hamstring resilience',
    supportingComponents: [
      'Horizontal Force-Velocity Profile (10 m Accel + 30 m Max Velocity) for 1v1 isolation separation',
      'True Cutting Agility independent of straight-line speed (COD Deficit = 505 − 10 m)',
      'High-Speed Eccentric Hamstring Force (NordBord) — highest soft-tissue risk position due to max sprint volume',
      'Stretch-Shortening Elasticity (CMJ) & Unilateral Ankle WBLT for explosive feints & inward cuts'
    ],
    testPriorities: {
      '10 m Sprint|s': { priority: 'Core', rationale: 'Explosive first-step separation in 1v1 wide isolations (Haugen et al.)' },
      '30 m Sprint|s': { priority: 'Core', rationale: 'Highest sprint distance (>25 km/h) in football — 280–440 m/match (Di Salvo; FIFA)' },
      '505 COD|s': { priority: 'Core', rationale: 'Sharp braking & inward half-space cutting — evaluate via COD Deficit (Nimphius)' },
      'NordBord Peak Force|N': { priority: 'Core', rationale: 'Highest hamstring strain exposure from repeated maximal sprints (Opar & Timmins)' },
      'Countermovement Jump|cm': { priority: 'Supporting', rationale: 'Reactive lower-limb power strongly correlated with 10–30 m speed (Lockie et al.)' },
      '30-15 IFT|km/h': { priority: 'Supporting', rationale: 'Maintains repeated-sprint quality into final 20 minutes (Buchheit)' },
      'Yo-Yo IR1|m': { priority: 'Supporting', rationale: 'Supports 11.6–13.1 km high-intensity wide running volume' },
      'IMTP Peak Force|N/kg': { priority: 'Supporting', rationale: 'Deceleration braking force foundation for sharp cuts (Comfort)' }
    },
    matchGPS: {
      totalDistanceKm: [11.6, 13.1],
      hsrM: [860, 1180],
      sprintM: [280, 440],
      outOfPossessionHiPct: '30–40% (60–70% In-Poss.)',
      source: 'FIFA Training Centre; Di Salvo et al. (2007); Bradley et al. (2009)'
    },
    tests: {
      '10 m Sprint|s': { pro: [1.60, 1.70], academy: [1.68, 1.76] },
      '30 m Sprint|s': { pro: [3.80, 4.00], academy: [3.95, 4.14] },
      '505 COD|s': { pro: [2.10, 2.20], academy: [2.18, 2.30] },
      'Countermovement Jump|cm': { pro: [42, 48], academy: [37, 43] },
      'IMTP Peak Force|N/kg': { pro: [39, 46], academy: [35, 41] },
      'Yo-Yo IR1|m': { pro: [2100, 2400], academy: [1850, 2150] },
      '30-15 IFT|km/h': { pro: [19.5, 21.0], academy: [18.5, 20.0] },
      'NordBord Peak Force|N': { pro: [350, 445], academy: [305, 380] }
    },
    scoutingKPIs: ['Expected Threat (xT)', 'Prog. Carries', 'Box Entries', 'Expected Assists (xA)', 'npXG / 90', '1v1 Dribbles']
  },
  ST: {
    code: 'ST',
    label: 'Center Forward / Striker',
    archetype: 'Channel Runner / Box Finisher / Pressing #9',
    primaryTraits: 'Explosive 10 m separation off CB shoulder, aerial CMJ leap, hold-up IMTP force, runs-in-behind speed',
    supportingComponents: [
      'Short-Space Separation Burst (10 m Sprint) to create shooting windows inside penalty box',
      'Maximal Relative Force (IMTP N/kg) for back-to-goal hold-up shielding & pre-shot deceleration',
      'Explosive Aerial Impulse (CMJ) for contested crosses & long-ball flick-ons',
      'High-Velocity Sprint & Eccentric Hamstring Protection (30 m + NordBord) for runs in behind'
    ],
    testPriorities: {
      '10 m Sprint|s': { priority: 'Core', rationale: 'Explosive first 5–10 m separation off center-back shoulder (Haugen et al.)' },
      'Countermovement Jump|cm': { priority: 'Core', rationale: 'Contested box headers & explosive takeoff power (Turner et al.)' },
      'IMTP Peak Force|N/kg': { priority: 'Core', rationale: 'Physical hold-up duels & rapid braking into finishing posture (Comfort et al.)' },
      '30 m Sprint|s': { priority: 'Core', rationale: 'Explosive channel runs in behind high lines (220–360 m sprint/match; FIFA)' },
      'NordBord Peak Force|N': { priority: 'Supporting', rationale: 'Eccentric protection during maximal sprints in behind (Opar & Timmins)' },
      '505 COD|s': { priority: 'Supporting', rationale: 'Double-movement box separation & pressing curve redirects (Nimphius)' },
      '30-15 IFT|km/h': { priority: 'Supporting', rationale: 'Sustains high-pressing triggers across 90 minutes (Buchheit)' },
      'Yo-Yo IR1|m': { priority: 'Supporting', rationale: 'Intermittent recovery base across 9.5–11.0 km total distance' }
    },
    matchGPS: {
      totalDistanceKm: [9.5, 11.0],
      hsrM: [620, 880],
      sprintM: [220, 360],
      outOfPossessionHiPct: '30–40% (60–70% In-Poss.)',
      source: 'FIFA Training Centre; Di Salvo et al. (2007)'
    },
    tests: {
      '10 m Sprint|s': { pro: [1.62, 1.72], academy: [1.70, 1.79] },
      '30 m Sprint|s': { pro: [3.85, 4.05], academy: [4.00, 4.20] },
      '505 COD|s': { pro: [2.15, 2.25], academy: [2.23, 2.35] },
      'Countermovement Jump|cm': { pro: [42, 48], academy: [37, 43] },
      'IMTP Peak Force|N/kg': { pro: [41, 48], academy: [36, 43] },
      'Yo-Yo IR1|m': { pro: [2000, 2300], academy: [1750, 2050] },
      '30-15 IFT|km/h': { pro: [19.5, 21.0], academy: [18.5, 20.0] },
      'NordBord Peak Force|N': { pro: [365, 465], academy: [315, 395] }
    },
    scoutingKPIs: ['npXG / 90', 'Box Entries', 'Link-Up xA', 'Final-3rd xT', 'High Pressing', 'Channel Carries']
  }
};

export const FOOTBALL_TEST_CATALOG = {
  '10 m Sprint|s': {
    test: '10 m Sprint',
    unit: 's',
    category: 'Speed & Acceleration',
    polarity: 'lower',
    typicalError: 0.03,
    protocol: 'Dual-beam photocell gates at 0 m and 10 m; 0.5 m staggered standing start on match-grade turf; best of 2 trials (3 min rest).',
    decisionLimit: 'Lower time = faster first-step acceleration. Surface moisture, boot studs, and wind invalidate cross-session comparisons.',
    citation: 'Sports Medicine / Elite Football Academy Normative Reviews (PubMed)'
  },
  '30 m Sprint|s': {
    test: '30 m Sprint',
    unit: 's',
    category: 'Speed & Acceleration',
    polarity: 'lower',
    typicalError: 0.05,
    protocol: 'Photocell gates at 0 m, 10 m, and 30 m to separate initial acceleration from maximal velocity exposure; 2 trials with 4 min rest.',
    decisionLimit: 'Wide players & full-backs require sub-4.00 s pro speed; inspect 10–30 m flying split before prescribing max-velocity drills.',
    citation: 'Bangsbo / Bradley / Academy Speed Profiling Literature (PubMed)'
  },
  '505 COD|s': {
    test: '505 COD',
    unit: 's',
    category: 'Change of Direction',
    polarity: 'lower',
    typicalError: 0.04,
    protocol: '10 m approach + 5 m timed entry, 180° plant-and-turn, 5 m exit through single timing gate (L & R plant legs).',
    decisionLimit: 'Raw 505 time is confounded by linear speed — always inspect COD Deficit (505 − 10 m Sprint) per Nimphius et al.',
    citation: 'Nimphius et al. — COD Deficit Concept (PubMed / JSCR)'
  },
  'Countermovement Jump|cm': {
    test: 'Countermovement Jump',
    unit: 'cm',
    category: 'Neuromuscular Power',
    polarity: 'higher',
    typicalError: 1.1,
    protocol: 'Hands fixed on hips, self-selected depth on dual force plate after standardized RAMP warm-up; best of 3 maximal jumps.',
    decisionLimit: 'Single-day drop > 1.5× TE on MD+2 indicates residual neuromuscular fatigue rather than chronic power loss.',
    citation: 'Elite Soccer Neuromuscular Profiling (PubMed / Sports Medicine)'
  },
  'IMTP Peak Force|N/kg': {
    test: 'IMTP Peak Force',
    unit: 'N/kg',
    category: 'Maximal Force',
    polarity: 'higher',
    typicalError: 1.5,
    protocol: 'Isometric Mid-Thigh Pull at 125–145° knee angle on force plate; 2 × 3 s maximal pulls, normalized to body mass.',
    decisionLimit: 'Comfort et al. benchmark ~45+ N/kg for robust deceleration & COD braking capacity; verify pre-tension (< 50 N) across sessions.',
    citation: 'Comfort et al. / Dos’Santos — IMTP & COD Braking (PubMed)'
  },
  'Yo-Yo IR1|m': {
    test: 'Yo-Yo IR1',
    unit: 'm',
    category: 'Intermittent Conditioning',
    polarity: 'higher',
    typicalError: 110,
    protocol: '2 × 20 m progressive shuttle runs with 10 s active recovery (5 m jog) until two consecutive pace failures.',
    decisionLimit: 'Strongly discriminates midfield & full-back match high-intensity running capacity; avoid scheduling within 72 h of MD.',
    citation: 'Bangsbo et al. — Yo-Yo Intermittent Recovery Test Norms'
  },
  '30-15 IFT|km/h': {
    test: '30-15 IFT',
    unit: 'km/h',
    category: 'Intermittent Conditioning',
    polarity: 'higher',
    typicalError: 0.5,
    protocol: '30 s shuttle runs (40 m) interspersed with 15 s passive recovery; final completed stage velocity defines V_IFT.',
    decisionLimit: 'Direct individual prescription anchor for high-intensity interval training (HIIT) accounting for COD & anaerobic speed reserve.',
    citation: 'Buchheit — 30-15 Intermittent Fitness Test (PubMed / IJSPP)'
  },
  'NordBord Peak Force|N': {
    test: 'NordBord Peak Force',
    unit: 'N',
    category: 'Hamstring Robustness',
    polarity: 'higher',
    typicalError: 22,
    protocol: 'Bilateral Nordic Hamstring Exercise on NordBord (3 maximal controlled eccentric reps on MD-4); mean bilateral peak force recorded.',
    decisionLimit: 'Opar & Timmins: bilateral eccentric force (> 350 N / relative force) is primary; monitor interlimb asymmetry > 10–15% longitudinally.',
    citation: 'Opar et al. (2015); Timmins et al. (2016) — NordBord Football Screening'
  }
};

// 6 Synthetic, De-Identified Football Players Covering Every Outfield Position
export const FOOTBALL_SQUAD = [
  {
    id: 'FB-01',
    codeName: 'Left Wing-Back · #11',
    position: 'FB',
    exactRole: 'Attacking Left Wing-Back (LWB)',
    foot: 'Left',
    age: 20,
    heightCm: 176,
    massKg: 70,
    tier: 'U-21 / First-Team Transition',
    formationPos: { x: 24, y: 15 },
    readinessFlag: 'Optimal',
    scoutVerdict: 'High-Priority Prospect · Exceeds U21 Wing-Back Speed & Progression Benchmarks',
    summary:
      'Explosive touchline runner with sub-1.70 s 10 m acceleration, relentless overlap volume, and sharp inward half-space carries. Strongest physical-to-tactical translation in the squad.',
    strengths: [
      '10 m acceleration (1.68 s) & 30 m speed (3.94 s) already inside Senior Pro Wing-Back corridor.',
      'High-speed running tolerance (940 m/match simulated) paired with clean 30-15 IFT (20.5 km/h).',
      'Progressive carry threat (+0.21 xT/90) stretching opposition back-four width.'
    ],
    developmentFlags: [
      'IMTP Relative Peak Force (39.6 N/kg) sits slightly below 42+ N/kg pro braking benchmark — prioritize heavy isometric / eccentric lower-body block.',
      'Monitor NordBord right-limb load after double-match weeks (current asymmetry 5.4%, balanced).'
    ],
    nordbord: { leftN: 392, rightN: 371, baselineLeftN: 358, baselineRightN: 342 },
    matchGPS: { totalDistanceKm: 11.9, hsrM: 940, sprintM: 315, accels: 48, decels: 54 },
    tacticalRadar: [
      { metric: 'Expected Threat', value: 89, posAvg: 58 },
      { metric: 'Prog. Carries', value: 92, posAvg: 56 },
      { metric: 'Box Crosses', value: 78, posAvg: 54 },
      { metric: 'Press Regains', value: 81, posAvg: 60 },
      { metric: '1v1 Defending', value: 74, posAvg: 62 },
      { metric: 'HSR Output', value: 88, posAvg: 59 }
    ],
    scoutingMetrics: {
      xTPer90: 0.21,
      progCarriesPer90: 4.8,
      progPassesPer90: 5.4,
      padjDefActions: 7.2,
      pressSuccessPct: 34.5,
      npXGPer90: 0.11,
      xAPer90: 0.24,
      obvPer90: 0.26
    },
    pitchProfile: {
      heatmap: [
        [1, 2, 3, 5, 5, 4],
        [1, 2, 4, 4, 3, 2],
        [0, 1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0, 0]
      ],
      carries: [
        { x1: 28, y1: 10, x2: 56, y2: 14, label: 'Touchline Break' },
        { x1: 48, y1: 15, x2: 74, y2: 24, label: 'Half-Space Drive' },
        { x1: 68, y1: 11, x2: 91, y2: 17, label: 'Byline Overlap' }
      ],
      passes: [
        { x1: 58, y1: 14, x2: 80, y2: 25, label: 'Line-Breaker' },
        { x1: 90, y1: 16, x2: 87, y2: 34, label: 'Cutback Assist' },
        { x1: 35, y1: 13, x2: 64, y2: 30, label: 'Diagonal Switch' }
      ],
      pressZones: [
        { x: 64, y: 14, r: 9, label: 'Touchline Trap' },
        { x: 46, y: 12, r: 7, label: 'Recovery Duel' },
        { x: 78, y: 19, r: 8, label: 'Counter-Press' }
      ],
      finalThird: [
        { x: 88, y: 31, size: 7, type: 'chance', label: 'Cutback xA 0.28' },
        { x: 84, y: 21, size: 6, type: 'shot', label: 'Half-Space Shot' },
        { x: 92, y: 16, size: 8, type: 'entry', label: 'Box Entry' }
      ]
    }
  },
  {
    id: 'CB-04',
    codeName: 'Ball-Playing CB · #4',
    position: 'CB',
    exactRole: 'Left Center-Back (LCB)',
    foot: 'Left',
    age: 23,
    heightCm: 186,
    massKg: 81,
    tier: 'Senior First-Team',
    formationPos: { x: 20, y: 40 },
    readinessFlag: 'Optimal',
    scoutVerdict: 'First-Team Starter Profile · Elite Force & Line-Breaking Build-Up',
    summary:
      'Composed high-line defender combining superior IMTP maximal force (45.2 N/kg), strong aerial CMJ (44.1 cm), and vertical line-breaking passes through Zone 14.',
    strengths: [
      'IMTP Peak Force (45.2 N/kg) and NordBord (438 N / 426 N) provide high structural resilience for duels & recovery sprints.',
      'CMJ (44.1 cm) places in upper Senior Pro CB corridor, underpinning 71% aerial duel efficiency.',
      'Breaks first pressing line reliably (6.9 progressive passes / 90).'
    ],
    developmentFlags: [
      '30 m top speed (4.12 s) is average for an ultra-high defensive line — pair with fast covering full-back.',
      'Maintain Yo-Yo IR1 above 2,050 m during fixture congestion.'
    ],
    nordbord: { leftN: 438, rightN: 426, baselineLeftN: 412, baselineRightN: 405 },
    matchGPS: { totalDistanceKm: 10.3, hsrM: 590, sprintM: 175, accels: 38, decels: 44 },
    tacticalRadar: [
      { metric: 'Prog. Passes', value: 88, posAvg: 55 },
      { metric: 'Aerial Win %', value: 85, posAvg: 60 },
      { metric: 'PAdj Intercep.', value: 82, posAvg: 58 },
      { metric: 'Defensive OBV', value: 84, posAvg: 57 },
      { metric: '10m Recovery', value: 79, posAvg: 56 },
      { metric: 'Ball Carry Out', value: 76, posAvg: 52 }
    ],
    scoutingMetrics: {
      xTPer90: 0.14,
      progCarriesPer90: 2.3,
      progPassesPer90: 6.9,
      padjDefActions: 9.4,
      pressSuccessPct: 38.2,
      npXGPer90: 0.06,
      xAPer90: 0.04,
      obvPer90: 0.22
    },
    pitchProfile: {
      heatmap: [
        [1, 2, 1, 0, 0, 0],
        [4, 5, 4, 2, 0, 0],
        [3, 4, 3, 1, 0, 0],
        [0, 1, 1, 0, 0, 0]
      ],
      carries: [
        { x1: 24, y1: 30, x2: 46, y2: 26, label: 'Step-In Carry' },
        { x1: 32, y1: 36, x2: 52, y2: 33, label: 'Press Bait' }
      ],
      passes: [
        { x1: 28, y1: 28, x2: 64, y2: 22, label: 'Line-Break L-HS' },
        { x1: 36, y1: 35, x2: 72, y2: 54, label: 'Diagonal Switch' },
        { x1: 42, y1: 29, x2: 76, y2: 34, label: 'Vertical Split' }
      ],
      pressZones: [
        { x: 44, y: 28, r: 10, label: 'Front-Foot Step' },
        { x: 26, y: 34, r: 9, label: 'Box Aerial Zone' },
        { x: 38, y: 18, r: 7, label: 'Wide Cover' }
      ],
      finalThird: [
        { x: 92, y: 32, size: 7, type: 'shot', label: 'Corner Header' }
      ]
    }
  },
  {
    id: 'CM-06',
    codeName: 'Box-to-Box Engine · #6',
    position: 'CM',
    exactRole: 'Deep-Lying / Box-to-Box Midfielder',
    foot: 'Right',
    age: 22,
    heightCm: 178,
    massKg: 73,
    tier: 'Senior First-Team',
    formationPos: { x: 48, y: 34 },
    readinessFlag: 'Optimal',
    scoutVerdict: 'Elite Engine · Top-Decile Intermittent Capacity & Press Resistance',
    summary:
      'High-volume central controller with elite Yo-Yo IR1 (2,480 m) and 30-15 IFT (21.0 km/h), sustaining pressing intensity across 90 minutes while linking build-up.',
    strengths: [
      'Yo-Yo IR1 (2,480 m) and 30-15 IFT (21.0 km/h) sit firmly in elite senior midfielder benchmarks.',
      'Match total distance (12.4 km) with 86% pass retention under high pressure.',
      'Sharp 505 COD (2.17 s; COD deficit 0.48 s) enables rapid 180° transitions.'
    ],
    developmentFlags: [
      'Explosive vertical jump (40.8 cm) is adequate for CM but secondary to repeat-sprint maintenance.',
      'Watch cumulative weekly strain during 3-match weeks (Monotony threshold > 1.8).'
    ],
    nordbord: { leftN: 386, rightN: 394, baselineLeftN: 368, baselineRightN: 372 },
    matchGPS: { totalDistanceKm: 12.4, hsrM: 870, sprintM: 225, accels: 56, decels: 61 },
    tacticalRadar: [
      { metric: 'Press Resist.', value: 90, posAvg: 57 },
      { metric: 'xG Buildup', value: 87, posAvg: 56 },
      { metric: 'PAdj Def Act.', value: 84, posAvg: 59 },
      { metric: 'Prog. Passes', value: 86, posAvg: 55 },
      { metric: 'Counter-Press', value: 89, posAvg: 58 },
      { metric: 'Yo-Yo Engine', value: 93, posAvg: 60 }
    ],
    scoutingMetrics: {
      xTPer90: 0.19,
      progCarriesPer90: 3.1,
      progPassesPer90: 8.6,
      padjDefActions: 10.8,
      pressSuccessPct: 39.4,
      npXGPer90: 0.12,
      xAPer90: 0.16,
      obvPer90: 0.25
    },
    pitchProfile: {
      heatmap: [
        [0, 1, 2, 2, 1, 0],
        [1, 3, 5, 5, 3, 1],
        [1, 3, 5, 5, 3, 1],
        [0, 1, 2, 2, 1, 0]
      ],
      carries: [
        { x1: 38, y1: 34, x2: 58, y2: 28, label: 'Press Escape' },
        { x1: 52, y1: 38, x2: 72, y2: 33, label: 'Zone 14 Surge' }
      ],
      passes: [
        { x1: 54, y1: 34, x2: 82, y2: 16, label: 'Switch to LWB' },
        { x1: 60, y1: 36, x2: 86, y2: 34, label: 'Through Ball' },
        { x1: 44, y1: 32, x2: 68, y2: 48, label: 'Half-Space Feed' }
      ],
      pressZones: [
        { x: 56, y: 32, r: 10, label: 'Central Screen' },
        { x: 66, y: 40, r: 9, label: '5s Regain Zone' },
        { x: 46, y: 26, r: 8, label: 'Transition Stop' }
      ],
      finalThird: [
        { x: 78, y: 34, size: 7, type: 'chance', label: 'Zone 14 Key Pass' },
        { x: 80, y: 28, size: 5, type: 'shot', label: 'Edge-Box Strike' }
      ]
    }
  },
  {
    id: 'W-07',
    codeName: 'Inverted Winger · #7',
    position: 'W',
    exactRole: 'Right Winger / Half-Space Creator',
    foot: 'Left',
    age: 21,
    heightCm: 174,
    massKg: 68,
    tier: 'Senior First-Team',
    formationPos: { x: 72, y: 54 },
    readinessFlag: 'Monitor',
    scoutVerdict: 'High-Ceiling Game-Breaker · Elite Speed & COD Deficit (Monitor Hamstring Load)',
    summary:
      'Electric wide forward posting fastest 30 m sprint (3.86 s) and lowest COD deficit (0.47 s) in the squad; generates top-tier box entries and xA from right half-space.',
    strengths: [
      '10 m (1.64 s), 30 m (3.86 s), and 505 COD (2.11 s) meet elite Pro Winger benchmarks.',
      'Highest match sprint distance (395 m) and 1v1 take-on success in final third.',
      'Superior explosive CMJ (45.8 cm) translating into rapid separation off standing starts.'
    ],
    developmentFlags: [
      'NordBord asymmetry currently 11.8% (L 382 N vs R 337 N) following congested match block — flag for eccentric unilateral top-up & MD-4 re-check.',
      'Transient ACWR elevation (1.38) after back-to-back 90 min fixtures; cap sprint volume on MD-3.'
    ],
    nordbord: { leftN: 382, rightN: 337, baselineLeftN: 374, baselineRightN: 356 },
    matchGPS: { totalDistanceKm: 12.1, hsrM: 1060, sprintM: 395, accels: 58, decels: 63 },
    tacticalRadar: [
      { metric: '1v1 Take-Ons', value: 93, posAvg: 55 },
      { metric: 'Box Entries', value: 91, posAvg: 54 },
      { metric: 'Expected Ast.', value: 86, posAvg: 56 },
      { metric: 'Offensive OBV', value: 90, posAvg: 55 },
      { metric: 'COD Agility', value: 92, posAvg: 58 },
      { metric: '30m Speed', value: 94, posAvg: 60 }
    ],
    scoutingMetrics: {
      xTPer90: 0.31,
      progCarriesPer90: 6.2,
      progPassesPer90: 4.1,
      padjDefActions: 4.3,
      pressSuccessPct: 29.8,
      npXGPer90: 0.34,
      xAPer90: 0.32,
      obvPer90: 0.36
    },
    pitchProfile: {
      heatmap: [
        [0, 0, 0, 0, 1, 1],
        [0, 0, 1, 2, 2, 2],
        [0, 1, 2, 4, 5, 4],
        [0, 1, 3, 5, 5, 4]
      ],
      carries: [
        { x1: 60, y1: 56, x2: 84, y2: 44, label: 'Inward Cut' },
        { x1: 54, y1: 60, x2: 88, y2: 55, label: 'Touchline Burn' },
        { x1: 72, y1: 48, x2: 89, y2: 38, label: 'Box Isolation' }
      ],
      passes: [
        { x1: 84, y1: 45, x2: 91, y2: 33, label: 'Far-Post Slip' },
        { x1: 88, y1: 54, x2: 86, y2: 36, label: 'Cutback' }
      ],
      pressZones: [
        { x: 74, y: 52, r: 8, label: 'High Press Arc' },
        { x: 64, y: 56, r: 7, label: 'Wide Trap' }
      ],
      finalThird: [
        { x: 86, y: 42, size: 8, type: 'shot', label: 'Curled Shot (0.18 xG)' },
        { x: 91, y: 38, size: 7, type: 'shot', label: 'Near-Post Drive' },
        { x: 89, y: 46, size: 8, type: 'entry', label: '1v1 Box Entry' }
      ]
    }
  },
  {
    id: 'ST-09',
    codeName: 'Pressing Forward · #9',
    position: 'ST',
    exactRole: 'Channel-Running Center Forward',
    foot: 'Right',
    age: 22,
    heightCm: 183,
    massKg: 78,
    tier: 'Senior First-Team',
    formationPos: { x: 84, y: 34 },
    readinessFlag: 'Optimal',
    scoutVerdict: 'Complete Pressing #9 · Elite 10 m Separation & Box Threat',
    summary:
      'Direct channel runner combining explosive 10 m burst (1.66 s), high aerial leap (46.2 cm), and strong npXG/90 generation (0.54) from runs behind center-backs.',
    strengths: [
      '10 m acceleration (1.66 s) and CMJ (46.2 cm) place firmly inside Senior Pro Striker benchmarks.',
      'Strong IMTP relative force (44.8 N/kg) supports physical hold-up play and pressing decelerations.',
      'High-value off-ball runs in behind creating 0.54 npXG/90.'
    ],
    developmentFlags: [
      'Intermittent endurance (Yo-Yo IR1 2,080 m) sits near lower Pro corridor — target +150 m in preseason to sustain late-match high press.'
    ],
    nordbord: { leftN: 424, rightN: 418, baselineLeftN: 398, baselineRightN: 392 },
    matchGPS: { totalDistanceKm: 10.6, hsrM: 810, sprintM: 320, accels: 49, decels: 52 },
    tacticalRadar: [
      { metric: 'npXG / 90', value: 90, posAvg: 57 },
      { metric: 'Runs In Behind', value: 88, posAvg: 55 },
      { metric: 'Box Aerials', value: 82, posAvg: 58 },
      { metric: 'Pressing Act.', value: 85, posAvg: 54 },
      { metric: 'Hold-Up %', value: 77, posAvg: 56 },
      { metric: '10m Burst', value: 91, posAvg: 59 }
    ],
    scoutingMetrics: {
      xTPer90: 0.16,
      progCarriesPer90: 2.7,
      progPassesPer90: 1.9,
      padjDefActions: 3.8,
      pressSuccessPct: 31.2,
      npXGPer90: 0.54,
      xAPer90: 0.14,
      obvPer90: 0.31
    },
    pitchProfile: {
      heatmap: [
        [0, 0, 0, 1, 2, 2],
        [0, 0, 1, 2, 4, 5],
        [0, 0, 1, 2, 4, 5],
        [0, 0, 0, 1, 2, 2]
      ],
      carries: [
        { x1: 68, y1: 26, x2: 88, y2: 29, label: 'Channel Burst' },
        { x1: 72, y1: 42, x2: 91, y2: 36, label: 'Diagonal Drive' }
      ],
      passes: [
        { x1: 74, y1: 34, x2: 84, y2: 46, label: 'Lay-Off to #7' },
        { x1: 78, y1: 30, x2: 88, y2: 18, label: 'Wide Release' }
      ],
      pressZones: [
        { x: 80, y: 34, r: 10, label: 'CB Split Press' },
        { x: 74, y: 24, r: 8, label: 'Shadow Cover' }
      ],
      finalThird: [
        { x: 91, y: 34, size: 9, type: 'shot', label: '6-Yard Tap (0.42 xG)' },
        { x: 88, y: 28, size: 7, type: 'shot', label: '1v1 Finish (0.29 xG)' },
        { x: 90, y: 39, size: 6, type: 'shot', label: 'Near-Post Run' }
      ]
    }
  },
  {
    id: 'FB-02',
    codeName: 'Inverted Right-Back · #2',
    position: 'FB',
    exactRole: 'Inverted Right Full-Back (RB)',
    foot: 'Right',
    age: 19,
    heightCm: 177,
    massKg: 71,
    tier: 'U-21 Academy Prospect',
    formationPos: { x: 24, y: 55 },
    readinessFlag: 'Watchlist',
    scoutVerdict: 'High-IQ Academy Prospect · Needs 30 m Max-Speed & Force Block',
    summary:
      'Technically composed inverted full-back stepping cleanly into double pivot; strong intermittent engine (30-15 IFT 20.0 km/h) but currently below Senior Pro top-speed threshold.',
    strengths: [
      'Clean build-up progression (6.2 progressive passes/90) and low turnover rate under pressure.',
      'Consistent upward CMJ trajectory (+2.8 cm across 10-week preseason block).'
    ],
    developmentFlags: [
      '30 m Sprint (4.11 s) and 10 m Sprint (1.74 s) sit in Academy corridor — require dedicated max-velocity & horizontal force-velocity profiling before senior transition.',
      'Ankle dorsiflexion asymmetry (11.2%) monitored alongside deceleration mechanics.'
    ],
    nordbord: { leftN: 328, rightN: 349, baselineLeftN: 304, baselineRightN: 318 },
    matchGPS: { totalDistanceKm: 11.4, hsrM: 760, sprintM: 220, accels: 44, decels: 49 },
    tacticalRadar: [
      { metric: 'Expected Threat', value: 74, posAvg: 58 },
      { metric: 'Prog. Carries', value: 68, posAvg: 56 },
      { metric: 'Box Crosses', value: 62, posAvg: 54 },
      { metric: 'Press Regains', value: 80, posAvg: 60 },
      { metric: '1v1 Defending', value: 78, posAvg: 62 },
      { metric: 'HSR Output', value: 66, posAvg: 59 }
    ],
    scoutingMetrics: {
      xTPer90: 0.15,
      progCarriesPer90: 2.9,
      progPassesPer90: 6.2,
      padjDefActions: 8.1,
      pressSuccessPct: 36.1,
      npXGPer90: 0.05,
      xAPer90: 0.12,
      obvPer90: 0.18
    },
    pitchProfile: {
      heatmap: [
        [0, 0, 0, 0, 0, 0],
        [0, 1, 2, 1, 0, 0],
        [1, 3, 4, 4, 2, 0],
        [2, 4, 5, 3, 2, 1]
      ],
      carries: [
        { x1: 30, y1: 56, x2: 52, y2: 45, label: 'Invert to Pivot' },
        { x1: 48, y1: 46, x2: 66, y2: 42, label: 'Midfield Drive' }
      ],
      passes: [
        { x1: 50, y1: 44, x2: 74, y2: 56, label: 'Isolate Winger #7' },
        { x1: 46, y1: 46, x2: 76, y2: 30, label: 'Vertical Line-Break' }
      ],
      pressZones: [
        { x: 52, y: 48, r: 9, label: 'Rest-Defense Stop' },
        { x: 34, y: 54, r: 8, label: 'Back-Post Cover' }
      ],
      finalThird: [
        { x: 76, y: 48, size: 6, type: 'chance', label: 'Half-Space Cross' }
      ]
    }
  }
];

// Canonical Football Longitudinal Testing Dataset (date, athlete_id, test, value, unit)
export const INITIAL_FOOTBALL_TESTS = [
  // FB-01 (Left Wing-Back)
  { date: '2026-10-16', athlete_id: 'FB-01', test: '10 m Sprint', value: 1.75, unit: 's' },
  { date: '2026-10-30', athlete_id: 'FB-01', test: '10 m Sprint', value: 1.73, unit: 's' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: '10 m Sprint', value: 1.71, unit: 's' },
  { date: '2026-11-27', athlete_id: 'FB-01', test: '10 m Sprint', value: 1.70, unit: 's' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: '10 m Sprint', value: 1.68, unit: 's' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: '30 m Sprint', value: 4.06, unit: 's' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: '30 m Sprint', value: 3.99, unit: 's' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: '30 m Sprint', value: 3.94, unit: 's' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: '505 COD', value: 2.24, unit: 's' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: '505 COD', value: 2.20, unit: 's' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: '505 COD', value: 2.17, unit: 's' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: 'Countermovement Jump', value: 40.2, unit: 'cm' },
  { date: '2026-10-30', athlete_id: 'FB-01', test: 'Countermovement Jump', value: 41.0, unit: 'cm' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: 'Countermovement Jump', value: 42.1, unit: 'cm' },
  { date: '2026-11-27', athlete_id: 'FB-01', test: 'Countermovement Jump', value: 41.7, unit: 'cm' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: 'Countermovement Jump', value: 43.4, unit: 'cm' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: 'IMTP Peak Force', value: 36.8, unit: 'N/kg' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: 'IMTP Peak Force', value: 38.3, unit: 'N/kg' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: 'IMTP Peak Force', value: 39.6, unit: 'N/kg' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: 'Yo-Yo IR1', value: 2040, unit: 'm' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: 'Yo-Yo IR1', value: 2180, unit: 'm' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: 'Yo-Yo IR1', value: 2280, unit: 'm' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: '30-15 IFT', value: 19.5, unit: 'km/h' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: '30-15 IFT', value: 20.5, unit: 'km/h' },

  { date: '2026-10-16', athlete_id: 'FB-01', test: 'NordBord Peak Force', value: 350, unit: 'N' },
  { date: '2026-11-13', athlete_id: 'FB-01', test: 'NordBord Peak Force', value: 368, unit: 'N' },
  { date: '2026-12-11', athlete_id: 'FB-01', test: 'NordBord Peak Force', value: 382, unit: 'N' },

  // CB-04 (Center-Back)
  { date: '2026-10-16', athlete_id: 'CB-04', test: '10 m Sprint', value: 1.78, unit: 's' },
  { date: '2026-11-13', athlete_id: 'CB-04', test: '10 m Sprint', value: 1.75, unit: 's' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: '10 m Sprint', value: 1.73, unit: 's' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: '30 m Sprint', value: 4.18, unit: 's' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: '30 m Sprint', value: 4.12, unit: 's' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: '505 COD', value: 2.31, unit: 's' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: '505 COD', value: 2.26, unit: 's' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: 'Countermovement Jump', value: 42.0, unit: 'cm' },
  { date: '2026-11-13', athlete_id: 'CB-04', test: 'Countermovement Jump', value: 43.2, unit: 'cm' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: 'Countermovement Jump', value: 44.1, unit: 'cm' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: 'IMTP Peak Force', value: 42.4, unit: 'N/kg' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: 'IMTP Peak Force', value: 45.2, unit: 'N/kg' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: 'Yo-Yo IR1', value: 1960, unit: 'm' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: 'Yo-Yo IR1', value: 2080, unit: 'm' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: '30-15 IFT', value: 19.0, unit: 'km/h' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: '30-15 IFT', value: 19.5, unit: 'km/h' },
  { date: '2026-10-16', athlete_id: 'CB-04', test: 'NordBord Peak Force', value: 408, unit: 'N' },
  { date: '2026-12-11', athlete_id: 'CB-04', test: 'NordBord Peak Force', value: 432, unit: 'N' },

  // CM-06 (Central Midfielder)
  { date: '2026-10-16', athlete_id: 'CM-06', test: '10 m Sprint', value: 1.73, unit: 's' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: '10 m Sprint', value: 1.69, unit: 's' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: '30 m Sprint', value: 4.05, unit: 's' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: '30 m Sprint', value: 3.99, unit: 's' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: '505 COD', value: 2.22, unit: 's' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: '505 COD', value: 2.17, unit: 's' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: 'Countermovement Jump', value: 39.2, unit: 'cm' },
  { date: '2026-11-13', athlete_id: 'CM-06', test: 'Countermovement Jump', value: 40.0, unit: 'cm' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: 'Countermovement Jump', value: 40.8, unit: 'cm' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: 'IMTP Peak Force', value: 40.1, unit: 'N/kg' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: 'IMTP Peak Force', value: 42.3, unit: 'N/kg' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: 'Yo-Yo IR1', value: 2320, unit: 'm' },
  { date: '2026-11-13', athlete_id: 'CM-06', test: 'Yo-Yo IR1', value: 2400, unit: 'm' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: 'Yo-Yo IR1', value: 2480, unit: 'm' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: '30-15 IFT', value: 20.5, unit: 'km/h' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: '30-15 IFT', value: 21.0, unit: 'km/h' },
  { date: '2026-10-16', athlete_id: 'CM-06', test: 'NordBord Peak Force', value: 370, unit: 'N' },
  { date: '2026-12-11', athlete_id: 'CM-06', test: 'NordBord Peak Force', value: 390, unit: 'N' },

  // W-07 (Winger)
  { date: '2026-10-16', athlete_id: 'W-07', test: '10 m Sprint', value: 1.67, unit: 's' },
  { date: '2026-11-13', athlete_id: 'W-07', test: '10 m Sprint', value: 1.65, unit: 's' },
  { date: '2026-12-11', athlete_id: 'W-07', test: '10 m Sprint', value: 1.64, unit: 's' },
  { date: '2026-10-16', athlete_id: 'W-07', test: '30 m Sprint', value: 3.92, unit: 's' },
  { date: '2026-12-11', athlete_id: 'W-07', test: '30 m Sprint', value: 3.86, unit: 's' },
  { date: '2026-10-16', athlete_id: 'W-07', test: '505 COD', value: 2.15, unit: 's' },
  { date: '2026-12-11', athlete_id: 'W-07', test: '505 COD', value: 2.11, unit: 's' },
  { date: '2026-10-16', athlete_id: 'W-07', test: 'Countermovement Jump', value: 44.2, unit: 'cm' },
  { date: '2026-11-13', athlete_id: 'W-07', test: 'Countermovement Jump', value: 46.1, unit: 'cm' },
  { date: '2026-11-27', athlete_id: 'W-07', test: 'Countermovement Jump', value: 44.5, unit: 'cm' },
  { date: '2026-12-11', athlete_id: 'W-07', test: 'Countermovement Jump', value: 45.8, unit: 'cm' },
  { date: '2026-10-16', athlete_id: 'W-07', test: 'IMTP Peak Force', value: 40.5, unit: 'N/kg' },
  { date: '2026-12-11', athlete_id: 'W-07', test: 'IMTP Peak Force', value: 42.1, unit: 'N/kg' },
  { date: '2026-10-16', athlete_id: 'W-07', test: 'Yo-Yo IR1', value: 2160, unit: 'm' },
  { date: '2026-12-11', athlete_id: 'W-07', test: 'Yo-Yo IR1', value: 2240, unit: 'm' },
  { date: '2026-10-16', athlete_id: 'W-07', test: '30-15 IFT', value: 20.0, unit: 'km/h' },
  { date: '2026-12-11', athlete_id: 'W-07', test: '30-15 IFT', value: 20.5, unit: 'km/h' },
  { date: '2026-10-16', athlete_id: 'W-07', test: 'NordBord Peak Force', value: 365, unit: 'N' },
  { date: '2026-12-11', athlete_id: 'W-07', test: 'NordBord Peak Force', value: 360, unit: 'N' },

  // ST-09 (Striker)
  { date: '2026-10-16', athlete_id: 'ST-09', test: '10 m Sprint', value: 1.71, unit: 's' },
  { date: '2026-11-13', athlete_id: 'ST-09', test: '10 m Sprint', value: 1.68, unit: 's' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: '10 m Sprint', value: 1.66, unit: 's' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: '30 m Sprint', value: 3.98, unit: 's' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: '30 m Sprint', value: 3.92, unit: 's' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: '505 COD', value: 2.22, unit: 's' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: '505 COD', value: 2.18, unit: 's' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: 'Countermovement Jump', value: 44.0, unit: 'cm' },
  { date: '2026-11-13', athlete_id: 'ST-09', test: 'Countermovement Jump', value: 45.3, unit: 'cm' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: 'Countermovement Jump', value: 46.2, unit: 'cm' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: 'IMTP Peak Force', value: 42.6, unit: 'N/kg' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: 'IMTP Peak Force', value: 44.8, unit: 'N/kg' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: 'Yo-Yo IR1', value: 1980, unit: 'm' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: 'Yo-Yo IR1', value: 2080, unit: 'm' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: '30-15 IFT', value: 19.5, unit: 'km/h' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: '30-15 IFT', value: 20.0, unit: 'km/h' },
  { date: '2026-10-16', athlete_id: 'ST-09', test: 'NordBord Peak Force', value: 395, unit: 'N' },
  { date: '2026-12-11', athlete_id: 'ST-09', test: 'NordBord Peak Force', value: 421, unit: 'N' },

  // FB-02 (Academy Inverted Right-Back)
  { date: '2026-10-16', athlete_id: 'FB-02', test: '10 m Sprint', value: 1.79, unit: 's' },
  { date: '2026-11-13', athlete_id: 'FB-02', test: '10 m Sprint', value: 1.76, unit: 's' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: '10 m Sprint', value: 1.74, unit: 's' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: '30 m Sprint', value: 4.18, unit: 's' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: '30 m Sprint', value: 4.11, unit: 's' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: '505 COD', value: 2.30, unit: 's' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: '505 COD', value: 2.25, unit: 's' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: 'Countermovement Jump', value: 36.4, unit: 'cm' },
  { date: '2026-11-13', athlete_id: 'FB-02', test: 'Countermovement Jump', value: 37.9, unit: 'cm' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: 'Countermovement Jump', value: 39.2, unit: 'cm' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: 'IMTP Peak Force', value: 34.5, unit: 'N/kg' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: 'IMTP Peak Force', value: 36.8, unit: 'N/kg' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: 'Yo-Yo IR1', value: 1960, unit: 'm' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: 'Yo-Yo IR1', value: 2120, unit: 'm' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: '30-15 IFT', value: 19.5, unit: 'km/h' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: '30-15 IFT', value: 20.0, unit: 'km/h' },
  { date: '2026-10-16', athlete_id: 'FB-02', test: 'NordBord Peak Force', value: 311, unit: 'N' },
  { date: '2026-12-11', athlete_id: 'FB-02', test: 'NordBord Peak Force', value: 339, unit: 'N' }
];

// Football Matchday Microcycle Load (MD-4 -> MD -> MD+2)
export const FOOTBALL_WORKLOAD = {
  'FB-01': [
    { day: 'W1 MD-4', mdTag: 'MD-4', type: 'Strength + Small-Sided', duration: 75, rpe: 6.5, wellness: 4.3, hsrM: 380 },
    { day: 'W1 MD-3', mdTag: 'MD-3', type: 'Extensive Tactical (Large Pitch)', duration: 90, rpe: 7.5, wellness: 4.1, hsrM: 760 },
    { day: 'W1 MD-2', mdTag: 'MD-2', type: 'Speed Primer + Mobility', duration: 55, rpe: 4.5, wellness: 4.3, hsrM: 290 },
    { day: 'W1 MD-1', mdTag: 'MD-1', type: 'Set Pieces + Activation', duration: 45, rpe: 3.5, wellness: 4.5, hsrM: 140 },
    { day: 'W1 MD', mdTag: 'MD', type: 'League Match (90 min)', duration: 94, rpe: 8.5, wellness: 4.4, hsrM: 920 },
    { day: 'W1 MD+1', mdTag: 'MD+1', type: 'Recovery Flush / Cold', duration: 30, rpe: 2.0, wellness: 3.8, hsrM: 40 },
    { day: 'W1 MD+2', mdTag: 'MD+2', type: 'Day Off', duration: 0, rpe: 0, wellness: 4.1, hsrM: 0 },

    { day: 'W2 MD-4', mdTag: 'MD-4', type: 'NordBord + Strength + SSG', duration: 80, rpe: 7.0, wellness: 4.2, hsrM: 420 },
    { day: 'W2 MD-3', mdTag: 'MD-3', type: '11v11 High-Speed Overload', duration: 92, rpe: 7.8, wellness: 4.0, hsrM: 810 },
    { day: 'W2 MD-2', mdTag: 'MD-2', type: 'Max Velocity Exposure', duration: 55, rpe: 4.5, wellness: 4.2, hsrM: 310 },
    { day: 'W2 MD-1', mdTag: 'MD-1', type: 'Tactical Walk + Rondos', duration: 45, rpe: 3.5, wellness: 4.5, hsrM: 120 },
    { day: 'W2 MD', mdTag: 'MD', type: 'League Match (90 min)', duration: 95, rpe: 8.5, wellness: 4.4, hsrM: 960 },
    { day: 'W2 MD+1', mdTag: 'MD+1', type: 'Recovery Mobility', duration: 35, rpe: 2.5, wellness: 3.7, hsrM: 50 },
    { day: 'W2 MD+2', mdTag: 'MD+2', type: 'Day Off', duration: 0, rpe: 0, wellness: 4.2, hsrM: 0 },

    { day: 'W3 MD-4', mdTag: 'MD-4', type: 'Lower Strength + 5v5', duration: 75, rpe: 6.5, wellness: 4.3, hsrM: 390 },
    { day: 'W3 MD-3', mdTag: 'MD-3', type: 'Transition & Overlap Block', duration: 88, rpe: 7.5, wellness: 4.2, hsrM: 790 },
    { day: 'W3 MD-2', mdTag: 'MD-2', type: 'Assisted Stretch + Speed', duration: 50, rpe: 4.0, wellness: 4.5, hsrM: 260 },
    { day: 'W3 MD-1', mdTag: 'MD-1', type: 'MD-1 Activation', duration: 45, rpe: 3.5, wellness: 4.6, hsrM: 130 },
    { day: 'W3 MD', mdTag: 'MD', type: 'League Match (86 min)', duration: 86, rpe: 8.0, wellness: 4.5, hsrM: 940 },
    { day: 'W3 MD+1', mdTag: 'MD+1', type: 'Recovery Bike + Stretch', duration: 30, rpe: 2.0, wellness: 4.0, hsrM: 0 },
    { day: 'W3 MD+2', mdTag: 'MD+2', type: 'Day Off', duration: 0, rpe: 0, wellness: 4.3, hsrM: 0 }
  ],
  'W-07': [
    { day: 'W1 MD-4', mdTag: 'MD-4', type: 'Strength + SSG', duration: 75, rpe: 6.5, wellness: 4.2, hsrM: 460 },
    { day: 'W1 MD-3', mdTag: 'MD-3', type: 'Extensive Wing Patterns', duration: 85, rpe: 7.5, wellness: 4.0, hsrM: 820 },
    { day: 'W1 MD-2', mdTag: 'MD-2', type: 'Speed Primer', duration: 50, rpe: 4.5, wellness: 4.2, hsrM: 320 },
    { day: 'W1 MD-1', mdTag: 'MD-1', type: 'Set Pieces', duration: 45, rpe: 3.5, wellness: 4.4, hsrM: 150 },
    { day: 'W1 MD', mdTag: 'MD', type: 'League Match (90 min)', duration: 92, rpe: 8.5, wellness: 4.2, hsrM: 1040 },
    { day: 'W1 MD+1', mdTag: 'MD+1', type: 'Recovery', duration: 30, rpe: 2.5, wellness: 3.6, hsrM: 40 },
    { day: 'W1 MD+2', mdTag: 'MD+2', type: 'Light Tactical (Cup Prep)', duration: 55, rpe: 5.0, wellness: 3.7, hsrM: 310 },

    { day: 'W2 MD', mdTag: 'MD', type: 'Midweek Cup Match (90m)', duration: 94, rpe: 9.0, wellness: 3.3, hsrM: 1120 },
    { day: 'W2 MD+1', mdTag: 'MD+1', type: 'Recovery Flush', duration: 35, rpe: 2.5, wellness: 3.1, hsrM: 30 },
    { day: 'W2 MD-2', mdTag: 'MD-2', type: 'Tactical Pressing', duration: 75, rpe: 7.0, wellness: 3.2, hsrM: 610 },
    { day: 'W2 MD-1', mdTag: 'MD-1', type: 'Activation', duration: 45, rpe: 4.0, wellness: 3.4, hsrM: 190 },
    { day: 'W2 MD', mdTag: 'MD', type: 'League Match (90 min)', duration: 95, rpe: 9.0, wellness: 3.0, hsrM: 1090 },
    { day: 'W2 MD+1', mdTag: 'MD+1', type: 'Off / Ice + Mobility', duration: 25, rpe: 2.0, wellness: 2.9, hsrM: 0 },
    { day: 'W2 MD+2', mdTag: 'MD+2', type: 'Day Off (Deload)', duration: 0, rpe: 0, wellness: 3.5, hsrM: 0 },

    { day: 'W3 MD-4', mdTag: 'MD-4', type: 'Eccentric Hamstring + Tech', duration: 65, rpe: 5.5, wellness: 3.9, hsrM: 340 },
    { day: 'W3 MD-3', mdTag: 'MD-3', type: 'Capped HSR Tactical', duration: 75, rpe: 6.5, wellness: 4.1, hsrM: 640 },
    { day: 'W3 MD-2', mdTag: 'MD-2', type: 'Assisted Mobility', duration: 45, rpe: 3.0, wellness: 4.3, hsrM: 180 },
    { day: 'W3 MD-1', mdTag: 'MD-1', type: 'MD-1 Primer', duration: 45, rpe: 3.5, wellness: 4.4, hsrM: 140 },
    { day: 'W3 MD', mdTag: 'MD', type: 'League Match (78 min)', duration: 78, rpe: 8.0, wellness: 4.3, hsrM: 990 },
    { day: 'W3 MD+1', mdTag: 'MD+1', type: 'Recovery Flush', duration: 30, rpe: 2.0, wellness: 4.0, hsrM: 0 },
    { day: 'W3 MD+2', mdTag: 'MD+2', type: 'Day Off', duration: 0, rpe: 0, wellness: 4.2, hsrM: 0 }
  ]
};

export const FOOTBALL_MOBILITY_SCREEN = {
  'FB-01': [
    { id: 'wblt', name: 'Ankle Dorsiflexion (WBLT)', unit: 'cm', bilateral: true, baseL: 10.4, baseR: 11.2, curL: 11.7, curR: 12.1, benchmark: 11.0, protocol: 'Knee-to-wall distance; key for cutting deceleration & hamstring load sharing.' },
    { id: 'hip_ir', name: 'Hip Internal Rotation (90°)', unit: 'deg', bilateral: true, baseL: 34, baseR: 37, curL: 38, curR: 39, benchmark: 35, protocol: 'Prone / seated inclinometer screen; protects groin & pelvic rotation during crosses.' },
    { id: 'sit_reach', name: 'Sit & Reach (Posterior Chain)', unit: 'cm', bilateral: false, base: 26.5, cur: 31.8, benchmark: 30.0, protocol: 'Standardized box, 2 s hold, best of 3 trials.' },
    { id: 'thoracic', name: 'Seated Thoracic Rotation', unit: 'deg', bilateral: true, baseL: 48, baseR: 51, curL: 54, curR: 55, benchmark: 50, protocol: 'Dowel + inclinometer; supports scanning & contralateral arm drive at max sprint.' }
  ],
  'W-07': [
    { id: 'wblt', name: 'Ankle Dorsiflexion (WBLT)', unit: 'cm', bilateral: true, baseL: 10.8, baseR: 9.6, curL: 11.3, curR: 10.4, benchmark: 11.0, protocol: 'Monitor plant-foot dorsiflexion for sharp 180° inward cuts.' },
    { id: 'hip_ir', name: 'Hip Internal Rotation (90°)', unit: 'deg', bilateral: true, baseL: 36, baseR: 31, curL: 37, curR: 34, benchmark: 35, protocol: 'Track L/R symmetry after high-volume change-of-direction fixtures.' },
    { id: 'sit_reach', name: 'Sit & Reach (Posterior Chain)', unit: 'cm', bilateral: false, base: 28.0, cur: 30.4, benchmark: 30.0, protocol: 'Non-diagnostic posterior chain extensibility check.' },
    { id: 'thoracic', name: 'Seated Thoracic Rotation', unit: 'deg', bilateral: true, baseL: 50, baseR: 52, curL: 53, curR: 54, benchmark: 50, protocol: 'Supports upper-body decoupling in 1v1 feints.' }
  ]
};

export const STOP_REFERRAL_CRITERIA = [
  'Sharp posterior thigh/groin pulling, joint pinching, or radiating pain during NordBord or ROM screening.',
  'Acute swelling, joint locking, instability, or neurological symptoms (numbness/tingling).',
  'Sudden interlimb force asymmetry jump (> 15%) accompanied by localized tenderness — hold max-velocity exposure and refer to club physiotherapist/physician.',
  'All screening metrics are non-diagnostic coaching & load-management indicators.'
];

export const OFFICIAL_REFERENCES = [
  {
    source: 'Hudl StatsBomb Open Data (UEFA Euro 2024)',
    topic: 'Official public event-stream dataset (competition_id=55, season_id=282 · 51 matches · 187,924 events · 166 players ≥270 min) powering the Player Scouting Lab.',
    url: 'https://github.com/statsbomb/open-data'
  },
  {
    source: 'FIFA Training Centre',
    topic: 'Match Physical Demands by Position (Total Distance, HSR >20 km/h, Sprint >25 km/h, In/Out-of-Possession Split).',
    url: 'https://www.fifatrainingcentre.com/'
  },
  {
    source: 'Di Salvo et al. (2007); Rampinini et al. (2007); Bradley et al. (2009)',
    topic: 'Foundational computerised positional match-running benchmarks (IJSM & Journal of Sports Sciences, PubMed).',
    url: 'https://pubmed.ncbi.nlm.nih.gov/'
  },
  {
    source: 'Haugen et al. (2014); Lockie et al.; Turner et al. (2019)',
    topic: 'Professional & academy 10 m / 30 m sprint, CMJ height, and force-plate kinetic T-score profiling (PubMed).',
    url: 'https://pubmed.ncbi.nlm.nih.gov/'
  },
  {
    source: 'Bangsbo et al. (2008); Buchheit (2008, 2010)',
    topic: 'Yo-Yo IR1 & 30-15 Intermittent Fitness Test (V_IFT) positional benchmarks and HIIT prescription (IJSPP / PubMed).',
    url: 'https://martin-buchheit.net/'
  },
  {
    source: 'Opar et al. (2015); Timmins et al. (2016)',
    topic: 'NordBord eccentric knee-flexor force (300–450+ N) & longitudinal interlimb asymmetry monitoring in pro football.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/'
  },
  {
    source: 'Nimphius et al. (2016); Comfort et al. (2019)',
    topic: '505 Change-of-Direction Deficit (505 − 10 m) & IMTP Relative Peak Force (~45+ N/kg) braking standards.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/'
  },
  {
    source: 'Karun Singh Expected Threat (xT) & Opta / StatsBomb Definitions',
    topic: '12×8 Expected Threat spatial transition grid, Progressive Passes/Carries, npXG, xA, and Press Resistance.',
    url: 'https://karun.in/blog/expected-threat.html'
  }
];

export const CANDIDATE_PROFILE = {
  name: 'Fadhil Afif, S.Or.',
  title: 'Applied Sports Scientist & Strength & Conditioning Coach',
  subtitle: 'B.Sc. in Sport Physical Coaching (S.Or., GPA 3.90/4.00) · IISMA University of Twente · Athlete Testing, Mobility Systems & Sports Analytics (Python)',
  email: 'afif7145@gmail.com',
  linkedin: 'https://linkedin.com/in/fadhil-afif',
  summary:
    'Applied Sports Scientist, Strength & Conditioning Coach, and former PON XX Papua national rowing athlete bridging floor coaching with evidence-based athlete testing, mobility systems, and applied sports analytics.',
  highlights: [
    { label: 'Sport Physical Coaching', value: 'GPA 3.90', sub: 'B.Sc. (S.Or.) · UPI' },
    { label: 'IISMA Exchange (NL)', value: 'U. of Twente', sub: '30 ECTS · GIS & Python' },
    { label: 'National Coaching Staff', value: 'Silver Medal', sub: 'KONI West Java PELATDA' },
    { label: 'Applied Sports Systems', value: 'Open-Source', sub: 'Testing · Mobility · Scouting' }
  ],
  experience: [
    {
      role: 'Assisted Stretching & Mobility Trainer (Founding Trainer)',
      org: 'StretchKu (PT StretchKu Gerak Lentur) · Jakarta',
      period: 'Oct 2026 – Present',
      points: [
        'Authored standardized Full-Body Assisted Stretching protocols, bilateral before/after mobility tracking (Apley Scratch, Sit-and-Reach), and non-diagnostic clinical stop-and-referral SOPs.'
      ]
    },
    {
      role: 'Personal Trainer',
      org: 'FIT HUB (PT Jaya Digital Properti) · Jakarta & Bandung',
      period: 'Sep 2023 – May 2026',
      points: [
        'Top 3 Personal Trainers Nationally for Session Conduct (Aug 2024) & Best Selling PT (Jun 2025) across up to 285 coaching hours/month; documented a 10-month single-client Tanita BIA recomposition case study (-16.4 kg / -17.2% BW, -11.5 percentage points body fat, 99.9% lean mass retention).'
      ]
    },
    {
      role: 'Strength & Conditioning Coach',
      org: 'XGC Elite Basketball · Bandung',
      period: 'May 2023 – Aug 2023',
      points: [
        'Administered standardized general physical parameter (TPU) testing batteries and LTAD-aligned strength, agility, endurance, and injury-prevention curricula across four youth cohorts (U-11, U-13, U-14, U-18) for Indonesian Basketball Association (PERBASI) Cup preparation.'
      ]
    },
    {
      role: 'Strength & Conditioning Assistant Coach',
      org: 'National Sports Committee of Indonesia (KONI) – West Java',
      period: 'Aug 2022 – Dec 2022',
      points: [
        'Assessed competitive athlete fitness baselines, monitored conditioning readiness, and supported periodization and load adjustments for West Java Regional Training Center (PELATDA) rowing and shooting squads, contributing to a Silver Medal finish.'
      ]
    },
    {
      role: 'Rowing Athlete (Bandung & West Java / PELATDA)',
      org: 'Indonesian Rowing and Canoeing Association (PODSI)',
      period: 'Jan 2020 – Dec 2022',
      points: [
        'Represented West Java at the 20th Indonesian National Games (PON XX Papua), training under national-level conditioning, nutrition, and recovery standards.'
      ]
    }
  ]
};
