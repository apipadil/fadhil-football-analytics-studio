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
    page: 'bg-[#EFECE4] text-[#0F172A]',
    rail: 'bg-[#E5E0D5] border-[#C9C2B3]',
    surface: 'bg-[#FFFFFF] border-[#CFC9BC] shadow-[0_1px_3px_rgba(15,23,42,0.06)]',
    surfaceElevated: 'bg-[#FFFDF9] border-[#B8B0A0] shadow-[0_2px_6px_rgba(15,23,42,0.08)]',
    surfaceSubtle: 'bg-[#F6F3EC] border-[#D8D2C5]',
    muted: 'text-[#4B5563]',
    mutedStrong: 'text-[#1E293B]',
    input:
      'bg-[#FFFFFF] border-[#C2BBAE] text-[#0F172A] placeholder:text-[#6B7280] focus:border-[#E11D48]',
    hover: 'hover:bg-[#EAE5DA]',
    accentHex: '#E11D48',
    compareHex: '#0F62FE',
    positiveHex: '#059669',
    goldText: 'text-[#BE123C]',
    goldBg: 'bg-[#FFF1F2] border-[#FDA4AF] text-[#BE123C]',
    goldButton: 'bg-[#E11D48] hover:bg-[#BE123C] text-[#FFFFFF] border-[#E11D48] shadow-xs',
    tag: 'bg-[#F6F3EC] border-[#CFC9BC] text-[#334155]',
    divider: 'border-[#D8D2C5]',
    gridStroke: 'rgba(15,23,42,0.09)',
    tickColor: '#4B5563',
    tooltipBg: '#FFFFFF',
    tooltipBorder: '#C2BBAE'
  };
}

export const GITHUB_REPO_URL = 'https://github.com/apipadil/fadhil-football-analytics-studio';

export const DATA_PROVENANCE_NOTICE =
  '100% Real-Data Policy (Zero Dummy / Zero Simulated / Zero Fallback Benchmarks): (1) Tactical & Matchday Event Analytics use real public event data from Hudl StatsBomb Open Data (UEFA Euro 2024 · 51 matches · 187,924 events · 166 qualified outfield players ≥270 min). (2) Physical & Off-Ball Tracking uses real broadcast optical tracking aggregates from SkillCorner Open Data (Australia A-League Men 2024/25 · 406 player-role profiles). (3) Physical Testing & NordBord Lab modules display strictly user-imported CSV/JSON or locally logged athlete measurements—never generated or mocked numbers.';

