import React from 'react';
import { Database, FileText, Code, Mic, Palette, Settings, Sparkles } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'data-generator', label: 'Data Generator', desc: 'Synthetic datasets', icon: Database },
    { id: 'doc-inspector', label: 'Doc Inspector', desc: 'PDF & DOCX QA', icon: FileText },
    { id: 'code-analyzer', label: 'Code Analyzer', desc: 'Review & refactor', icon: Code },
    { id: 'voice-assistant', label: 'Voice Assistant', desc: 'Speech & TTS', icon: Mic },
    { id: 'svg-editor', label: 'SVG Editor', desc: 'Vector studio', icon: Palette },
    { id: 'settings', label: 'Settings', desc: 'API & preferences', icon: Settings },
  ];

  return (
    <aside
      className="w-64 shrink-0 border-r flex flex-col justify-between p-4"
      style={{ backgroundColor: 'var(--bg-sidebar)', borderColor: 'var(--border-color)' }}
    >
      <div>
        <div className="flex items-center gap-2.5 px-2 mb-7">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Sparkles size={18} strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>CogniSuite</h1>
            <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>AI Productivity Studio</p>
          </div>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-150"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--bg-surface)',
                        color: 'var(--text-primary)',
                        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08), 0 0 0 1px var(--border-color)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <div
                  className="p-1.5 rounded-lg transition-colors"
                  style={
                    isActive
                      ? { backgroundColor: 'var(--accent)', color: '#ffffff' }
                      : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-muted)' }
                  }
                >
                  <Icon size={15} strokeWidth={1.75} />
                </div>
                <div>
                  <div className="text-[13px] font-semibold leading-tight">{item.label}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div
        className="rounded-xl border p-3 text-xs"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
      >
        <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>FastAPI + Gemini AI</p>
        <p className="mt-0.5 text-[11px]">6 integrated AI workflows</p>
      </div>
    </aside>
  );
};

export default Sidebar;
