import React, { useState, useEffect } from 'react';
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

function App() {
  const [activeTab, setActiveTab] = useState('data-generator');
  const [backendStatus, setBackendStatus] = useState('checking');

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
    <div className="flex h-screen bg-slate-50 text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{meta.title}</h2>
            <p className="text-xs text-slate-500">{meta.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium">
            <span className={`h-2 w-2 rounded-full ${backendStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
            <span className="text-slate-600">
              {backendStatus === 'online' ? 'API Connected' : 'API Waking Up...'}
            </span>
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
