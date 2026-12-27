import React, { useState } from 'react';
import axios from 'axios';
import { Palette, Sparkles, Wand2, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';

const SVGEditor = () => {
  const [prompt, setPrompt] = useState('');
  const [svgContent, setSvgContent] = useState('');
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateSVG = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/generate-svg`, { prompt });
      setSvgContent(response.data.svg_content);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error generating SVG.');
    }
    setLoading(false);
  };

  const suggestColors = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/suggest-colors`, { context: prompt });
      setColors(response.data.colors);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error suggesting colors.');
    }
    setLoading(false);
  };

  const optimizeSVG = async () => {
    if (!svgContent || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/optimize-svg`, { svg_content: svgContent });
      setSvgContent(response.data.optimized_svg);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error optimizing SVG.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
            SVG Description
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the SVG icon, illustration, or diagram you want to generate..."
            rows={3}
            className="w-full rounded-xl border p-3.5 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30"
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

        <div className="flex flex-wrap gap-3">
          <button
            onClick={generateSVG}
            disabled={loading || !prompt.trim()}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Generate SVG
          </button>

          <button
            onClick={suggestColors}
            disabled={loading || !prompt.trim()}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition disabled:opacity-40"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-glass)',
              color: 'var(--text-primary)',
            }}
          >
            <Palette size={14} style={{ color: 'var(--accent)' }} />
            Suggest Colors
          </button>

          {svgContent && (
            <button
              onClick={optimizeSVG}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition disabled:opacity-40"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-glass)',
                color: 'var(--accent)',
              }}
            >
              <Wand2 size={14} />
              Optimize SVG
            </button>
          )}
        </div>
      </div>

      {colors.length > 0 && (
        <div className="spatial-enter glass-panel rounded-2xl p-6">
          <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
            Suggested Colors
          </h3>
          <div className="flex flex-wrap gap-4">
            {colors.map((color, index) => (
              <div key={index} className="text-center">
                <div
                  className="w-14 h-14 rounded-xl border"
                  style={{ backgroundColor: color, borderColor: 'var(--border-glass)' }}
                />
                <p className="mt-2 text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                  {color}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {svgContent && (
        <div className="spatial-enter glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Generated SVG
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Preview
              </h4>
              <div
                className="rounded-xl border p-4 flex items-center justify-center min-h-[240px]"
                style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)' }}
              >
                <div dangerouslySetInnerHTML={{ __html: svgContent }} />
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                SVG Code
              </h4>
              <textarea
                value={svgContent}
                onChange={(e) => setSvgContent(e.target.value)}
                className="w-full h-60 rounded-xl border p-3 font-mono text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-glass)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SVGEditor;
