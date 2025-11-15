import React, { useState } from 'react';
import axios from 'axios';

const DataGenerator = () => {
  const [description, setDescription] = useState('');
  const [recordCount, setRecordCount] = useState(10);
  const [generatedData, setGeneratedData] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateData = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/generate-data', {
        description,
        record_count: recordCount
      });
      setGeneratedData(response.data);
    } catch (error) {
      console.error('Error generating data:', error);
    }
    setLoading(false);
  };

  const exportCSV = async () => {
    try {
      const response = await axios.post('http://localhost:8000/api/export-csv', {
        description,
        record_count: recordCount
      }, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'generated_data.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting CSV:', error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Data Generator</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the data you want to generate..."
            className="w-full p-3 border rounded-lg"
            rows={3}
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Record Count</label>
          <input
            type="number"
            value={recordCount}
            onChange={(e) => setRecordCount(parseInt(e.target.value))}
            className="w-full p-3 border rounded-lg"
            min="1"
            max="1000"
          />
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={generateData}
            disabled={loading || !description}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Data'}
          </button>
          
          {generatedData && (
            <button
              onClick={exportCSV}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
            >
              Export CSV
            </button>
          )}
        </div>
      </div>
      
      {generatedData && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold mb-4">Generated Data</h3>
          <div className="overflow-x-auto">
            <pre className="bg-gray-100 p-4 rounded text-sm">
              {JSON.stringify(generatedData, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataGenerator;