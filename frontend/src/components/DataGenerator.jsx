import React, { useState, useMemo, useRef, useEffect } from 'react';
import axios from 'axios';
import {
  Copy,
  Check,
  Download,
  Trash2,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Plus,
  Loader2,
  Table2,
  Code2,
  CornerDownLeft,
} from 'lucide-react';
import HoloCore3D from './HoloCore3D';

const API_URL = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';

const PRESETS = [
  { label: 'E-commerce Users', prompt: 'E-commerce customer profiles with id, full_name, email, country, total_orders, and lifetime_value_usd' },
  { label: 'Support Tickets', prompt: 'Customer support tickets with ticket_id, customer_email, category, priority, status, and created_at' },
  { label: 'JLPT Vocab', prompt: 'Japanese JLPT N5/N4 vocabulary flashcards with kanji, hiragana, romaji, english_meaning, and example_sentence' },
  { label: 'Tech Job Listings', prompt: 'Software engineering job listings with job_id, title, company, location, tech_stack, and salary_range' },
];

const FORMATS = [
  { id: 'json', label: 'JSON' },
  { id: 'csv', label: 'CSV' },
  { id: 'sql', label: 'SQL' },
];

const handleTilt = (e) => {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  el.style.transform = `perspective(800px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateZ(2px)`;
};

const resetTilt = (e) => {
  e.currentTarget.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
};

