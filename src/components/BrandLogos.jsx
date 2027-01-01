import React, { useState } from 'react';

/**
 * Clean Editorial Brand & Institution Logos (anti-AI-slop: real visual identity marks,
 * zero generic Lucide corner icons).
 */

export function TabPartnerLogoStrip({ partners = [], darkMode = false }) {
  const pillCls = darkMode
    ? 'bg-[#14181F] border-[#262C3C] text-[#E6E8EE]'
    : 'bg-[#FFFFFF] border-[#D8D4C9] text-[#111318]';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className={`inline-flex items-center gap-2 px-2.5 py-1 border ${pillCls}`}>
        <img src="./fase-lab-logo.svg" alt="FASE Lab" className="w-4 h-4 shrink-0" />
        <span className="font-mono text-[10px] font-bold tracking-[0.12em] uppercase">FASE LAB</span>
      </div>

      {partners.includes('statsbomb') && (
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 border ${pillCls}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="2" fill="#E11D48" />
            <circle cx="12" cy="12" r="6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" />
            <line x1="12" y1="3" x2="12" y2="6" stroke="#FFFFFF" strokeWidth="1.6" />
            <line x1="12" y1="18" x2="12" y2="21" stroke="#FFFFFF" strokeWidth="1.6" />
            <line x1="3" y1="12" x2="6" y2="12" stroke="#FFFFFF" strokeWidth="1.6" />
            <line x1="18" y1="12" x2="21" y2="12" stroke="#FFFFFF" strokeWidth="1.6" />
          </svg>
          <span className="font-mono text-[10px] font-semibold tracking-wider uppercase">Hudl StatsBomb</span>
        </div>
      )}

      {partners.includes('euro2024') && (
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 border ${pillCls}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="2" fill="#143CDB" />
            <path d="M5 17 C7 9, 17 9, 19 17" fill="none" stroke="#FACC15" strokeWidth="2.2" />
            <path d="M7 17 C9 11, 15 11, 17 17" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            <circle cx="12" cy="7.5" r="2.2" fill="#E11D48" />
          </svg>
          <span className="font-mono text-[10px] font-semibold tracking-wider uppercase">UEFA Euro 2024</span>
        </div>
      )}

      {partners.includes('skillcorner') && (
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 border ${pillCls}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="2" fill="#0F172A" />
            <path d="M5 17 L10 8 L14 13 L19 6" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="19" cy="6" r="2" fill="#34D399" />
          </svg>
          <span className="font-mono text-[10px] font-semibold tracking-wider uppercase">SkillCorner</span>
        </div>
      )}

      {partners.includes('aleague') && (
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 border ${pillCls}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="2" fill="#111318" />
            <path d="M12 4 L19 19 H15.5 L12 11.5 L8.5 19 H5 Z" fill="#F97316" />
          </svg>
          <span className="font-mono text-[10px] font-semibold tracking-wider uppercase">A-League 24/25</span>
        </div>
      )}

      {partners.includes('nordbord') && (
        <div className={`inline-flex items-center gap-2 px-2.5 py-1 border ${pillCls}`}>
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
            <rect width="24" height="24" rx="2" fill="#111318" />
            <rect x="4" y="13" width="6" height="7" fill="#34D399" />
            <rect x="14" y="7" width="6" height="13" fill="#E11D48" />
            <line x1="3" y1="5" x2="21" y2="5" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="2 2" />
          </svg>
          <span className="font-mono text-[10px] font-semibold tracking-wider uppercase">NordBord · Force Telemetry</span>
        </div>
      )}
    </div>
  );
}

const INSTITUTION_CONFIG = {
  stretchku: {
    name: 'Stretchku',
    bg: '#111318',
    fg: '#FFFFFF',
    accent: '#FFFFFF',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#111318" />
        <path d="M 9 25 Q 20 12 31 25" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="20" cy="14" r="2.6" fill="#FFFFFF" />
      </svg>
    )
  },
  fithub: {
    name: 'FIT HUB',
    bg: '#162544',
    fg: '#FFFFFF',
    accent: '#FACC15',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#162544" />
        <text x="20" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800" letterSpacing="0.06em">
          FIT
        </text>
        <path d="M 21 8 L 18 14 H 21.5 L 19 20" fill="none" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="20" y="31" textAnchor="middle" fill="#FACC15" fontSize="10.5" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800" letterSpacing="0.06em">
          HUB
        </text>
      </svg>
    )
  },
  xgc: {
    name: 'XGC Elite Basketball',
    bg: '#1E1B24',
    fg: '#FFFFFF',
    accent: '#E11D48',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#1E1B24" />
        <circle cx="20" cy="20" r="13" fill="none" stroke="#E11D48" strokeWidth="2" />
        <path d="M 9 20 H 31 M 20 7 V 33" stroke="#E11D48" strokeWidth="1.2" strokeOpacity="0.5" />
        <text x="20" y="23.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          XGC
        </text>
      </svg>
    )
  },
  koni: {
    name: 'KONI West Java',
    bg: '#8C1D24',
    fg: '#FFFFFF',
    accent: '#FACC15',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#8C1D24" />
        <path d="M 20 7 C 24 12, 24 16, 20 20 C 16 16, 16 12, 20 7 Z" fill="#FACC15" />
        <text x="20" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800" letterSpacing="0.08em">
          KONI
        </text>
      </svg>
    )
  },
  podsi: {
    name: 'PODSI Rowing',
    bg: '#0C2D57',
    fg: '#FFFFFF',
    accent: '#38BDF8',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#0C2D57" />
        <line x1="11" y1="26" x2="29" y2="10" stroke="#38BDF8" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="29" y1="26" x2="11" y2="10" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
        <text x="20" y="35" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800" letterSpacing="0.08em">
          PODSI
        </text>
      </svg>
    )
  },
  upi: {
    name: 'Universitas Pendidikan Indonesia',
    imgUrl: 'https://upload.wikimedia.org/wikipedia/id/0/09/Logo_Almamater_UPI.svg',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#991B1B" />
        <circle cx="20" cy="20" r="13" fill="none" stroke="#FACC15" strokeWidth="2" />
        <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          UPI
        </text>
      </svg>
    )
  },
  utwente: {
    name: 'University of Twente (ITC)',
    imgUrl: 'https://upload.wikimedia.org/wikipedia/commons/e/e3/University_of_Twente_logo.svg',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#111318" />
        <text x="20" y="22" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800" letterSpacing="0.06em">
          UT
        </text>
        <text x="20" y="32" textAnchor="middle" fill="#38BDF8" fontSize="7.5" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="700" letterSpacing="0.1em">
          ITC · NL
        </text>
      </svg>
    )
  }
};

export function InstitutionLogo({ id, size = 38, darkMode = false }) {
  const [imgErr, setImgErr] = useState(false);
  const cfg = INSTITUTION_CONFIG[id];
  if (!cfg) return null;

  return (
    <div
      className={`shrink-0 rounded-md overflow-hidden border flex items-center justify-center ${
        darkMode ? 'border-[#2C3344] bg-white' : 'border-[#D5D0C4] bg-white'
      }`}
      style={{ width: size, height: size }}
      title={cfg.name}
    >
      {cfg.imgUrl && !imgErr ? (
        <img
          src={cfg.imgUrl}
          alt={cfg.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="w-full h-full object-contain p-1"
        />
      ) : (
        cfg.renderSvg()
      )}
    </div>
  );
}
