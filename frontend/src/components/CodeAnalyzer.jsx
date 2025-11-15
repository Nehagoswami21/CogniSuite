import React, { useState } from 'react';
import axios from 'axios';

const CodeAnalyzer = () => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeCode = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/analyze-code', {
        code,
        language: language || null
      });
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error analyzing code:', error);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Code Analyzer</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Programming Language (Optional)</label>
          <input
            type="text"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            placeholder="e.g., Python, JavaScript, Java..."
            className="w-full p-3 border rounded-lg"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Code to Analyze</label>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Paste your code here..."
            className="w-full p-3 border rounded-lg font-mono"
            rows={12}
          />
        </div>
        
        <button
          onClick={analyzeCode}
          disabled={loading || !code}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Analyze Code'}
        </button>
      </div>
      
      {analysis && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold mb-4">Code Analysis Results</h3>
          
          <div className="mb-6">
            <h4 className="font-semibold mb-2">Quality Score</h4>
            <div className="flex items-center">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full" 
                  style={{ width: `${(analysis.quality_score / 10) * 100}%` }}
                ></div>
              </div>
              <span className="ml-3 text-sm font-medium">{analysis.quality_score}/10</span>
            </div>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Improvement Suggestions</h4>
            <ul className="list-disc list-inside text-gray-700">
              {analysis.improvements.map((improvement, index) => (
                <li key={index} className="mb-1">{improvement}</li>
              ))}
            </ul>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Complexity Analysis</h4>
            <p className="text-gray-700">{analysis.complexity_analysis}</p>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Security Concerns</h4>
            <ul className="list-disc list-inside text-gray-700">
              {analysis.security_concerns.map((concern, index) => (
                <li key={index} className="mb-1">{concern}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodeAnalyzer;