import React, { useState } from 'react';
import axios from 'axios';

const DocInspector = () => {
  const [file, setFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async () => {
    if (!file) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post('http://localhost:8000/api/upload-doc', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadResult(response.data);
    } catch (error) {
      console.error('Error uploading file:', error);
    }
    setLoading(false);
  };

  const inspectDocument = async () => {
    if (!uploadResult) return;
    
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/inspect-doc', {
        file_id: uploadResult.file_id
      });
      setInspection(response.data);
    } catch (error) {
      console.error('Error inspecting document:', error);
    }
    setLoading(false);
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Document Inspector</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Upload Document</label>
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={(e) => setFile(e.target.files[0])}
            className="w-full p-3 border rounded-lg"
          />
        </div>
        
        <button
          onClick={handleFileUpload}
          disabled={loading || !file}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Uploading...' : 'Upload Document'}
        </button>
      </div>
      
      {uploadResult && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">Upload Successful</h3>
          <p><strong>Filename:</strong> {uploadResult.filename}</p>
          <p><strong>File Type:</strong> {uploadResult.file_type}</p>
          <p><strong>Upload Time:</strong> {new Date(uploadResult.upload_time).toLocaleString()}</p>
          
          <button
            onClick={inspectDocument}
            disabled={loading}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Inspecting...' : 'Inspect Document'}
          </button>
        </div>
      )}
      
      {inspection && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold mb-4">Document Analysis</h3>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Summary</h4>
            <p className="text-gray-700">{inspection.summary}</p>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Key Points</h4>
            <ul className="list-disc list-inside text-gray-700">
              {inspection.key_points.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Text Content Preview</h4>
            <div className="bg-gray-100 p-4 rounded text-sm max-h-64 overflow-y-auto">
              {inspection.text_content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocInspector;