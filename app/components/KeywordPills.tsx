'use client';

interface KeywordPillsProps {
  keywords: { keyword: string; found: boolean }[];
}

export default function KeywordPills({ keywords }: KeywordPillsProps) {
  if (!keywords || keywords.length === 0) return null;

  const found = keywords.filter((k) => k.found);
  const missing = keywords.filter((k) => !k.found);

  return (
    <div className="keywords-section glass-card result-card">
      <h3><span className="card-icon">🏷️</span> Keyword Analysis</h3>
      <div className="keywords-grid">
        {found.map((k, i) => (
          <span key={`f-${i}`} className="keyword-pill found">
            <span className="keyword-pill-icon">✓</span> {k.keyword}
          </span>
        ))}
        {missing.map((k, i) => (
          <span key={`m-${i}`} className="keyword-pill missing">
            <span className="keyword-pill-icon">✗</span> {k.keyword}
          </span>
        ))}
      </div>
    </div>
  );
}
