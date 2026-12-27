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
      className={`${collapsed ? 'w-14' : 'w-[220px]'} shrink-0 border-r flex flex-col justify-between transition-all duration-150 select-none`}
      style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-hairline)' }}
    >
      <div>
        <div className="h-12 flex items-center justify-between px-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          {!collapsed && (
            <div className="flex items-center gap-2">
              <Sparkles size={16} style={{ color: 'var(--accent)' }} />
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
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="p-2 space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center ${collapsed ? 'justify-center px-0' : 'gap-2.5 px-3'} py-2 rounded-full text-[13px] font-medium transition-colors`}
                style={
                  isActive
                    ? { backgroundColor: 'var(--bg-active-pill)', color: 'var(--accent)' }
                    : { color: 'var(--text-secondary)' }
                }
              >
                <Icon size={16} strokeWidth={1.75} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-2.5 border-t space-y-2" style={{ borderColor: 'var(--border-hairline)' }}>
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1.5'}`}>
          <div className="flex items-center gap-2 text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
            <span className={`h-2 w-2 rounded-full ${backendStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
            {!collapsed && <span>{backendStatus === 'online' ? 'API Connected' : 'Waking up...'}</span>}
          </div>
          {!collapsed && (
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title="Toggle theme"
              className="p-1.5 rounded-lg transition"
              style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-hover)' }}
            >
              {theme === 'light' ? <Moon size={13} /> : <Sun size={13} />}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
