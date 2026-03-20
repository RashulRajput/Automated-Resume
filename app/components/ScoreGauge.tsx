'use client';

import { useEffect, useState } from 'react';

interface ScoreGaugeProps {
  score: number;
  recommendation: string;
}

export default function ScoreGauge({ score, recommendation }: ScoreGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = 76;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  const scoreColor =
    score >= 75 ? 'var(--success)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';

  const badgeClass =
    recommendation === 'Strong Fit'
      ? 'strong-fit'
      : recommendation === 'Moderate Fit'
        ? 'moderate-fit'
        : 'not-fit';

  const badgeIcon =
    recommendation === 'Strong Fit' ? '✓' : recommendation === 'Moderate Fit' ? '~' : '✗';

  return (
    <div className="score-card glass-card">
      <div className="score-gauge">
        <svg width="180" height="180" viewBox="0 0 180 180">
          <circle className="score-gauge-bg" cx="90" cy="90" r={radius} />
          <circle
            className="score-gauge-fill"
            cx="90"
            cy="90"
            r={radius}
            stroke={scoreColor}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="score-gauge-value" style={{ color: scoreColor }}>
          {animatedScore}
        </div>
      </div>
      <div className="score-label">ATS Match Score</div>
      <div className={`recommendation-badge ${badgeClass}`}>
        <span>{badgeIcon}</span> {recommendation}
      </div>
    </div>
  );
}