const DataGenerator = ({ theme = 'dark' }) => {
  const [description, setDescription] = useState('');
  const [systemInstructions, setSystemInstructions] = useState('');
  const [showSystem, setShowSystem] = useState(false);
  const [recordCount, setRecordCount] = useState(10);
  const [format, setFormat] = useState('json');
  const [viewMode, setViewMode] = useState('table');
  const [generatedData, setGeneratedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(true);
  const [showSchema, setShowSchema] = useState(false);
  const [columns, setColumns] = useState([{ name: '', type: 'string' }]);
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [description]);

  const buildPrompt = () => {
    const parts = [description.trim()];
    if (systemInstructions.trim()) parts.unshift(`System instructions: ${systemInstructions.trim()}`);
    const validCols = columns.filter((c) => c.name.trim());
    if (validCols.length) {
      parts.push(`Include columns: ${validCols.map((c) => `${c.name.trim()} (${c.type})`).join(', ')}`);
    }
    return parts.join('\n');
  };

  const generateData = async () => {
    if (!description.trim() || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/generate-data`, {
        description: buildPrompt(),
        record_count: recordCount,
      });
      setGeneratedData(response.data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Failed to generate dataset. Make sure the backend API is awake.');
    }
    setLoading(false);
  };

  const rows = useMemo(() => {
    if (!generatedData) return [];
    if (Array.isArray(generatedData)) return generatedData;
    if (Array.isArray(generatedData.data)) return generatedData.data;
    if (Array.isArray(generatedData.records)) return generatedData.records;
    return [];
  }, [generatedData]);

  const tableHeaders = useMemo(() => {
    if (!rows.length || typeof rows[0] !== 'object') return [];
    return Object.keys(rows[0]);
  }, [rows]);

  const formattedRaw = useMemo(() => {
    if (!generatedData) return '';
    if (format === 'json') return JSON.stringify(rows.length ? rows : generatedData, null, 2);
    if (format === 'csv' && tableHeaders.length) {
      const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      return [tableHeaders.join(','), ...rows.map((r) => tableHeaders.map((h) => esc(r[h])).join(','))].join('\n');
    }
    if (format === 'sql' && tableHeaders.length) {
      const cols = tableHeaders.join(', ');
      return rows
        .map((r) => {
          const vals = tableHeaders.map((h) => (typeof r[h] === 'number' ? r[h] : `'${String(r[h] ?? '').replace(/'/g, "''")}'`)).join(', ');
          return `INSERT INTO dataset (${cols}) VALUES (${vals});`;
        })
        .join('\n');
    }
    return JSON.stringify(generatedData, null, 2);
  }, [generatedData, rows, tableHeaders, format]);

  const handleCopy = () => {
    if (!formattedRaw) return;
    navigator.clipboard.writeText(formattedRaw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    if (!formattedRaw) return;
    const ext = format === 'csv' ? 'csv' : format === 'sql' ? 'sql' : 'json';
    const blob = new Blob([formattedRaw], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cognisuite_dataset.${ext}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="flex h-full w-full gap-2.5 overflow-hidden">
      {/* Center Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full gap-2.5">
        {/* Floating Glass Top Header */}
        <header className="glass-panel rounded-2xl h-12 shrink-0 px-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight whitespace-nowrap truncate" style={{ color: 'var(--text-primary)' }}>
            Data Generator
          </h2>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={handleCopy}
              disabled={!generatedData}
              title="Copy output"
              className="p-1.5 rounded-lg transition hover:opacity-80 disabled:opacity-30"
              style={{ color: 'var(--text-secondary)' }}
            >
              {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
            </button>
            <button
              onClick={handleDownload}
              disabled={!generatedData}
              title="Export file"
              className="p-1.5 rounded-lg transition hover:opacity-80 disabled:opacity-30"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Download size={15} />
            </button>
            <button
              onClick={() => { setGeneratedData(null); setError(''); }}
              disabled={!generatedData}
              title="Clear output"
              className="p-1.5 rounded-lg transition hover:opacity-80 disabled:opacity-30"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Trash2 size={15} />
            </button>
            <div className="h-4 w-px mx-1" style={{ backgroundColor: 'var(--border-glass)' }} />
            <button
              onClick={() => setShowSettings(!showSettings)}
              title="Toggle Run settings"
              className="p-1.5 rounded-lg transition"
              style={{ color: showSettings ? 'var(--accent)' : 'var(--text-secondary)', backgroundColor: showSettings ? 'var(--accent-soft)' : 'transparent' }}
            >
              <SlidersHorizontal size={15} />
            </button>
          </div>
        </header>

        {/* System / Schema Instructions Strip */}
        <div className="glass-panel rounded-xl px-4 py-2 shrink-0">
          <button
            onClick={() => setShowSystem(!showSystem)}
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            {showSystem ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            <span>System / Schema Instructions</span>
          </button>
          {showSystem && (
            <input
              type="text"
              value={systemInstructions}
              onChange={(e) => setSystemInstructions(e.target.value)}
              placeholder="Optional constraints, locale, or formatting rules (e.g., use realistic Japanese names)..."
              className="mt-2 w-full rounded-lg border px-3 py-1.5 text-xs outline-none"
              style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-primary)' }}
            />
          )}
        </div>

        {/* Open Spatial Output Canvas */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2 py-2">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400 backdrop-blur-md">
              {error}
            </div>
          )}

          {!generatedData || loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <HoloCore3D loading={loading} theme={theme} />
              <p className="text-sm font-semibold tracking-tight -mt-2" style={{ color: 'var(--text-primary)' }}>
                {loading ? 'Synthesizing structured dataset...' : 'Spatial AI Data Studio Ready'}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                {loading ? 'Streaming schema rows from Gemini API' : (
                  <>Pick a preset below or press <span className="font-mono">Ctrl + Enter</span> to run</>
                )}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  {rows.length} {rows.length === 1 ? 'record' : 'records'}
                </span>
                <div
                  className="flex items-center rounded-lg border p-0.5"
                  style={{ borderColor: 'var(--border-glass)', backgroundColor: 'var(--bg-input)' }}
                >
                  <button
                    onClick={() => setViewMode('table')}
                    className="flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition"
                    style={viewMode === 'table' ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' } : { color: 'var(--text-muted)' }}
                  >
                    <Table2 size={12} /> Table
                  </button>
                  <button
                    onClick={() => setViewMode('raw')}
                    className="flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition"
                    style={viewMode === 'raw' ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' } : { color: 'var(--text-muted)' }}
                  >
                    <Code2 size={12} /> {format.toUpperCase()}
                  </button>
                </div>
              </div>

              {viewMode === 'table' && tableHeaders.length > 0 ? (
                <div className="spatial-enter glass-panel rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b" style={{ backgroundColor: 'var(--bg-hover)', borderColor: 'var(--border-glass)' }}>
                        <tr>
                          {tableHeaders.map((h) => (
                            <th key={h} className="px-4 py-2.5 font-semibold font-mono" style={{ color: 'var(--accent)' }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y" style={{ borderColor: 'var(--border-glass)' }}>
                        {rows.map((row, i) => (
                          <tr key={i} className="transition-colors hover:bg-white/[0.03]">
                            {tableHeaders.map((h) => (
                              <td key={h} className="px-4 py-2.5 whitespace-nowrap font-mono text-[12px]" style={{ color: 'var(--text-primary)' }}>
                                {typeof row[h] === 'object' ? JSON.stringify(row[h]) : String(row[h] ?? '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <pre
                  className="spatial-enter glass-panel rounded-2xl p-4 text-xs font-mono whitespace-pre-wrap break-words overflow-x-auto leading-relaxed"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {formattedRaw}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Bottom Floating Frosted-Glass Composer */}
        <div className="shrink-0 pb-1">
          <div className="flex flex-wrap justify-center gap-2 mb-2.5 px-1">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDescription(p.prompt)}
                onMouseMove={handleTilt}
                onMouseLeave={resetTilt}
                className="tilt-3d rounded-full border px-3 py-1 text-[11px] font-medium backdrop-blur-md"
                style={{
                  backgroundColor: 'var(--bg-glass)',
                  borderColor: 'var(--border-glass)',
                  color: 'var(--text-secondary)',
                  boxShadow: 'inset 0 1px 0 var(--specular-top)',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="glass-composer flex items-end gap-3 rounded-2xl px-4 py-3">
            <textarea
              ref={textareaRef}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  e.preventDefault();
                  generateData();
                }
              }}
              placeholder="Describe the dataset you want to generate..."
              rows={2}
              className="flex-1 resize-none bg-transparent text-sm outline-none max-h-36 overflow-y-auto"
              style={{ color: 'var(--text-primary)' }}
            />
            <button
              onClick={generateData}
              disabled={loading || !description.trim()}
              className="btn-shimmer shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <span>Run</span>}
              {!loading && <CornerDownLeft size={12} />}
            </button>
          </div>
        </div>
      </div>

      {/* Right Floating Glass Run Settings Inspector */}
      {showSettings && (
        <aside className="glass-panel rounded-2xl w-[280px] shrink-0 flex flex-col h-full overflow-y-auto">
          <div className="h-12 shrink-0 border-b px-4 flex items-center justify-between" style={{ borderColor: 'var(--border-glass)' }}>
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Run settings
            </span>
          </div>

          <div className="p-4 space-y-5 text-xs">
            {/* Model Chip */}
            <div>
              <label className="block font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Model</label>
              <div
                className="rounded-xl border px-3 py-2 font-medium flex items-center justify-between"
                style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-primary)' }}
              >
                <span>Gemini API</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  Active
                </span>
              </div>
            </div>

            {/* Record Count Slider + Numeric Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="font-medium" style={{ color: 'var(--text-secondary)' }}>Record Count</label>
                <input
                  type="number"
                  value={recordCount}
                  onChange={(e) => setRecordCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                  min="1"
                  max="100"
                  className="w-14 rounded-lg border px-2 py-0.5 text-right font-mono outline-none"
                  style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-primary)' }}
                />
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={recordCount}
                onChange={(e) => setRecordCount(parseInt(e.target.value))}
                className="studio-slider w-full cursor-pointer"
              />
            </div>

            {/* Output Format Segmented Control */}
            <div>
              <label className="block font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Output Format</label>
              <div className="grid grid-cols-3 rounded-xl border p-0.5" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)' }}>
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className="py-1.5 rounded-lg font-medium whitespace-nowrap transition"
                    style={
                      format === f.id
                        ? { background: 'var(--active-gradient)', color: 'var(--active-text)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Structured Schema */}
            <div className="border-t pt-4" style={{ borderColor: 'var(--border-glass)' }}>
              <button
                type="button"
                onClick={() => setShowSchema(!showSchema)}
                className="w-full flex items-center justify-between font-medium"
                style={{ color: 'var(--text-primary)' }}
              >
                <span>Structured Schema</span>
                {showSchema ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
              {showSchema && (
                <div className="mt-3 space-y-2">
                  {columns.map((col, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="field"
                        value={col.name}
                        onChange={(e) => {
                          const next = [...columns];
                          next[idx].name = e.target.value;
                          setColumns(next);
                        }}
                        className="flex-1 min-w-0 rounded-lg border px-2 py-1 font-mono outline-none"
                        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-primary)' }}
                      />
                      <select
                        value={col.type}
                        onChange={(e) => {
                          const next = [...columns];
                          next[idx].type = e.target.value;
                          setColumns(next);
                        }}
                        className="rounded-lg border px-1.5 py-1 outline-none"
                        style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-primary)' }}
                      >
                        <option value="string">str</option>
                        <option value="number">num</option>
                        <option value="boolean">bool</option>
                        <option value="date">date</option>
                        <option value="email">email</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setColumns(columns.filter((_, i) => i !== idx))}
                        className="p-1 text-rose-400 hover:opacity-80"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setColumns([...columns, { name: '', type: 'string' }])}
                    className="inline-flex items-center gap-1 font-medium"
                    style={{ color: 'var(--accent)' }}
                  >
                    <Plus size={12} /> Add field
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};

export default DataGenerator;
