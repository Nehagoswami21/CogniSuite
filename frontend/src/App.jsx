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
        {theme === 'sakura' ? (
          <>
            {/* Warm Golden-Rose Sunlight Rays */}
            <div
              className="aurora-blob-1 absolute -top-36 left-1/3 h-[720px] w-[220px] rotate-[24deg] blur-[75px]"
              style={{ background: 'linear-gradient(180deg, rgba(254,226,226,0.34), rgba(244,114,182,0.16), transparent)' }}
            />
            <div
              className="aurora-blob-2 absolute -top-24 left-[44%] h-[640px] w-[140px] rotate-[24deg] blur-[65px]"
              style={{ background: 'linear-gradient(180deg, rgba(253,230,138,0.22), rgba(249,168,212,0.14), transparent)' }}
            />
            {/* Stylized Sakura Tree Branch & Blossoms Silhouette */}
            <svg
              viewBox="0 0 1200 700"
              className="absolute inset-0 w-full h-full opacity-75"
              preserveAspectRatio="xMinYMin slice"
            >
              <defs>
                <radialGradient id="sakuraBloom" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fbcfe8" stopOpacity="0.9" />
                  <stop offset="65%" stopColor="#f472b6" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#9d174d" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Main Trunk & Branches */}
              <path
                d="M120,720 Q150,480 220,300 Q260,180 420,95 Q540,40 680,15"
                fill="none"
                stroke="#231428"
                strokeWidth="26"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M205,330 Q330,245 485,205 Q585,180 680,188"
                fill="none"
                stroke="#231428"
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.65"
              />
              <path
                d="M280,210 Q380,120 510,80"
                fill="none"
                stroke="#231428"
                strokeWidth="8"
                strokeLinecap="round"
                opacity="0.6"
              />
              {/* Soft Blossom Clusters */}
              {[
                { cx: 140, cy: 65, r: 95 },
                { cx: 260, cy: 48, r: 110 },
                { cx: 380, cy: 75, r: 105 },
                { cx: 510, cy: 45, r: 115 },
                { cx: 635, cy: 35, r: 90 },
                { cx: 470, cy: 175, r: 78 },
                { cx: 595, cy: 192, r: 68 },
                { cx: 335, cy: 140, r: 75 },
              ].map((b, i) => (
                <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill="url(#sakuraBloom)" />
              ))}
            </svg>
            {/* Ambient Twinkling Rose-Gold Sparkles */}
            {[
              { top: '16%', left: '58%', delay: '0s' },
              { top: '34%', left: '72%', delay: '1.2s' },
              { top: '58%', left: '28%', delay: '2.1s' },
              { top: '72%', left: '64%', delay: '0.8s' },
              { top: '44%', left: '44%', delay: '1.6s' },
            ].map((s, idx) => (
              <span
                key={idx}
                className="frost-star absolute h-1.5 w-1.5 rounded-full bg-rose-200 shadow-[0_0_10px_2px_rgba(251,207,232,0.9)]"
                style={{ top: s.top, left: s.left, animationDelay: s.delay }}
              />
            ))}
          </>
        ) : theme !== 'frost' ? (
          <>
            <div
              className="aurora-blob-1 absolute -top-28 left-1/4 h-[460px] w-[460px] rounded-full blur-[110px]"
              style={{ background: 'rgba(79, 70, 229, 0.24)' }}
            />
            <div
              className="aurora-blob-2 absolute top-1/3 -right-20 h-[440px] w-[440px] rounded-full blur-[120px]"
              style={{ background: 'rgba(139, 92, 246, 0.2)' }}
            />
            <div
              className="aurora-blob-3 absolute -bottom-28 left-1/3 h-[400px] w-[400px] rounded-full blur-[100px]"
              style={{ background: 'rgba(14, 165, 233, 0.16)' }}
            />
          </>
        ) : (
          <>
            {/* Diagonal Sunbeam Refraction Rays */}
            <div
              className="aurora-blob-1 absolute -top-40 right-1/4 h-[760px] w-[180px] -rotate-[32deg] blur-[60px]"
              style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.32), rgba(125,211,252,0.16), transparent)' }}
            />
            <div
              className="aurora-blob-2 absolute -top-24 right-[12%] h-[680px] w-[130px] -rotate-[32deg] blur-[55px]"
              style={{ background: 'linear-gradient(180deg, rgba(224,242,254,0.28), rgba(56,189,248,0.12), transparent)' }}
            />
            {/* Ambient Cyan Center Glow & Bottom Frost Mist */}
            <div
              className="aurora-blob-3 absolute top-1/3 left-1/2 -translate-x-1/2 h-[420px] w-[520px] rounded-full blur-[110px]"
              style={{ background: 'rgba(125, 211, 252, 0.28)' }}
            />
            <div
              className="absolute -bottom-24 inset-x-0 h-56 blur-[75px]"
              style={{ background: 'linear-gradient(0deg, rgba(186,230,253,0.32), transparent)' }}
            />
            {/* Twinkling Starlight Dust */}
            {[
              { top: '12%', left: '18%', delay: '0s' },
              { top: '24%', left: '74%', delay: '1.1s' },
              { top: '38%', left: '44%', delay: '0.5s' },
              { top: '52%', left: '62%', delay: '2.2s' },
              { top: '68%', left: '28%', delay: '0.7s' },
              { top: '78%', left: '70%', delay: '1.7s' },
              { top: '18%', left: '88%', delay: '2.9s' },
              { top: '84%', left: '14%', delay: '1.4s' },
            ].map((s, idx) => (
              <span
                key={idx}
                className="frost-star absolute h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_12px_2px_rgba(255,255,255,0.95)]"
                style={{ top: s.top, left: s.left, animationDelay: s.delay }}
              />
            ))}
          </>
        )}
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
