import React from 'react';
import { Database, FileText, Code, Mic, Palette, Settings } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'data-generator', label: 'Data Generator', icon: Database },
    { id: 'doc-inspector', label: 'Doc Inspector', icon: FileText },
    { id: 'code-analyzer', label: 'Code Analyzer', icon: Code },
    { id: 'voice-assistant', label: 'Voice Assistant', icon: Mic },
    { id: 'svg-editor', label: 'SVG Editor', icon: Palette },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-gray-900 text-white h-screen p-4">
      <h1 className="text-2xl font-bold mb-8">CogniSuite</h1>
      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg mb-2 transition-colors ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;