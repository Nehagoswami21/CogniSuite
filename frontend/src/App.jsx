import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DataGenerator from './components/DataGenerator';
import DocInspector from './components/DocInspector';
import CodeAnalyzer from './components/CodeAnalyzer';
import VoiceAssistant from './components/VoiceAssistant';
import SVGEditor from './components/SVGEditor';
import Settings from './components/Settings';

const TAB_TITLES = {
  'data-generator': 'Data Generator',
  'doc-inspector': 'Doc Inspector',
  'code-analyzer': 'Code Analyzer',
  'voice-assistant': 'Voice Assistant',
  'svg-editor': 'SVG Editor',
  'settings': 'Settings',
};

function App() {
  const [activeTab, setActiveTab] = useState('data-generator');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('cognisuite_spatial_theme');
    if (saved === 'light') return 'frost';
    return saved || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cognisuite_spatial_theme', theme);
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
        return <DataGenerator theme={theme} />;
      case 'doc-inspector':
        return <DocInspector />;
      case 'code-analyzer':
        return <CodeAnalyzer />;
      case 'voice-assistant':
        return <VoiceAssistant />;
      case 'svg-editor':
        return <SVGEditor />;
      case 'settings':
        return <Settings theme={theme} setTheme={setTheme} />;
      default:
        return <DataGenerator theme={theme} />;
    }
  };

  return (
    <div
      className="theme-transition relative flex w-screen h-screen overflow-hidden p-2.5 gap-2.5"
      style={{ background: 'var(--bg-obsidian)', color: 'var(--text-primary)' }}
    >
      {/* Volumetric Aurora Lighting */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="aurora-blob-1 absolute -top-28 left-1/4 h-[460px] w-[460px] rounded-full blur-[110px]"
          style={{
            background: theme !== 'frost' ? 'rgba(79, 70, 229, 0.24)' : 'rgba(186, 230, 253, 0.85)',
          }}
        />
        <div
          className="aurora-blob-2 absolute top-1/3 -right-20 h-[440px] w-[440px] rounded-full blur-[120px]"
          style={{
            background: theme !== 'frost' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(224, 231, 255, 0.9)',
          }}
        />
        <div
          className="aurora-blob-3 absolute -bottom-28 left-1/3 h-[400px] w-[400px] rounded-full blur-[100px]"
          style={{
            background: theme !== 'frost' ? 'rgba(14, 165, 233, 0.16)' : 'rgba(255, 255, 255, 0.95)',
          }}
        />
      </div>

      <div className="relative z-10 flex w-full h-full gap-2.5">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          theme={theme}
          setTheme={setTheme}
          backendStatus={backendStatus}
        />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {activeTab !== 'data-generator' && (
            <header className="glass-panel rounded-2xl h-12 shrink-0 px-5 mb-2.5 flex items-center justify-between">
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {TAB_TITLES[activeTab] || 'CogniSuite'}
              </h2>
            </header>
          )}

          <main className={`flex-1 min-h-0 ${activeTab === 'data-generator' ? 'overflow-hidden' : 'glass-panel rounded-2xl overflow-y-auto p-6'}`}>
            {renderActiveComponent()}
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
