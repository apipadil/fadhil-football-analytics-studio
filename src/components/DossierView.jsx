import React, { useMemo, useState } from 'react';
import {
  Mail,
  Linkedin,
  Github,
  Printer,
  ExternalLink,
  Copy,
  Check,
  BookOpen,
  MapPin,
  CheckCircle2
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import statsbombData from '../data/statsbombEuro2024.json';
import {
  CANDIDATE_PROFILE,
  DATA_PROVENANCE_NOTICE,
  GITHUB_REPO_URL,
  OFFICIAL_REFERENCES
} from '../data/footballData.js';
import {
  findSimilarPlayers,
  generateScoutingVerdict
} from '../utils/scoutingIntelligence.js';
import { PlayerSearchPicker } from './PlayerSearchPicker';
import { InstitutionLogo } from './BrandLogos';

export function DossierView() {
  const { theme, darkMode, showToast } = usePerformance();
  const screenerPlayers = statsbombData.screenerPlayers || [];
  const goalkeepers = statsbombData.goalkeepers || [];
  const allBriefPlayers = useMemo(
    () => [...screenerPlayers, ...goalkeepers],
    [screenerPlayers, goalkeepers]
  );
  const defaultBriefId = useMemo(() => {
    const yamal = screenerPlayers.find((p) => p.name.includes('Lamine Yamal'));
    return yamal?.id || screenerPlayers[0]?.id || '';
  }, [screenerPlayers]);

  const [briefPlayerId, setBriefPlayerId] = useState(defaultBriefId);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const briefPlayer = useMemo(
    () => allBriefPlayers.find((p) => p.id === briefPlayerId) || screenerPlayers[0],
    [allBriefPlayers, screenerPlayers, briefPlayerId]
  );
  const isBriefGK = briefPlayer?.position === 'GK';
  const briefPool = isBriefGK ? goalkeepers : screenerPlayers;

  const briefVerdict = useMemo(
    () => (briefPlayer ? generateScoutingVerdict(briefPlayer, null, briefPool) : null),
    [briefPlayer, briefPool]
  );

  const briefSimilar = useMemo(
    () => (briefPlayer ? findSimilarPlayers(briefPlayer, briefPool, 3, { scope: isBriefGK ? 'same' : 'adjacent' }) : []),
    [briefPlayer, briefPool, isBriefGK]
  );

  const handleCopyBrief = async () => {
    if (!briefVerdict) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(briefVerdict.summaryText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = briefVerdict.summaryText;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedBrief(true);
      showToast(`Copied scouting brief for ${briefPlayer.name}.`, 'success');
      window.setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      showToast('Clipboard unavailable in this browser context.', 'info');
    }
  };

  return (
    <div className="space-y-6">
      {/* Candidate Header with Tightly Cropped Circular Profile Photo */}
      <section className={`border border-t-2 border-t-[#E11D48] overflow-hidden ${theme.surface}`}>
        <div className={`p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b ${theme.divider}`}>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 max-w-3xl">
            <div className={`w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 shrink-0 ${darkMode ? 'border-[#F4F2EC]/30 bg-[#14181F]' : 'border-[#111318] bg-[#ECE9E1]'}`}>
              <img
                src="./fadhil-profile.jpg"
                alt="Fadhil Afif — Applied Sports Scientist & S&C Coach"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="space-y-2 min-w-0 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 opta-kicker text-[#E11D48]">
                  <img src="./fase-lab-logo.svg" alt="FASE Lab" className="w-3.5 h-3.5 inline-block" />
                  FASE Lab Creator · Applied Sports Science
                </span>
                <span className={`inline-flex items-center gap-1 text-[11px] font-mono ${theme.muted}`}>
                  <MapPin className="w-3 h-3" />
                  Jakarta, Indonesia · Open to International Relocation
                </span>
              </div>
              <h2 className="font-serif text-3xl leading-tight">{CANDIDATE_PROFILE.name}</h2>
              <p className={`text-xs font-mono font-medium ${theme.mutedStrong}`}>{CANDIDATE_PROFILE.title}</p>
              <p className={`text-xs font-mono ${theme.muted}`}>{CANDIDATE_PROFILE.subtitle}</p>
              <p className={`font-editorial text-[14.5px] leading-relaxed pt-1 ${theme.mutedStrong}`}>
                {CANDIDATE_PROFILE.summary}
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <a
                  href="https://doi.org/10.17509/scesj.v2i2.109272"
                  target="_blank"
                  rel="noreferrer"
                  className={`print-pill inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-mono transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
                >
                  <BookOpen className="w-3 h-3 text-[#E11D48]" />
                  <span>SCESJ 2024 First-Author DOI</span>
                  <ExternalLink className="w-2.5 h-2.5 no-print" />
                </a>
                <a
                  href="https://github.com/apipadil/performance-lab"
                  target="_blank"
                  rel="noreferrer"
                  className={`print-pill inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-mono transition-colors ${theme.surfaceSubtle} ${theme.hover}`}
                >
                  <CheckCircle2 className="w-3 h-3 text-[#1E8E5A]" />
                  <span>Performance-Lab · 166 pytest CI</span>
                  <ExternalLink className="w-2.5 h-2.5 no-print" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 no-print">
            <a
              href={`mailto:${CANDIDATE_PROFILE.email}`}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xs text-xs font-semibold ${theme.goldButton}`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{CANDIDATE_PROFILE.email}</span>
            </a>
            <a
              href={CANDIDATE_PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>linkedin.com/in/fadhil-afif</span>
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Repository</span>
            </a>
            <button
              onClick={() => window.print()}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xs border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Export PDF</span>
            </button>
          </div>
        </div>

        <div className={`print-grid-4 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x ${theme.divider}`}>
          {CANDIDATE_PROFILE.highlights.map((h) => (
            <div key={h.label} className="p-4 space-y-0.5">
              <div className={`text-[11px] font-mono uppercase ${theme.muted}`}>{h.label}</div>
              <div className={`print-accent font-serif text-lg tabular-nums ${theme.goldText}`}>{h.value}</div>
              <div className={`text-xs ${theme.mutedStrong}`}>{h.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Print-Ready 1-Page A4 Euro 2024 Scouting Brief */}
      {briefPlayer && briefVerdict && (
        <section className={`border border-t-2 border-t-[#E11D48] overflow-hidden print-keep ${theme.surface}`}>
          <div className={`print-dark-band px-5 py-4 border-b flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${theme.divider}`}>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2 py-0.5 rounded border text-[11px] font-mono ${theme.tag}`}>
                  UEFA Euro 2024 · Hudl StatsBomb Open Data
                </span>
                <span className={`print-band-muted text-xs font-mono tabular-nums ${theme.muted}`}>
                  1-Page A4 Scouting Brief
                </span>
              </div>
              <h3 className="font-serif text-lg mt-1">
                {briefPlayer.name} <span className={`print-band-muted font-normal text-sm ${theme.muted}`}>· {briefPlayer.team} ({briefPlayer.exactRole}, {briefPlayer.position})</span>
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <div className="w-60">
                <PlayerSearchPicker
                  players={allBriefPlayers}
                  value={briefPlayer.id}
                  onChange={setBriefPlayerId}
                  compact
                  align="right"
                  placeholder="Search player or GK for A4 brief..."
                  ariaLabel="Select Euro 2024 player for A4 brief"
                />
              </div>
              <button
                onClick={handleCopyBrief}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs border text-xs font-medium transition-colors ${
                  copiedBrief ? theme.goldBg : `${theme.surfaceSubtle} ${theme.hover}`
                }`}
              >
                {copiedBrief ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBrief ? 'Copied' : 'Copy Summary'}</span>
              </button>
              <button
                onClick={() => window.print()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-semibold ${theme.goldButton}`}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Export PDF</span>
              </button>
            </div>
          </div>

          <div className={`print-grid-5 grid grid-cols-2 sm:grid-cols-5 border-b divide-y sm:divide-y-0 sm:divide-x tabular-nums ${theme.divider}`}>
            <div className="px-4 py-3">
              <div className={`text-[11px] ${theme.muted}`}>Role Fit ({briefVerdict.rolePreset.shortLabel})</div>
              <div className={`print-accent font-mono text-base font-semibold mt-0.5 ${theme.goldText}`}>
                {briefVerdict.roleFitScore}/100
              </div>
            </div>
            <div className="px-4 py-3">
              <div className={`text-[11px] ${theme.muted}`}>Sample Confidence</div>
              <div className="font-mono text-base font-semibold mt-0.5">
                {briefVerdict.sampleConfidence.shortLabel} · {briefVerdict.sampleConfidence.nineties.toFixed(1)}×90
              </div>
            </div>
            {isBriefGK ? (
              <>
                <div className="px-4 py-3">
                  <div className={`text-[11px] ${theme.muted}`}>Save % (Saves/SoT)</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {briefPlayer.metrics.savePct.toFixed(1)}% ({briefPlayer.metrics.saves}/{briefPlayer.metrics.shotsOnTargetFaced})
                  </div>
                </div>
                <div className="px-4 py-3">
                  <div className={`text-[11px] ${theme.muted}`}>xG Prevented</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {briefPlayer.metrics.xgPrevented >= 0 ? '+' : ''}{briefPlayer.metrics.xgPrevented.toFixed(2)}
                  </div>
                </div>
                <div className="px-4 py-3">
                  <div className={`text-[11px] ${theme.muted}`}>Pass % (Long %)</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {briefPlayer.metrics.passPct.toFixed(1)}% ({briefPlayer.metrics.longPassPct.toFixed(1)}%)
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="px-4 py-3">
                  <div className={`text-[11px] ${theme.muted}`}>xT / 90</div>
                  <div className="font-mono text-base font-semibold mt-0.5">{briefPlayer.metrics.xTPer90.toFixed(3)}</div>
                </div>
                <div className="px-4 py-3">
                  <div className={`text-[11px] ${theme.muted}`}>npXG + xA / 90</div>
                  <div className="font-mono text-base font-semibold mt-0.5">
                    {(briefPlayer.metrics.npXGPer90 + briefPlayer.metrics.xAPer90).toFixed(2)}
                  </div>
                </div>
                <div className="px-4 py-3">
                  <div className={`text-[11px] ${theme.muted}`}>Press Retention</div>
                  <div className="font-mono text-base font-semibold mt-0.5">{briefPlayer.metrics.pressResistPct.toFixed(1)}%</div>
                </div>
              </>
            )}
          </div>

          {/* Plain-English Lead inside A4 Brief */}
          <div className={`print-callout px-5 py-3.5 border-b ${theme.divider} ${theme.surfaceSubtle}`}>
            <div className="opta-kicker text-[#E11D48] mb-0.5">Executive Summary</div>
            <p className={`font-editorial text-[14.5px] leading-relaxed ${theme.mutedStrong}`}>
              {briefVerdict.plainSummary}
            </p>
          </div>

          <div className={`print-grid-3 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${theme.divider}`}>
            <div className="p-4 space-y-1.5">
              <div className={`print-accent text-xs font-mono font-semibold ${theme.goldText}`}>Strengths</div>
              <ul className="space-y-1 text-xs leading-snug">
                {briefVerdict.strengths.map((s) => (
                  <li key={s} className={theme.mutedStrong}>· {s}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 space-y-1.5">
              <div className={`text-xs font-mono font-semibold ${darkMode ? 'text-[#D4A259]' : 'text-[#9A6B21]'}`}>
                Watch-Out
              </div>
              <p className={`text-xs leading-snug ${theme.mutedStrong}`}>{briefVerdict.watchOut}</p>
            </div>
            <div className="p-4 space-y-1.5">
              <div className={`text-xs font-mono font-semibold ${theme.mutedStrong}`}>Tactical Fit &amp; Closest Peers</div>
              <p className={`text-xs leading-snug ${theme.mutedStrong}`}>{briefVerdict.tacticalFit}</p>
              <div className={`pt-1 text-[11px] font-mono tabular-nums ${theme.muted}`}>
                Peers: {briefSimilar.map((s) => `${s.player.name} (${s.similarityPct}%)`).join(' · ')}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Experience & Education with Institution Logos + Official Citations */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 no-print">
        <section className={`xl:col-span-6 rounded-xs border overflow-hidden ${theme.surface}`}>
          <div className={`px-5 py-4 border-b ${theme.divider}`}>
            <h3 className="font-serif text-lg">Experience</h3>
          </div>
          <div className={`divide-y ${theme.divider}`}>
            {CANDIDATE_PROFILE.experience.map((exp) => (
              <div key={exp.role} className="p-5 flex items-start gap-3.5">
                <InstitutionLogo id={exp.logoId} size={40} darkMode={darkMode} />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div className="text-sm font-semibold">{exp.role}</div>
                    <span className={`text-xs font-mono tabular-nums shrink-0 ${theme.muted}`}>{exp.period}</span>
                  </div>
                  <div className={`text-xs ${theme.goldText}`}>{exp.org}</div>
                  <p className={`text-xs leading-relaxed pt-0.5 ${theme.mutedStrong}`}>{exp.points[0]}</p>
                </div>
              </div>
            ))}
          </div>

          <div className={`px-5 py-3.5 border-y ${theme.divider} ${theme.surfaceSubtle}`}>
            <h3 className="font-serif text-lg">Education</h3>
          </div>
          <div className={`divide-y ${theme.divider}`}>
            {(CANDIDATE_PROFILE.education || []).map((edu) => (
              <div key={edu.degree} className="p-5 flex items-start gap-3.5">
                <InstitutionLogo id={edu.logoId} size={40} darkMode={darkMode} />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <div className="text-sm font-semibold">{edu.degree}</div>
                    <span className={`text-xs font-mono tabular-nums shrink-0 ${theme.muted}`}>{edu.period}</span>
                  </div>
                  <div className={`text-xs ${theme.goldText}`}>{edu.institution}</div>
                  <p className={`text-xs leading-relaxed pt-0.5 ${theme.mutedStrong}`}>{edu.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={`xl:col-span-6 rounded-xs border overflow-hidden flex flex-col justify-between ${theme.surface}`}>
          <div>
            <div className={`px-5 py-4 border-b ${theme.divider}`}>
              <h3 className="font-serif text-lg">Official Sources &amp; Literature Citations</h3>
            </div>
            <div className={`divide-y ${theme.divider}`}>
              {OFFICIAL_REFERENCES.map((ref) => (
                <a
                  key={ref.source}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`block px-5 py-3.5 transition-colors ${theme.hover}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${theme.goldText}`}>{ref.source}</span>
                    <ExternalLink className={`w-3.5 h-3.5 shrink-0 ${theme.muted}`} />
                  </div>
                  <p className={`text-xs mt-0.5 leading-relaxed ${theme.muted}`}>{ref.topic}</p>
                </a>
              ))}
            </div>
          </div>

          <div className={`p-5 border-t ${theme.divider} ${theme.surfaceSubtle}`}>
            <div className="text-xs font-semibold">Data Governance</div>
            <p className={`text-xs mt-1 leading-relaxed ${theme.muted}`}>{DATA_PROVENANCE_NOTICE}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
