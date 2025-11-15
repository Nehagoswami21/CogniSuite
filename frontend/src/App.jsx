import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DataGenerator from './components/DataGenerator';
import DocInspector from './components/DocInspector';
import CodeAnalyzer from './components/CodeAnalyzer';
import VoiceAssistant from './components/VoiceAssistant';
import SVGEditor from './components/SVGEditor';
import Settings from './components/Settings';

function App() {
  const [activeTab, setActiveTab] = useState('data-generator');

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

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="flex-1 overflow-y-auto">
        {renderActiveComponent()}
      </div>
    </div>
  );
}

export default App;