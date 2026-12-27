import React, { useState } from 'react';
import { Server, Palette, Sliders, Check, Sun, Moon, Flower2 } from 'lucide-react';

const Settings = ({ theme = 'dark', setTheme }) => {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cognisuite-settings') || '{}');
      return {
        apiUrl: saved.apiUrl || import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com',
        autoSave: saved.autoSave ?? true,
        notifications: saved.notifications ?? true,
      };
    } catch {
      return {
        apiUrl: import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com',
        autoSave: true,
        notifications: true,
      };
    }
  });
  const [savedToast, setSavedToast] = useState(false);

  const handleSettingChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const saveSettings = () => {
    localStorage.setItem('cognisuite-settings', JSON.stringify(settings));
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* API Connection */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Server size={16} style={{ color: 'var(--accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            API Connection
          </h3>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            Backend API URL
          </label>
          <input
            type="text"
            value={settings.apiUrl}
            onChange={(e) => handleSettingChange('apiUrl', e.target.value)}
            className="w-full rounded-xl border px-3.5 py-2.5 text-xs font-mono outline-none transition focus:ring-2 focus:ring-indigo-500/30"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-glass)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>

      {/* Appearance */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette size={16} style={{ color: 'var(--accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Appearance
          </h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setTheme && setTheme('dark')}
            className="flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition"
            style={
              theme === 'dark'
                ? { background: 'var(--active-gradient)', borderColor: 'var(--active-border)', color: 'var(--active-text)' }
                : { backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-secondary)' }
            }
          >
            <Moon size={14} /> Obsidian
          </button>
          <button
            type="button"
            onClick={() => setTheme && setTheme('frost')}
            className="flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition"
            style={
              theme === 'frost'
                ? { background: 'var(--active-gradient)', borderColor: 'var(--active-border)', color: 'var(--active-text)' }
                : { backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-secondary)' }
            }
          >
            <Sun size={14} /> Frost
          </button>
          <button
            type="button"
            onClick={() => setTheme && setTheme('sakura')}
            className="flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold transition"
            style={
              theme === 'sakura'
                ? { background: 'var(--active-gradient)', borderColor: 'var(--active-border)', color: 'var(--active-text)' }
                : { backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-glass)', color: 'var(--text-secondary)' }
            }
          >
            <Flower2 size={14} /> Sakura
          </button>
        </div>
      </div>

      {/* Preferences */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders size={16} style={{ color: 'var(--accent)' }} />
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Preferences
          </h3>
        </div>

        <label className="flex items-center justify-between cursor-pointer py-1">
          <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Enable Auto-save
          </span>
          <input
            type="checkbox"
            checked={settings.autoSave}
            onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
            className="h-4 w-4 rounded cursor-pointer"
            style={{ accentColor: 'var(--accent-solid)' }}
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer py-1">
          <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
            Enable Notifications
          </span>
          <input
            type="checkbox"
            checked={settings.notifications}
            onChange={(e) => handleSettingChange('notifications', e.target.checked)}
            className="h-4 w-4 rounded cursor-pointer"
            style={{ accentColor: 'var(--accent-solid)' }}
          />
        </label>

        <div className="pt-2 flex items-center gap-3">
          <button
            onClick={saveSettings}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white"
          >
            {savedToast ? <Check size={14} /> : null}
            {savedToast ? 'Settings Saved' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
