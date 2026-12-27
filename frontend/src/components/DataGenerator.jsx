import React, { useState, useMemo } from 'react';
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
  Sparkles,
  CornerDownLeft,
} from 'lucide-react';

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

const DataGenerator = () => {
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
    <div className="flex h-full w-full overflow-hidden">
      {/* Center Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Slim 48px Top Header */}
        <header
          className="h-12 shrink-0 border-b px-5 flex items-center justify-between"
          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Data Generator</h2>
            {generatedData && (
              <div className="flex items-center rounded-lg border p-0.5" style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-panel)' }}>
                <button
                  onClick={() => setViewMode('table')}
                  className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition"
                  style={viewMode === 'table' ? { backgroundColor: 'var(--bg-canvas)', color: 'var(--accent)' } : { color: 'var(--text-muted)' }}
                >
                  <Table2 size={12} /> Table
                </button>
                <button
                  onClick={() => setViewMode('raw')}
                  className="flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition"
                  style={viewMode === 'raw' ? { backgroundColor: 'var(--bg-canvas)', color: 'var(--accent)' } : { color: 'var(--text-muted)' }}
                >
                  <Code2 size={12} /> {format.toUpperCase()}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleCopy}
              disabled={!generatedData}
              title="Copy output"
              className="p-1.5 rounded-lg transition disabled:opacity-35"
              style={{ color: 'var(--text-secondary)' }}
            >
              {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
            </button>
            <button
              onClick={handleDownload}
              disabled={!generatedData}
              title="Export file"
              className="p-1.5 rounded-lg transition disabled:opacity-35"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Download size={15} />
            </button>
            <button
              onClick={() => { setGeneratedData(null); setError(''); }}
              disabled={!generatedData}
              title="Clear output"
              className="p-1.5 rounded-lg transition disabled:opacity-35"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Trash2 size={15} />
            </button>
            <div className="h-4 w-px mx-1" style={{ backgroundColor: 'var(--border-hairline)' }} />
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
        <div className="border-b px-5 py-2" style={{ borderColor: 'var(--border-hairline)' }}>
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
              style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            />
          )}
        </div>

        {/* Main Output Area */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {error && (
            <div className="mb-4 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-500">
              {error}
            </div>
          )}

          {!generatedData ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <Sparkles size={24} className="mb-2.5" style={{ color: 'var(--accent)' }} />
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Describe a dataset below to start generating
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                Press <span className="font-mono">Ctrl + Enter</span> to run
              </p>
            </div>
          ) : viewMode === 'table' && tableHeaders.length > 0 ? (
            <div className="overflow-x-auto rounded-lg border" style={{ borderColor: 'var(--border-hairline)' }}>
              <table className="w-full text-left text-xs">
                <thead className="border-b" style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)' }}>
                  <tr>
                    {tableHeaders.map((h) => (
                      <th key={h} className="px-3.5 py-2 font-semibold font-mono" style={{ color: 'var(--text-secondary)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      {tableHeaders.map((h) => (
                        <td key={h} className="px-3.5 py-2 whitespace-nowrap font-mono text-[12px]" style={{ color: 'var(--text-primary)' }}>
                          {typeof row[h] === 'object' ? JSON.stringify(row[h]) : String(row[h] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <pre
              className="rounded-lg border p-4 text-xs font-mono overflow-x-auto leading-relaxed"
              style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
            >
              {formattedRaw}
            </pre>
          )}
        </div>

        {/* Bottom Anchored AI Studio Composer */}
        <div className="shrink-0 px-6 pb-4 pt-2">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDescription(p.prompt)}
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition hover:opacity-80"
                style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            className="flex items-end gap-3 rounded-2xl border px-4 py-2.5"
            style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)' }}
          >
            <textarea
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
              className="flex-1 resize-none bg-transparent text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
            <button
              onClick={generateData}
              disabled={loading || !description.trim()}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition disabled:opacity-40"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <span>Run</span>}
              {!loading && <CornerDownLeft size={12} />}
            </button>
          </div>
        </div>
      </div>

      {/* Right Run Settings Inspector Panel */}
      {showSettings && (
        <aside
          className="w-[280px] shrink-0 border-l flex flex-col h-full overflow-y-auto"
          style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="h-12 shrink-0 border-b px-4 flex items-center justify-between" style={{ borderColor: 'var(--border-hairline)' }}>
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
              Run settings
            </span>
          </div>

          <div className="p-4 space-y-5 text-xs">
            {/* Model Chip */}
            <div>
              <label className="block font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Model</label>
              <div
                className="rounded-lg border px-3 py-2 font-medium flex items-center justify-between"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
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
                <label className="font-medium" style={{ color: 'var(--text-muted)' }}>Record Count</label>
                <input
                  type="number"
                  value={recordCount}
                  onChange={(e) => setRecordCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                  min="1"
                  max="100"
                  className="w-14 rounded-md border px-2 py-0.5 text-right font-mono outline-none"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                />
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={recordCount}
                onChange={(e) => setRecordCount(parseInt(e.target.value))}
                className="w-full accent-[#1a73e8]"
              />
            </div>

            {/* Output Format Segmented Control */}
            <div>
              <label className="block font-medium mb-1.5" style={{ color: 'var(--text-muted)' }}>Output Format</label>
              <div className="grid grid-cols-3 rounded-lg border p-0.5" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}>
                {FORMATS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className="py-1.5 rounded-md font-medium whitespace-nowrap transition"
                    style={format === f.id ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' } : { color: 'var(--text-secondary)' }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Structured Schema */}
            <div className="border-t pt-4" style={{ borderColor: 'var(--border-hairline)' }}>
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
                        className="flex-1 min-w-0 rounded-md border px-2 py-1 font-mono outline-none"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                      <select
                        value={col.type}
                        onChange={(e) => {
                          const next = [...columns];
                          next[idx].type = e.target.value;
                          setColumns(next);
                        }}
                        className="rounded-md border px-1.5 py-1 outline-none"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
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
                        className="p-1 text-rose-500"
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
