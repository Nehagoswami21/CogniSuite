import React, { useState, useRef } from 'react';
import axios from 'axios';
import { FileText, UploadCloud, Sparkles, CheckCircle2, Loader2, FileCheck } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';

const DocInspector = () => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (selected) => {
    if (!selected) return;
    setFile(selected);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_URL}/api/upload-doc`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUploadResult(response.data);
      setInspection(null);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error uploading document. Make sure the backend API is awake.');
    }
    setLoading(false);
  };

  const inspectDocument = async () => {
    if (!uploadResult) return;
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API_URL}/api/inspect-doc`, {
        file_id: uploadResult.file_id,
      });
      setInspection(response.data);
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error inspecting document.');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Frosted-Glass Drag & Drop Upload Zone */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: isDragging ? 'var(--accent)' : 'var(--border-glass)',
            boxShadow: isDragging ? '0 0 24px -4px var(--accent-soft)' : 'none',
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
            className="hidden"
          />
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent)',
              boxShadow: '0 0 22px -4px var(--accent-soft)',
            }}
          >
            {file ? <FileCheck size={22} /> : <UploadCloud size={22} />}
          </div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {file ? file.name : 'Drag & drop a document here, or click to browse'}
          </p>
          <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
            {file ? `${(file.size / 1024).toFixed(1)} KB • Ready to upload` : 'Supported formats: PDF, DOCX, TXT'}
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleFileUpload}
            disabled={loading || !file}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            {loading && !uploadResult ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
            {loading && !uploadResult ? 'Uploading...' : 'Upload Document'}
          </button>

          {uploadResult && (
            <button
              onClick={inspectDocument}
              disabled={loading}
              className="btn-shimmer inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
              {loading ? 'Inspecting...' : 'Inspect with AI'}
            </button>
          )}
        </div>
      </div>

      {/* Upload Confirmation */}
      {uploadResult && (
        <div className="spatial-enter glass-panel rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
              <CheckCircle2 size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {uploadResult.filename}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Type: {uploadResult.file_type} • Uploaded {new Date(uploadResult.upload_time).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Inspection Output */}
      {inspection && (
        <div className="spatial-enter glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <FileText size={16} style={{ color: 'var(--accent)' }} />
            <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Document Analysis
            </h3>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
              Summary
            </h4>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {inspection.summary}
            </p>
          </div>

          {Array.isArray(inspection.key_points) && inspection.key_points.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Key Points
              </h4>
              <ul className="space-y-1.5 text-sm list-disc list-inside" style={{ color: 'var(--text-secondary)' }}>
                {inspection.key_points.map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {inspection.text_content && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                Text Content Preview
              </h4>
              <pre
                className="rounded-xl border p-4 text-xs font-mono max-h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-glass)',
                  color: 'var(--text-primary)',
                }}
              >
                {inspection.text_content}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DocInspector;
