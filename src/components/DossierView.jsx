import React from 'react';
import {
  Mail,
  Linkedin,
  Github,
  Printer,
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
    <div className="space-y-6">
      {/* Candidate Header */}
      <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
        <div className={`p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b ${theme.divider}`}>
          <div className="space-y-2 max-w-2xl">
            <p className={`text-xs font-mono ${theme.muted}`}>Football Performance Analyst &amp; Sports Scientist</p>
            <h2 className="font-serif text-3xl leading-tight">{CANDIDATE_PROFILE.name}</h2>
            <p className={`text-xs font-mono ${theme.muted}`}>{CANDIDATE_PROFILE.subtitle}</p>
            <p className={`font-editorial text-[15px] leading-relaxed pt-1 ${theme.mutedStrong}`}>
              {CANDIDATE_PROFILE.summary}
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 no-print">
            <a
              href={`mailto:${CANDIDATE_PROFILE.email}`}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold ${theme.goldButton}`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{CANDIDATE_PROFILE.email}</span>
            </a>
            <a
              href={CANDIDATE_PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span>linkedin.com/in/fadhil-afif</span>
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Repository</span>
            </a>
            <button
              onClick={() => window.print()}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium ${theme.surfaceSubtle} ${theme.hover}`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x ${theme.divider}`}>
          {CANDIDATE_PROFILE.highlights.map((h) => (
            <div key={h.label} className="p-4">
              <div className={`text-[11px] ${theme.muted}`}>{h.label}</div>
              <div className={`font-serif text-lg mt-0.5 tabular-nums ${theme.goldText}`}>{h.value}</div>
              <div className={`text-xs mt-0.5 ${theme.mutedStrong}`}>{h.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Master Football Positional Benchmark Reference Table */}
      <section className={`rounded-xl border overflow-hidden ${theme.surface}`}>
        <div className={`px-5 py-4 border-b ${theme.divider}`}>
          <h3 className="font-serif text-lg">Position-by-Position Normative Reference Matrix (Senior Pro)</h3>
          <p className={`text-xs mt-0.5 ${theme.muted}`}>
            Consolidated physical testing and FIFA Training Centre match-running reference bands.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead>
              <tr className={`border-b text-[11px] font-medium ${theme.divider} ${theme.muted}`}>
                <th className="py-2.5 pl-5 pr-3">Position</th>
                <th className="py-2.5 px-2.5 text-right">10m (s)</th>
                <th className="py-2.5 px-2.5 text-right">30m (s)</th>
                <th className="py-2.5 px-2.5 text-right">CMJ (cm)</th>
                <th className="py-2.5 px-2.5 text-right">Yo-Yo IR1 (m)</th>
                <th className="py-2.5 px-2.5 text-right">30-15 (km/h)</th>
                <th className="py-2.5 px-2.5 text-right">Match Dist (km)</th>
                <th className="py-2.5 pl-2.5 pr-5 text-right">Match HSR (m)</th>
              </tr>
            </thead>
            <tbody className={`divide-y font-mono ${theme.divider}`}>
              {Object.values(POSITION_BENCHMARKS).map((pos) => (
                <tr key={pos.code}>
                  <td className="py-2.5 pl-5 pr-3 font-sans font-medium">
                    <span className={`font-mono font-semibold ${theme.goldText}`}>{pos.code}</span> · {pos.label}
                  </td>
                  <td className="py-2.5 px-2.5 text-right">{pos.tests['10 m Sprint|s'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5 text-right">{pos.tests['30 m Sprint|s'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5 text-right">{pos.tests['Countermovement Jump|cm'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5 text-right">{pos.tests['Yo-Yo IR1|m'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5 text-right">{pos.tests['30-15 IFT|km/h'].pro.join('–')}</td>
                  <td className="py-2.5 px-2.5 text-right">{pos.matchGPS.totalDistanceKm.join('–')}</td>
                  <td className="py-2.5 pl-2.5 pr-5 text-right">{pos.matchGPS.hsrM.join('–')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Experience + Official Citations */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className={`xl:col-span-6 rounded-xl border overflow-hidden ${theme.surface}`}>
          <div className={`px-5 py-4 border-b ${theme.divider}`}>
            <h3 className="font-serif text-lg">Experience &amp; Education</h3>
          </div>
          <div className={`divide-y ${theme.divider}`}>
            {CANDIDATE_PROFILE.experience.map((exp) => (
              <div key={exp.role} className="p-5 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div className="text-sm font-semibold">{exp.role}</div>
                  <span className={`text-xs font-mono tabular-nums ${theme.muted}`}>{exp.period}</span>
                </div>
                <div className={`text-xs ${theme.goldText}`}>{exp.org}</div>
                <p className={`text-xs leading-relaxed pt-0.5 ${theme.mutedStrong}`}>{exp.points[0]}</p>
              </div>
            ))}
            <div className="p-5 space-y-1">
              <div className="text-sm font-semibold">
                UPI (S.Pd Sport Physical Coaching, GPA 3.90) · IISMA University of Twente (NL)
              </div>
              <p className={`text-xs ${theme.muted}`}>
                Python, IoT, GIS, Performance Analysis, Strength &amp; Conditioning, Sports Medicine, Injury Prevention.
              </p>
            </div>
          </div>
        </section>

        <section className={`xl:col-span-6 rounded-xl border overflow-hidden flex flex-col justify-between ${theme.surface}`}>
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
