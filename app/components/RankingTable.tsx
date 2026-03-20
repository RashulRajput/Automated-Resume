'use client';

import type { Resume, AnalysisResult } from '../../src/lib/parse-resume-from-pdf/types';

interface CandidateResult {
  fileName: string;
  resume: Resume;
  analysis: AnalysisResult;
}

interface RankingTableProps {
  results: CandidateResult[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function RankingTable({ results, selectedIndex, onSelect }: RankingTableProps) {
  const scoreColor = (s: number) =>
    s >= 75 ? 'var(--success)' : s >= 50 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="ranking-section animate-fade-in-up">
      <div className="result-card glass-card" style={{ padding: '24px' }}>
        <h3 style={{
          fontSize: '0.85rem',
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase' as const,
          letterSpacing: '1px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span className="card-icon">🏆</span> Candidate Ranking
        </h3>
        <div className="ranking-table-wrapper">
          <table className="ranking-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Candidate</th>
                <th>Score</th>
                <th>Recommendation</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr
                  key={i}
                  onClick={() => onSelect(i)}
                  style={{
                    cursor: 'pointer',
                    outline: i === selectedIndex ? '2px solid var(--accent-primary)' : 'none',
                    outlineOffset: '-2px',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <td><span className="rank-number">{i + 1}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {r.resume.profile.name || r.fileName}
                  </td>
                  <td>
                    <div className="score-bar">
                      <div className="score-bar-track">
                        <div
                          className="score-bar-fill"
                          style={{
                            width: `${r.analysis.score}%`,
                            background: scoreColor(r.analysis.score),
                          }}
                        />
                      </div>
                      <span
                        className="score-bar-value"
                        style={{ color: scoreColor(r.analysis.score) }}
                      >
                        {r.analysis.score}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`recommendation-badge ${
                        r.analysis.recommendation === 'Strong Fit'
                          ? 'strong-fit'
                          : r.analysis.recommendation === 'Moderate Fit'
                            ? 'moderate-fit'
                            : 'not-fit'
                      }`}
                      style={{ fontSize: '0.78rem', padding: '4px 12px' }}
                    >
                      {r.analysis.recommendation}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
