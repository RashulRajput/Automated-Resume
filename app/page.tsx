'use client';

import { useState, useCallback, useRef } from 'react';
import type { Resume, AnalysisResult } from '../src/lib/parse-resume-from-pdf/types';
import ScoreGauge from './components/ScoreGauge';
import ResultCards from './components/ResultCards';
import KeywordPills from './components/KeywordPills';
import SectionFeedback from './components/SectionFeedback';
import RankingTable from './components/RankingTable';

type Provider = 'gemini' | 'claude' | 'openai';

interface CandidateResult {
  fileName: string;
  resume: Resume;
  analysis: AnalysisResult;
}

export default function Home() {
  const [provider, setProvider] = useState<Provider>('gemini');
  const [apiKey, setApiKey] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [jdUrl, setJdUrl] = useState('');
  const [fetchingJd, setFetchingJd] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CandidateResult[]>([]);
  const [selectedResult, setSelectedResult] = useState<number>(0);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── PDF Parsing (client-side) ──
  const parsePdf = useCallback(async (file: File): Promise<Resume> => {
    const { parseResumeFromPdf } = await import('../src/lib/parse-resume-from-pdf');
    const buffer = await file.arrayBuffer();
    return parseResumeFromPdf(buffer);
  }, []);

  // ── File handlers ──
  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (f) => f.type === 'application/pdf'
    );
    setFiles((prev) => [...prev, ...droppedFiles]);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files).filter(
        (f) => f.type === 'application/pdf'
      );
      setFiles((prev) => [...prev, ...selected]);
    }
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // ── Fetch JD from URL ──
  const handleFetchJd = useCallback(async () => {
    if (!jdUrl.trim()) return;
    setFetchingJd(true);
    setError(null);
    try {
      const response = await fetch('/api/fetch-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: jdUrl.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch JD');
      setJobDescription(data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch JD');
    } finally {
      setFetchingJd(false);
    }
  }, [jdUrl]);

  // ── Analysis ──
  const handleAnalyze = useCallback(async () => {
    if (!apiKey.trim()) { setError('Please enter your API key.'); return; }
    if (!jobDescription.trim()) { setError('Please enter a job description.'); return; }
    if (files.length === 0) { setError('Please upload at least one PDF resume.'); return; }

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const candidateResults: CandidateResult[] = [];

      for (const file of files) {
        // 1. Parse PDF on client
        const resume = await parsePdf(file);

        // 2. Send to API for AI analysis
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resume,
            jobDescription,
            provider,
            apiKey: apiKey.trim(),
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || `Analysis failed for ${file.name}`);
        }

        candidateResults.push({
          fileName: file.name,
          resume,
          analysis: data.analysis,
        });
      }

      // Sort by score desc
      candidateResults.sort((a, b) => b.analysis.score - a.analysis.score);
      setResults(candidateResults);
      setSelectedResult(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, [apiKey, jobDescription, files, provider, parsePdf]);

  const canAnalyze = apiKey.trim() && jobDescription.trim() && files.length > 0 && !loading;
  const currentResult = results[selectedResult];

  return (
    <main className="container">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-badge">automated screening by Rashul</div>
        <h1>
          <span className="gradient-text">HireCandidatesNotConfusion</span>
        </h1>
        <p>
          Because spreadsheets and instincts deserve better company
        </p>
      </section>

      {/* ── Config: Provider + API Key ── */}
      <div className="config-section">
        <div className="form-group">
          <label htmlFor="provider-select">AI Provider</label>
          <select
            id="provider-select"
            className="form-select"
            value={provider}
            onChange={(e) => setProvider(e.target.value as Provider)}
          >
            <option value="gemini">✦ Gemini</option>
            <option value="claude">◈ Claude (Anthropic)</option>
            <option value="openai">◉ OpenAI (GPT-4o)</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="api-key-input">API Key</label>
          <input
            id="api-key-input"
            type="password"
            className="form-input"
            placeholder={`Enter your ${provider === 'gemini' ? 'Gemini' : provider === 'claude' ? 'Anthropic' : 'OpenAI'} API key`}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>
      </div>

      {/* ── Job Description ── */}
      <div className="jd-section">
        <div className="form-group" style={{ marginBottom: '16px' }}>
          <label htmlFor="jd-url-input">Fetch Job Description from URL (Optional)</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              id="jd-url-input"
              type="url"
              className="form-input"
              style={{ flex: 1 }}
              placeholder="https://example.com/job-posting"
              value={jdUrl}
              onChange={(e) => setJdUrl(e.target.value)}
            />
            <button
              className="analyze-btn"
              style={{ width: 'auto', padding: '12px 24px', marginBottom: 0, fontSize: '0.9rem', borderRadius: 'var(--radius-md)' }}
              onClick={handleFetchJd}
              disabled={!jdUrl.trim() || fetchingJd}
            >
              {fetchingJd ? 'Fetching...' : 'Fetch JD'}
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="jd-textarea">Or Paste Job Description</label>
          <div className="textarea-wrapper">
            <textarea
              id="jd-textarea"
              className="form-textarea"
              placeholder="Paste the full job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
            <span className="char-count">{jobDescription.length} chars</span>
          </div>
        </div>
      </div>

      {/* ── PDF Upload ── */}
      <div className="dropzone-section">
        <div className="form-group">
          <label>Resume PDF(s)</label>
          <div
            className={`dropzone${dragOver ? ' drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="dropzone-icon">📄</div>
            <div className="dropzone-text">
              Drag & drop PDF resumes here, or <strong>browse files</strong>
            </div>
            <div className="dropzone-hint">Supports multiple PDF files</div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileSelect}
          />
        </div>

        {files.length > 0 && (
          <div className="file-list">
            {files.map((file, i) => (
              <div key={`${file.name}-${i}`} className="file-chip">
                📎 {file.name}
                <button
                  className="file-chip-remove"
                  onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                  aria-label={`Remove ${file.name}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Analyze Button ── */}
      <button
        className="analyze-btn"
        disabled={!canAnalyze}
        onClick={handleAnalyze}
      >
        {loading ? (
          <>
            <span className="spinner" />
            Analyzing...
          </>
        ) : (
          <>🔍 Analyze Resume{files.length > 1 ? 's' : ''}</>
        )}
      </button>

      {/* ── Error Banner ── */}
      {error && (
        <div className="error-banner">
          <span className="error-banner-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* ── Loading ── */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <div className="loading-text">Analyzing resume{files.length > 1 ? 's' : ''} with {provider === 'gemini' ? 'Gemini' : provider === 'claude' ? 'Claude' : 'GPT-4o'}...</div>
          <div className="loading-subtext">This may take 15–30 seconds per resume</div>
        </div>
      )}

      {/* ── Results ── */}
      {results.length > 0 && !loading && (
        <div className="results-section">
          {/* Multi-candidate ranking */}
          {results.length > 1 && (
            <RankingTable
              results={results}
              selectedIndex={selectedResult}
              onSelect={setSelectedResult}
            />
          )}

          {currentResult && (
            <>
              <div className="results-header">
                <h2>📊 Analysis Results</h2>
                <span className="candidate-name">
                  {currentResult.resume.profile.name || currentResult.fileName}
                </span>
              </div>

              {/* Score Gauge */}
              <ScoreGauge
                score={currentResult.analysis.score}
                recommendation={currentResult.analysis.recommendation}
              />

              {/* Strengths, Gaps, Improvements */}
              <ResultCards analysis={currentResult.analysis} />

              {/* Keywords */}
              <KeywordPills keywords={currentResult.analysis.keywordMatches} />

              {/* Section Feedback */}
              <SectionFeedback sections={currentResult.analysis.sectionFeedback} />
            </>
          )}
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="footer">
        <p>HireCandidatesNotConfusion · Your API keys never leave your browser → server request. Nothing is stored.</p>
      </footer>
    </main>
  );
}
