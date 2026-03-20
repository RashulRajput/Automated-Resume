'use client';

import type { AnalysisResult } from '../../src/lib/parse-resume-from-pdf/types';

interface ResultCardsProps {
  analysis: AnalysisResult;
}

export default function ResultCards({ analysis }: ResultCardsProps) {
  return (
    <div className="cards-grid">
      {/* Strengths */}
      <div className="result-card glass-card strengths-card">
        <h3><span className="card-icon">💪</span> Strengths</h3>
        <ul>
          {analysis.strengths.map((s, i) => (
            <li key={i} style={{ animationDelay: `${i * 0.08}s` }} className="animate-fade-in-up">{s}</li>
          ))}
        </ul>
      </div>

      {/* Gaps */}
      <div className="result-card glass-card gaps-card">
        <h3><span className="card-icon">🔍</span> Gaps</h3>
        <ul>
          {analysis.gaps.map((g, i) => (
            <li key={i} style={{ animationDelay: `${i * 0.08}s` }} className="animate-fade-in-up">{g}</li>
          ))}
        </ul>
      </div>

      {/* Improvements */}
      <div className="result-card glass-card improvements-card" style={{ gridColumn: '1 / -1' }}>
        <h3><span className="card-icon">🚀</span> Suggested Improvements</h3>
        <ul>
          {analysis.improvements.map((imp, i) => (
            <li key={i} style={{ animationDelay: `${i * 0.08}s` }} className="animate-fade-in-up">{imp}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
