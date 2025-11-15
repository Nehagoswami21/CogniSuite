import React, { useState } from 'react';
import axios from 'axios';

const SVGEditor = () => {
  const [prompt, setPrompt] = useState('');
  const [svgContent, setSvgContent] = useState('');
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);

  const generateSVG = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/generate-svg', {
        prompt
      });
      setSvgContent(response.data.svg_content);
    } catch (error) {
      console.error('Error generating SVG:', error);
    }
    setLoading(false);
  };

  const suggestColors = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/suggest-colors', {
        context: prompt
      });
      setColors(response.data.colors);
    } catch (error) {
      console.error('Error suggesting colors:', error);
    }
    setLoading(false);
  };

  const optimizeSVG = async () => {
    if (!svgContent) return;
    
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/optimize-svg', {
        svg_content: svgContent
      });
      setSvgContent(response.data.optimized_svg);
    } catch (error) {
      console.error('Error optimizing SVG:', error);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">SVG Editor</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">SVG Description</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the SVG you want to generate..."
            className="w-full p-3 border rounded-lg"
            rows={3}
          />
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={generateSVG}
            disabled={loading || !prompt}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate SVG'}
          </button>
          
          <button
            onClick={suggestColors}
            disabled={loading || !prompt}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50"
          >
            Suggest Colors
          </button>
          
          {svgContent && (
            <button
              onClick={optimizeSVG}
              disabled={loading}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              Optimize SVG
            </button>
          )}
        </div>
      </div>
      
      {colors.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">Suggested Colors</h3>
          <div className="flex space-x-4">
            {colors.map((color, index) => (
              <div key={index} className="text-center">
                <div 
                  className="w-16 h-16 rounded-lg border-2 border-gray-300"
                  style={{ backgroundColor: color }}
                ></div>
                <p className="mt-2 text-sm font-mono">{color}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {svgContent && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold mb-4">Generated SVG</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2">Preview</h4>
              <div className="border rounded-lg p-4 bg-gray-50">
                <div dangerouslySetInnerHTML={{ __html: svgContent }} />
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2">SVG Code</h4>
              <textarea
                value={svgContent}
                onChange={(e) => setSvgContent(e.target.value)}
                className="w-full h-64 p-3 border rounded-lg font-mono text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SVGEditor;