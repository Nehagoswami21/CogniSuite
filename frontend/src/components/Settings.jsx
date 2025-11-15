import React, { useState } from 'react';

const Settings = () => {
  const [settings, setSettings] = useState({
    apiUrl: 'http://localhost:8000',
    theme: 'light',
    autoSave: true,
    notifications: true
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = () => {
    localStorage.setItem('cognisuite-settings', JSON.stringify(settings));
    alert('Settings saved successfully!');
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Settings</h2>
      
      <div className="bg-white rounded-lg shadow p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">API URL</label>
            <input
              type="text"
              value={settings.apiUrl}
              onChange={(e) => handleSettingChange('apiUrl', e.target.value)}
              className="w-full p-3 border rounded-lg"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Theme</label>
            <select
              value={settings.theme}
              onChange={(e) => handleSettingChange('theme', e.target.value)}
              className="w-full p-3 border rounded-lg"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="autoSave"
              checked={settings.autoSave}
              onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
              className="mr-3"
            />
            <label htmlFor="autoSave" className="text-sm font-medium">
              Enable Auto-save
            </label>
          </div>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              id="notifications"
              checked={settings.notifications}
              onChange={(e) => handleSettingChange('notifications', e.target.checked)}
              className="mr-3"
            />
            <label htmlFor="notifications" className="text-sm font-medium">
              Enable Notifications
            </label>
          </div>
          
          <button
            onClick={saveSettings}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;