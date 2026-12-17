import React from 'react';
import {
  Mail,
  Linkedin,
  Github,
  GraduationCap,
  Award,
  ShieldCheck,
  Printer,
  BookOpen,
  ExternalLink
} from 'lucide-react';
import { usePerformance } from '../context/PerformanceContext';
import {
  CANDIDATE_PROFILE,
  DATA_PROVENANCE_NOTICE,
  GITHUB_REPO_URL,
  OFFICIAL_REFERENCES,
  POSITION_BENCHMARKS
} from '../data/footballData.js';

export function DossierView() {
  const { theme } = usePerformance();

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Candidate Header */}
      <section className={`p-7 sm:p-9 rounded-3xl border space-y-6 ${theme.surface}`}>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className={`text-[10px] uppercase tracking-[0.2em] font-semibold ${theme.goldText}`}>
              Football Performance Analyst Portfolio
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl leading-tight">{CANDIDATE_PROFILE.name}</h2>
            <p className={`text-sm font-medium ${theme.mutedStrong}`}>{CANDIDATE_PROFILE.title}</p>
            <p className={`text-xs font-mono ${theme.muted}`}>{CANDIDATE_PROFILE.subtitle}</p>
            <p className={`font-editorial text-base leading-relaxed pt-1 ${theme.mutedStrong}`}>
              {CANDIDATE_PROFILE.summary}
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0 no-print">
            <a
              href={`mailto:${CANDIDATE_PROFILE.email}`}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold ${theme.goldButton}`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{CANDIDATE_PROFILE.email}</span>
            </a>
            <a
              href={CANDIDATE_PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>linkedin.com/in/fadhil-afif</span>
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Repository</span>
            </a>
            <button
              onClick={() => window.print()}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border text-xs font-semibold ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Export Portfolio PDF</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {CANDIDATE_PROFILE.highlights.map((h) => (
            <div key={h.label} className={`p-4 rounded-2xl border ${theme.surfaceElevated}`}>
              <div className={`text-[10px] uppercase tracking-wider ${theme.muted}`}>{h.label}</div>
              <div className={`font-serif text-xl mt-1 ${theme.goldText}`}>{h.value}</div>
              <div className={`text-[11px] mt-0.5 ${theme.mutedStrong}`}>{h.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Master Football Positional Benchmark Reference Table */}
      <div className={`p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
        <div>
          <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${theme.goldText}`}>
            Official & Peer-Reviewed Football Benchmarks (Senior Pro Reference)
          </div>
          <h3 className="font-serif text-xl mt-0.5">Position-by-Position Normative Reference Matrix</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] uppercase tracking-wider ${theme.divider} ${theme.muted}`}>
                <th className="py-2.5 pr-3">Position</th>
                <th className="py-2.5 px-2.5">10m (s)</th>
                <th className="py-2.5 px-2.5">30m (s)</th>
                <th className="py-2.5 px-2.5">CMJ (cm)</th>
                <th className="py-2.5 px-2.5">Yo-Yo IR1 (m)</th>
                <th className="py-2.5 px-2.5">30-15 (km/h)</th>
                <th className="py-2.5 px-2.5">Match Dist (km)</th>
                <th className="py-2.5 pl-2.5">Match HSR (m)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] font-mono">
              {Object.values(POSITION_BENCHMARKS).map((pos) => (
                <tr key={pos.code}>
                  <td className="py-2.5 pr-3 font-sans font-semibold">
                    <span className={theme.goldText}>{pos.code}</span> · {pos.label}
                  </td>
                  <td className="py-2.5 px-2.5">{pos.tests['10 m Sprint|s'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5">{pos.tests['30 m Sprint|s'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5">{pos.tests['Countermovement Jump|cm'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5">{pos.tests['Yo-Yo IR1|m'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5">{pos.tests['30-15 IFT|km/h'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5">{pos.matchGPS.totalDistanceKm.join('–')}</td>
                  <td className="py-2.5 pl-2.5">{pos.matchGPS.hsrM.join('–')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Track Record + Official Reference Library */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-6 p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
          <div className="flex items-center gap-2">
            <Award className={`w-4 h-4 ${theme.goldText}`} />
            <h3 className="font-serif text-xl">Applied Experience & Education</h3>
          </div>
          <div className="space-y-3">
            {CANDIDATE_PROFILE.experience.map((exp) => (
              <div key={exp.role} className={`p-4 rounded-2xl border space-y-1.5 ${theme.surfaceElevated}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div className="text-sm font-semibold">{exp.role}</div>
                  <span className={`text-[11px] font-mono ${theme.goldText}`}>{exp.period}</span>
                </div>
                <div className={`text-xs ${theme.muted}`}>{exp.org}</div>
                <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>{exp.points[0]}</p>
              </div>
            ))}
            <div className={`p-4 rounded-2xl border space-y-1 ${theme.surfaceSubtle}`}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <GraduationCap className={`w-4 h-4 ${theme.goldText}`} />
                <span>UPI (S.Pd Sport Physical Coaching, GPA 3.90) · IISMA University of Twente (NL)</span>
              </div>
              <p className={`text-xs ${theme.muted}`}>
                Python, IoT, GIS, Performance Analysis, Strength & Conditioning, Sports Medicine, Injury Prevention.
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-6 space-y-6">
          <div className={`p-6 rounded-3xl border space-y-4 ${theme.surface}`}>
            <div className="flex items-center gap-2">
              <BookOpen className={`w-4 h-4 ${theme.goldText}`} />
              <h3 className="font-serif text-xl">Official Sources & Literature Citations</h3>
            </div>
            <div className="space-y-2.5">
              {OFFICIAL_REFERENCES.map((ref) => (
                <a
                  key={ref.source}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`block p-3.5 rounded-2xl border transition-all ${theme.surfaceElevated} ${theme.hover}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${theme.goldText}`}>{ref.source}</span>
                    <ExternalLink className={`w-3.5 h-3.5 ${theme.muted}`} />
                  </div>
                  <div className={`text-xs mt-1 leading-relaxed ${theme.mutedStrong}`}>{ref.topic}</div>
                </a>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-3xl border space-y-2 ${theme.surface}`}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h4 className="font-serif text-base">Data Ethics & Provenance</h4>
            </div>
            <p className={`text-xs leading-relaxed ${theme.mutedStrong}`}>{DATA_PROVENANCE_NOTICE}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
