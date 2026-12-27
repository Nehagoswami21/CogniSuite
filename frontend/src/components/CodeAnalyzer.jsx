import React, { useState } from 'react';
import axios from 'axios';
import { Code2, Sparkles, ShieldAlert, Cpu, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';

const LANGUAGES = [
  { id: '', label: 'Auto-detect' },
  { id: 'Python', label: 'Python' },
  { id: 'JavaScript', label: 'JavaScript' },
  { id: 'Java', label: 'Java' },
  { id: 'SQL', label: 'SQL' },
];

const CodeAnalyzer = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const analyzeCode = async () => {
    if (!code.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/analyze-code`, {
        code,
        language: language || null,
      });
      setAnalysis(response.data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error analyzing code. Make sure the backend API is awake.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        {/* Language Pill Row */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
            Language
          </label>
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map((lang) => {
              const active = language === lang.id;
              return (
                <button
                  key={lang.label}
                  type="button"
                  onClick={() => setLanguage(lang.id)}
                  className="rounded-full border px-3 py-1 text-xs font-medium transition"
                  style={
                    active
                      ? { background: 'var(--active-gradient)', borderColor: 'var(--active-border)', color: 'var(--active-text)' }
                      : { backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-secondary)' }
                  }
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Monospace Code Editor Box */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
            Source Code
          </label>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your Python, JavaScript, Java, or SQL code here..."
            rows={12}
            spellCheck={false}
            className="w-full rounded-xl border p-4 text-xs font-mono leading-relaxed outline-none transition focus:ring-2 focus:ring-indigo-500/30"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-glass)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
            {error}
          </div>
        )}

        <button
          onClick={analyzeCode}
          disabled={loading || !code.trim()}
          className="btn-shimmer inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          {loading ? 'Analyzing Code...' : 'Analyze Code'}
        </button>
      </div>

      {/* Analysis Results */}
      {analysis && (
        <div className="spatial-enter glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Code2 size={16} style={{ color: 'var(--accent)' }} />
              <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                Code Analysis Results
              </h3>
            </div>
            <span
              className="rounded-full px-3 py-1 text-xs font-mono font-semibold"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              Score: {analysis.quality_score}/10
            </span>
          </div>

          {/* Quality Bar */}
          <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: 'var(--bg-input)' }}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, (analysis.quality_score / 10) * 100))}%`,
                background: 'var(--run-gradient)',
              }}
            />
          </div>

          {Array.isArray(analysis.improvements) && analysis.improvements.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Improvement Suggestions
              </h4>
              <ul className="space-y-1.5 text-sm list-disc list-inside" style={{ color: 'var(--text-secondary)' }}>
                {analysis.improvements.map((improvement, index) => (
                  <li key={index}>{improvement}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.complexity_analysis && (
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                <Cpu size={13} /> Complexity Analysis
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {analysis.complexity_analysis}
              </p>
            </div>
          )}

          {Array.isArray(analysis.security_concerns) && analysis.security_concerns.length > 0 && (
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                <ShieldAlert size={13} /> Security Concerns
              </h4>
              <ul className="space-y-1.5 text-sm list-disc list-inside" style={{ color: 'var(--text-secondary)' }}>
                {analysis.security_concerns.map((concern, index) => (
                  <li key={index}>{concern}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CodeAnalyzer;