export const FOOTBALL_TEST_CATALOG = {
  '10 m Sprint|s': {
    test: '10 m Sprint',
    unit: 's',
    category: 'Speed & Acceleration',
    polarity: 'lower',
    typicalError: 0.03,
    protocol: 'Dual-beam photocell gates at 0 m and 10 m; 0.5 m staggered standing start on match-grade turf; best of 2 trials (3 min rest).',
    decisionLimit: 'Lower time indicates faster first-step acceleration. Surface moisture, boot studs, and wind affect cross-session comparisons.',
    citation: 'Sports Medicine / Sprint Profiling Literature (PubMed)'
  },
  '30 m Sprint|s': {
    test: '30 m Sprint',
    unit: 's',
    category: 'Speed & Acceleration',
    polarity: 'lower',
    typicalError: 0.05,
    protocol: 'Photocell gates at 0 m, 10 m, and 30 m to separate initial acceleration from maximal velocity exposure; 2 trials with 4 min rest.',
    decisionLimit: 'Inspect 10–30 m flying split alongside total 30 m time before prescribing max-velocity drills.',
    citation: 'Haugen et al. (2014) — Sprint Profiling (PubMed)'
  },
  '505 COD|s': {
    test: '505 COD',
    unit: 's',
    category: 'Change of Direction',
    polarity: 'lower',
    typicalError: 0.04,
    protocol: '10 m approach + 5 m timed entry, 180° plant-and-turn, 5 m exit through single timing gate (L & R plant legs).',
    decisionLimit: 'Raw 505 time is confounded by linear speed — compute COD Deficit (505 − 10 m Sprint) per Nimphius et al.',
    citation: 'Nimphius et al. (2016) — COD Deficit Concept (JSCR)'
  },
  'Countermovement Jump|cm': {
    test: 'Countermovement Jump',
    unit: 'cm',
    category: 'Neuromuscular Power',
    polarity: 'higher',
    typicalError: 1.1,
    protocol: 'Hands fixed on hips, self-selected depth on dual force plate after standardized RAMP warm-up; best of 3 maximal jumps.',
    decisionLimit: 'Single-day drop > 1.5× TE on MD+2 indicates residual neuromuscular fatigue rather than chronic power loss.',
    citation: 'Neuromuscular Profiling Literature (Sports Medicine)'
  },
  'IMTP Peak Force|N/kg': {
    test: 'IMTP Peak Force',
    unit: 'N/kg',
    category: 'Maximal Force',
    polarity: 'higher',
    typicalError: 1.5,
    protocol: 'Isometric Mid-Thigh Pull at 125–145° knee angle on force plate; 2 × 3 s maximal pulls normalized to body mass.',
    decisionLimit: 'Verify stable pre-tension (< 50 N) across sessions before interpreting longitudinal changes.',
    citation: 'Comfort et al. (2019) — IMTP Standardization (PubMed)'
  },
  'Yo-Yo IR1|m': {
    test: 'Yo-Yo IR1',
    unit: 'm',
    category: 'Intermittent Conditioning',
    polarity: 'higher',
    typicalError: 110,
    protocol: '2 × 20 m progressive shuttle runs with 10 s active recovery (5 m jog) until two consecutive pace failures.',
    decisionLimit: 'Avoid scheduling maximal intermittent shuttle tests within 72 h of matchday.',
    citation: 'Bangsbo et al. (2008) — Yo-Yo Intermittent Recovery Test'
  },
  '30-15 IFT|km/h': {
    test: '30-15 IFT',
    unit: 'km/h',
    category: 'Intermittent Conditioning',
    polarity: 'higher',
    typicalError: 0.5,
    protocol: '30 s shuttle runs (40 m) interspersed with 15 s passive recovery; final completed stage velocity defines V_IFT.',
    decisionLimit: 'Individual prescription anchor for high-intensity interval training (HIIT) accounting for COD and anaerobic speed reserve.',
    citation: 'Buchheit (2008, 2010) — 30-15 Intermittent Fitness Test'
  },
  'NordBord Peak Force|N': {
    test: 'NordBord Peak Force',
    unit: 'N',
    category: 'Hamstring Robustness',
    polarity: 'higher',
    typicalError: 22,
    protocol: 'Bilateral Nordic Hamstring Exercise on NordBord (3 maximal controlled eccentric reps on MD-4); mean bilateral peak force recorded.',
    decisionLimit: 'Per Opar & Timmins, evaluate bilateral eccentric peak force alongside longitudinal interlimb asymmetry.',
    citation: 'Opar et al. (2015); Timmins et al. (2016) — NordBord Screening'
  }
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
    topic: 'Official public event-stream dataset (competition_id=55, season_id=282 · 51 matches · 187,924 events · 166 qualified outfield players ≥270 min).',
    url: 'https://github.com/statsbomb/open-data'
  },
  {
    source: 'SkillCorner Open Data (Australia A-League Men 2024/25)',
    topic: 'Official public broadcast optical tracking aggregates (Physical: PSV99, HSR, Sprint, Total Distance & Off-Ball Runs per 30 min TIP across 406 player-role profiles).',
    url: 'https://github.com/SkillCorner/opendata'
  },
  {
    source: 'Karun Singh Expected Threat (xT) & Opta / StatsBomb Definitions',
    topic: '12×8 Expected Threat spatial transition grid, Progressive Passes/Carries, npXG, xA, and Under-Pressure Retention.',
    url: 'https://karun.in/blog/expected-threat.html'
  },
  {
    source: 'Opar et al. (2015); Timmins et al. (2016)',
    topic: 'NordBord eccentric knee-flexor force & longitudinal interlimb asymmetry screening methodology.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/'
  },
  {
    source: 'Nimphius et al. (2016); Buchheit (2010); Comfort et al. (2019)',
    topic: '505 Change-of-Direction Deficit (505 − 10 m), 30-15 IFT V_IFT, and IMTP reliability protocols.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/'
  }
];

