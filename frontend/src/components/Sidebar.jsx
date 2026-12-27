import React from 'react';
import {
  Database,
  FileText,
  Code,
  Mic,
  Palette,
  Settings,
  Sparkles,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

const handleTilt = (e) => {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  el.style.transform = `perspective(800px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateZ(2px)`;
};

const resetTilt = (e) => {
  e.currentTarget.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
};

const Sidebar = ({ activeTab, setActiveTab, collapsed, setCollapsed, theme, setTheme, backendStatus }) => {
  const menuItems = [
    { id: 'data-generator', label: 'Data Generator', icon: Database },
    { id: 'doc-inspector', label: 'Doc Inspector', icon: FileText },
    { id: 'code-analyzer', label: 'Code Analyzer', icon: Code },
    { id: 'voice-assistant', label: 'Voice Assistant', icon: Mic },
    { id: 'svg-editor', label: 'SVG Editor', icon: Palette },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`${collapsed ? 'w-14' : 'w-[220px]'} glass-panel rounded-2xl shrink-0 flex flex-col justify-between transition-all duration-200 select-none overflow-hidden`}
    >
      <div>
        <div
          className="h-12 flex items-center justify-between px-3 border-b"
          style={{ borderColor: 'var(--border-glass)' }}
        >
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm">
                <Sparkles size={13} />
              </div>
              <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                CogniSuite
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg transition hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
        </div>

        <nav className="p-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                onMouseMove={handleTilt}
                onMouseLeave={resetTilt}
                title={collapsed ? item.label : undefined}
                className={`tilt-3d w-full flex items-center ${collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'} py-2 rounded-xl text-[13px] font-medium ${
                  isActive ? 'active-nav-beam' : 'border border-transparent'
                }`}
                style={{
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                <Icon size={15} strokeWidth={1.75} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-2.5 border-t" style={{ borderColor: 'var(--border-glass)' }}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1'}`}>
          <div className="flex items-center gap-2 text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
            <span className={`h-2 w-2 rounded-full ${backendStatus === 'online' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400 animate-pulse'}`} />
            {!collapsed && <span>{backendStatus === 'online' ? 'API Connected' : 'Waking up...'}</span>}
          </div>
          {!collapsed && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title={theme === 'dark' ? 'Switch to Frosted Light' : 'Switch to Obsidian Dark'}
              className="p-1.5 rounded-lg border transition hover:opacity-85"
              style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-hover)', borderColor: 'var(--border-glass)' }}
            >
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
