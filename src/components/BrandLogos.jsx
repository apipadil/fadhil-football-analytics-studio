import React, { useState } from 'react';

/**
 * Official Institution Logos (local downloaded assets in public/logos/ with crisp SVG fallback).
 */
const INSTITUTION_CONFIG = {
  stretchku: {
    name: 'Stretchku',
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
    imgUrl: './logos/fithub.png',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#162544" />
        <text x="20" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          FIT
        </text>
        <text x="20" y="31" textAnchor="middle" fill="#FACC15" fontSize="10.5" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          HUB
        </text>
      </svg>
    )
  },
  xgc: {
    name: 'XGC Elite Basketball',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#1E1B24" />
        <circle cx="20" cy="20" r="13" fill="none" stroke="#E11D48" strokeWidth="2" />
        <text x="20" y="23.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          XGC
        </text>
      </svg>
    )
  },
  koni: {
    name: 'KONI West Java',
    imgUrl: './logos/koni.png',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#8C1D24" />
        <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          KONI
        </text>
      </svg>
    )
  },
  podsi: {
    name: 'PODSI Rowing',
    imgUrl: './logos/podsi.png',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#0C2D57" />
        <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          PODSI
        </text>
      </svg>
    )
  },
  upi: {
    name: 'Universitas Pendidikan Indonesia',
    imgUrl: './logos/upi.png',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#991B1B" />
        <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          UPI
        </text>
      </svg>
    )
  },
  utwente: {
    name: 'University of Twente (ITC)',
    imgUrl: './logos/utwente.png',
    renderSvg: () => (
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" rx="8" fill="#111318" />
        <text x="20" y="24" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="Barlow Semi Condensed, sans-serif" fontWeight="800">
          UT
        </text>
      </svg>
    )
  }
};

export function InstitutionLogo({ id, size = 40, darkMode = false }) {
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
          onError={() => setImgErr(true)}
          className="w-full h-full object-contain p-1"
        />
      ) : (
        cfg.renderSvg()
      )}
    </div>
  );
}
