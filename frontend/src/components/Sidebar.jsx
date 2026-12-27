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
    <aside className="w-72 shrink-0 border-r border-slate-200 bg-white flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200">
            <Sparkles size={20} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">CogniSuite</h1>
            <p className="text-xs font-medium text-slate-500">AI Productivity Studio</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-indigo-200/80'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Icon size={17} />
                </div>
                <div>
                  <div className="text-sm font-semibold leading-tight">{item.label}</div>
                  <div className="text-[11px] text-slate-400">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-500">
        <p className="font-semibold text-slate-700">FastAPI + Gemini AI</p>
        <p className="mt-0.5">6 integrated AI workflows</p>
      </div>
    </aside>
  );
};

export default Sidebar;