export const CANDIDATE_PROFILE = {
  name: 'Fadhil Afif',
  title: 'Applied Sports Scientist | Strength & Conditioning Coach',
  subtitle: 'Bachelor of Sport (B.Sp.) in Sport Physical Coaching (GPA 3.90/4.00, UPI) · IISMA University of Twente (30 ECTS)',
  email: 'afif7145@gmail.com',
  linkedin: 'https://linkedin.com/in/fadhil-afif',
  summary:
    'Former West Java rowing athlete (PON XX Papua 2021) translating floor S&C coaching into evidence-based athlete testing, clinical mobility systems, and Python football analytics. Creator of FASE Lab and Performance-Lab (166 pytest CI), and first-author researcher in SCESJ (2024).',
  highlights: [
    { label: 'Sport Physical Coaching', value: 'GPA 3.90', sub: 'B.Sp. · UPI' },
    { label: 'IISMA Exchange (NL)', value: 'U. of Twente', sub: '30 ECTS · GIS & Python' },
    { label: 'National Coaching Staff', value: 'Silver Medal', sub: 'KONI West Java PELATDA' },
    { label: 'Applied Sports Systems', value: 'Open-Source', sub: 'Testing · Mobility · Scouting' }
  ],
  experience: [
    {
      logoId: 'stretchku',
      role: 'Assisted Stretching & Mobility Trainer (Founding Trainer)',
      org: 'Stretchku (PT Stretchku Gerak Lentur) · Jakarta',
      period: 'Oct 2026 – Present',
      points: [
        'Authored standardized Full-Body Assisted Stretching protocols, bilateral before/after mobility tracking (Apley Scratch, Sit-and-Reach), and non-diagnostic clinical stop-and-referral SOPs.'
      ]
    },
    {
      logoId: 'fithub',
      role: 'Personal Trainer',
      org: 'FIT HUB (PT Jaya Digital Properti) · Jakarta & Bandung',
      period: 'Sep 2023 – May 2026',
      points: [
        'Top 3 Personal Trainers Nationally for Session Conduct (Aug 2024) & Best Selling PT (Jun 2025) across up to 285 coaching hours/month; documented a 10-month single-client Tanita BIA recomposition case study (-16.4 kg / -17.2% BW, -11.5 percentage points body fat, 99.9% lean mass retention).'
      ]
    },
    {
      logoId: 'xgc',
      role: 'Strength & Conditioning Coach',
      org: 'XGC Elite Basketball · Bandung',
      period: 'May 2023 – Aug 2023',
      points: [
        'Administered standardized general physical parameter (TPU) testing batteries and LTAD-aligned strength, agility, endurance, and injury-prevention curricula across four youth cohorts (U-11, U-13, U-14, U-18) for Indonesian Basketball Association (PERBASI) Cup preparation.'
      ]
    },
    {
      logoId: 'koni',
      role: 'Strength & Conditioning Assistant Coach',
      org: 'National Sports Committee of Indonesia (KONI) – West Java',
      period: 'Aug 2022 – Dec 2022',
      points: [
        'Assessed competitive athlete fitness baselines, monitored conditioning readiness, and supported periodization and load adjustments for West Java Regional Training Center (PELATDA) rowing and shooting squads, contributing to a Silver Medal finish.'
      ]
    },
    {
      logoId: 'podsi',
      role: 'West Java Rowing Athlete | PON XX Papua 2021 (PELATDA)',
      org: 'Indonesian Rowing and Canoeing Association (PODSI)',
      period: 'Jan 2020 – Dec 2022',
      points: [
        'Represented West Java at the 20th Indonesian National Games (PON XX Papua 2021), training under elite regional conditioning, nutrition, and recovery standards.'
      ]
    }
  ],
  education: [
    {
      logoId: 'upi',
      degree: 'Bachelor of Sport (B.Sp.) in Sport Physical Coaching',
      institution: 'Universitas Pendidikan Indonesia (UPI) · Faculty of Sport and Health Education (FPOK)',
      period: 'Aug 2019 – Jan 2025',
      detail: 'GPA 3.90 / 4.00 (157 credits) · Grade A Undergraduate Thesis (rowing ergometer predictors of 2000m PELATDA performance) · Runner-Up (2nd Place), PILMAPRES 2022 FPOK UPI.'
    },
    {
      logoId: 'utwente',
      degree: 'IISMA 2021 Exchange Scholar — GIS & Earth Observation Science',
      institution: 'University of Twente · Faculty of Geo-Information Science and Earth Observation (ITC), Netherlands',
      period: 'Aug 2021 – Feb 2022',
      detail: '30 ECTS (High Tech Human Touch Minor: Geographic Information Systems 15 EC & Earth Observation 15 EC) · Spatial health & Python analytics.'
    }
  ]
};
