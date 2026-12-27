import React, { useState, useMemo } from 'react';
import axios from 'axios';
import {
  Sparkles,
  Copy,
  Check,
  Download,
  RefreshCw,
  Table2,
  Code2,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Loader2,
  Database,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';

const PRESETS = [
  { label: 'E-commerce Users', prompt: 'E-commerce customer profiles with id, full_name, email, country, total_orders, and lifetime_value_usd' },
  { label: 'Support Tickets', prompt: 'Customer support tickets with ticket_id, customer_email, category, priority, status, and created_at' },
  { label: 'JLPT Vocab', prompt: 'Japanese JLPT N5/N4 vocabulary flashcards with kanji, hiragana, romaji, english_meaning, and example_sentence' },
  { label: 'Tech Job Listings', prompt: 'Software engineering job listings with job_id, title, company, location, tech_stack, and salary_range' },
];

const COUNTS = [10, 25, 50, 100];
const FORMATS = [
  { id: 'json', label: 'JSON' },
  { id: 'csv', label: 'CSV' },
  { id: 'sql', label: 'SQL' },
];

const DataGenerator = () => {
  const [description, setDescription] = useState('');
  const [recordCount, setRecordCount] = useState(10);
  const [format, setFormat] = useState('json');
  const [viewMode, setViewMode] = useState('table');
  const [generatedData, setGeneratedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [columns, setColumns] = useState([{ name: '', type: 'string' }]);
  const [sortConfig, setSortConfig] = useState({ key: null, dir: 'asc' });

  const buildPrompt = () => {
    const validCols = columns.filter((c) => c.name.trim());
    if (!validCols.length) return description;
    const schemaStr = validCols.map((c) => `${c.name.trim()} (${c.type})`).join(', ');
    return `${description}\nInclude columns: ${schemaStr}`;
  };

  const generateData = async () => {
    if (!description.trim()) return;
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

  const sortedRows = useMemo(() => {
    if (!sortConfig.key) return rows;
    return [...rows].sort((a, b) => {
      const av = a[sortConfig.key] ?? '';
      const bv = b[sortConfig.key] ?? '';
      if (av < bv) return sortConfig.dir === 'asc' ? -1 : 1;
      if (av > bv) return sortConfig.dir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, sortConfig]);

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
    navigator.clipboard.writeText(formattedRaw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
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

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* Left Config Panel (~38%) */}
      <div
        className="lg:col-span-5 rounded-2xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', boxShadow: 'var(--card-shadow)' }}
      >
        {/* Quick Presets */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2.5" style={{ color: 'var(--text-muted)' }}>
            Quick Presets
          </label>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDescription(p.prompt)}
                className="rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-90"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Dataset Description
            </label>
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{description.length} chars</span>
          </div>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the dataset, domain, and fields you want to generate..."
            rows={4}
            className="w-full rounded-xl border p-3 text-sm outline-none transition focus:ring-2 focus:ring-indigo-500/30"
            style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
          />
        </div>

        {/* Record Count & Format */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Records
            </label>
            <div className="flex flex-nowrap items-center gap-1.5">
              {COUNTS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setRecordCount(c)}
                  className="rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition"
                  style={
                    recordCount === c
                      ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: '#fff' }
                      : { backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                  }
                >
                  {c}
                </button>
              ))}
              <input
                type="number"
                value={recordCount}
                onChange={(e) => setRecordCount(Math.max(1, Math.min(1000, parseInt(e.target.value) || 1)))}
                min="1"
                max="1000"
                className="w-16 rounded-lg border px-2.5 py-1.5 text-xs font-semibold font-mono outline-none"
                style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
              Output Format
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id)}
                  className="h-8 rounded-lg border px-2 text-xs font-semibold whitespace-nowrap transition flex items-center justify-center"
                  style={
                    format === f.id
                      ? { backgroundColor: 'var(--accent)', borderColor: 'var(--accent)', color: '#fff' }
                      : { backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Collapsible Custom Schema */}
        <div className="rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
          <button
            type="button"
            onClick={() => setShowSchema(!showSchema)}
            className="w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span>Custom Columns / Schema (Optional)</span>
            {showSchema ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
          {showSchema && (
            <div className="border-t p-3 space-y-2" style={{ borderColor: 'var(--border-color)' }}>
              {columns.map((col, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="column_name"
                    value={col.name}
                    onChange={(e) => {
                      const next = [...columns];
                      next[idx].name = e.target.value;
                      setColumns(next);
                    }}
                    className="flex-1 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                  />
                  <select
                    value={col.type}
                    onChange={(e) => {
                      const next = [...columns];
                      next[idx].type = e.target.value;
                      setColumns(next);
                    }}
                    className="rounded-lg border px-2 py-1.5 text-xs outline-none"
                    style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                  >
                    <option value="string">string</option>
                    <option value="number">number</option>
                    <option value="boolean">boolean</option>
                    <option value="date">date</option>
                    <option value="email">email</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setColumns(columns.filter((_, i) => i !== idx))}
                    className="p-1 text-rose-500 hover:opacity-80"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setColumns([...columns, { name: '', type: 'string' }])}
                className="inline-flex items-center gap-1 text-xs font-semibold"
                style={{ color: 'var(--accent)' }}
              >
                <Plus size={13} /> Add Column
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        <button
          onClick={generateData}
          disabled={loading || !description.trim()}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95 disabled:opacity-50"
        >
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
          {loading ? 'Generating Dataset...' : 'Generate Dataset'}
        </button>
      </div>

      {/* Right Output & Preview Panel (~62%) */}
      <div
        className="lg:col-span-7 rounded-2xl border overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', boxShadow: 'var(--card-shadow)' }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-1.5 rounded-lg border p-1" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition"
              style={viewMode === 'table' ? { backgroundColor: 'var(--bg-surface)', color: 'var(--accent)' } : { color: 'var(--text-secondary)' }}
            >
              <Table2 size={14} /> Table View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('raw')}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition"
              style={viewMode === 'raw' ? { backgroundColor: 'var(--bg-surface)', color: 'var(--accent)' } : { color: 'var(--text-secondary)' }}
            >
              <Code2 size={14} /> Raw {format.toUpperCase()}
            </button>
          </div>

          {generatedData && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
              >
                {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
              >
                <Download size={13} /> Download
              </button>
              <button
                type="button"
                onClick={generateData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
              >
                <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Regenerate
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-auto p-5">
          {!generatedData ? (
            <div className="relative rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-color)' }}>
              <table className="w-full text-left text-xs opacity-45 select-none">
                <thead className="border-b" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}>
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold uppercase tracking-wider font-mono">id</th>
                    <th className="px-3.5 py-2.5 font-semibold uppercase tracking-wider">name</th>
                    <th className="px-3.5 py-2.5 font-semibold uppercase tracking-wider">email</th>
                    <th className="px-3.5 py-2.5 font-semibold uppercase tracking-wider">status</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono" style={{ borderColor: 'var(--border-color)' }}>
                  <tr><td className="px-3.5 py-3">usr_01</td><td className="px-3.5 py-3 font-sans">Aarav Sharma</td><td className="px-3.5 py-3">aarav@example.com</td><td className="px-3.5 py-3">active</td></tr>
                  <tr><td className="px-3.5 py-3">usr_02</td><td className="px-3.5 py-3 font-sans">Mei Takahashi</td><td className="px-3.5 py-3">mei.t@example.jp</td><td className="px-3.5 py-3">active</td></tr>
                  <tr><td className="px-3.5 py-3">usr_03</td><td className="px-3.5 py-3 font-sans">Liam Patel</td><td className="px-3.5 py-3">liam.p@example.io</td><td className="px-3.5 py-3">pending</td></tr>
                </tbody>
              </table>
              <div className="absolute inset-0 flex items-center justify-center backdrop-blur-[1px]">
                <div
                  className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-sm"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                >
                  <Database size={14} style={{ color: 'var(--accent)' }} />
                  Pick a preset or click Generate to populate live data
                </div>
              </div>
            </div>
          ) : viewMode === 'table' && tableHeaders.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}>
                  <tr>
                    {tableHeaders.map((h) => (
                      <th
                        key={h}
                        onClick={() => toggleSort(h)}
                        className="cursor-pointer px-3.5 py-2.5 font-semibold uppercase tracking-wider select-none"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {h} {sortConfig.key === h ? (sortConfig.dir === 'asc' ? '↑' : '↓') : ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
                  {sortedRows.map((row, i) => (
                    <tr key={i} className="transition hover:opacity-90">
                      {tableHeaders.map((h) => (
                        <td key={h} className="px-3.5 py-2.5 whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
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
              className="rounded-xl border p-4 text-xs font-mono overflow-x-auto leading-relaxed"
              style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
            >
              {formattedRaw}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataGenerator;
