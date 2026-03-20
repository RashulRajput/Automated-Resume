'use client';

interface SectionFeedbackProps {
  sections: { section: string; feedback: string; score: number }[];
}

export default function SectionFeedback({ sections }: SectionFeedbackProps) {
  if (!sections || sections.length === 0) return null;

  const scoreClass = (s: number) => (s >= 75 ? 'high' : s >= 50 ? 'medium' : 'low');

  return (
    <div className="section-feedback">
      <h3><span className="card-icon">📝</span> Section-by-Section Feedback</h3>
      {sections.map((sec, i) => (
        <div
          key={i}
          className="feedback-item glass-card"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className={`feedback-score ${scoreClass(sec.score)}`}>{sec.score}</div>
          <div className="feedback-content">
            <h4>{sec.section}</h4>
            <p>{sec.feedback}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
