import React, { useState, useEffect } from 'react';
import { Sun, Leaf, Moon } from 'lucide-react';
import Sidebar from './components/Sidebar';
import DataGenerator from './components/DataGenerator';
import DocInspector from './components/DocInspector';
import CodeAnalyzer from './components/CodeAnalyzer';
import VoiceAssistant from './components/VoiceAssistant';
import SVGEditor from './components/SVGEditor';
import Settings from './components/Settings';

const TAB_META = {
  'data-generator': { title: 'Data Generator', subtitle: 'Generate structured synthetic datasets with AI' },
  'doc-inspector': { title: 'Doc Inspector', subtitle: 'Analyze and query PDF & DOCX documents' },
  'code-analyzer': { title: 'Code Analyzer', subtitle: 'Inspect, review, and optimize source code' },
  'voice-assistant': { title: 'Voice Assistant', subtitle: 'Interactive speech-to-text and voice synthesis' },
  'svg-editor': { title: 'SVG Editor', subtitle: 'Edit and preview vector graphics in real time' },
  'settings': { title: 'Settings', subtitle: 'Configure API keys and workspace preferences' },
};

const THEMES = [
  { id: 'light', label: 'Light Studio', icon: Sun },
  { id: 'matcha', label: 'Soft Matcha', icon: Leaf },
  { id: 'dark', label: 'Midnight Dark', icon: Moon },
];

function App() {
  const [activeTab, setActiveTab] = useState('data-generator');
  const [backendStatus, setBackendStatus] = useState('checking');
  const [theme, setTheme] = useState(() => localStorage.getItem('cognisuite_theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cognisuite_theme', theme);
  }, [theme]);

  useEffect(() => {
    const apiUrl = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';
    fetch(`${apiUrl}/`)
      .then((res) => setBackendStatus(res.ok ? 'online' : 'waking'))
      .catch(() => setBackendStatus('waking'));
  }, []);

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'data-generator':
        return <DataGenerator />;
      case 'doc-inspector':
        return <DocInspector />;
      case 'code-analyzer':
        return <CodeAnalyzer />;
      case 'voice-assistant':
        return <VoiceAssistant />;
      case 'svg-editor':
        return <SVGEditor />;
      case 'settings':
        return <Settings />;
      default:
        return <DataGenerator />;
    }
  };

  const meta = TAB_META[activeTab] || TAB_META['data-generator'];

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header
          className="px-7 py-3.5 flex items-center justify-between border-b backdrop-blur-md"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
        >
          <div>
            <h2 className="text-base font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>{meta.title}</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{meta.subtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            {/* Compact Theme Toggle */}
            <div
              className="flex items-center gap-1 rounded-full border p-1"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)' }}
            >
              {THEMES.map((t) => {
                const Icon = t.icon;
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    title={t.label}
                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      active ? 'shadow-sm' : 'opacity-65 hover:opacity-100'
                    }`}
                    style={active ? { backgroundColor: 'var(--bg-surface)', color: 'var(--accent)' } : { color: 'var(--text-secondary)' }}
                  >
                    <Icon size={13} strokeWidth={1.75} />
                    <span className="hidden md:inline">{t.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* API Status Pill */}
            <div
              className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
            >
              <span className={`h-2 w-2 rounded-full ${backendStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
              <span>{backendStatus === 'online' ? 'API Connected' : 'API Waking Up...'}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {renderActiveComponent()}
        </main>
      </div>
    </div>
  );
}

export default App;
