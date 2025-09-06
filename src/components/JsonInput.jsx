import React, { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import useJsonStore from '../store/useJsonStore';
import { formatJSON } from '../utils/jsonParser';

const JsonInput = () => {
  const { 
    inputJson, 
    jsonInput, 
    setInputJson, 
    setParsedData, 
    setError, 
    error 
  } = useJsonStore();

  // Use jsonInput for display, inputJson for internal state
  const displayValue = jsonInput || inputJson;

  // Parse JSON whenever jsonInput changes (including programmatic updates)
  useEffect(() => {
    if (jsonInput && jsonInput.trim()) {
      const result = formatJSON(jsonInput);
      if (result.success) {
        setParsedData(result.data);
        setError(null);
      } else {
        setError(result.error);
        setParsedData(null);
      }
    } else {
      setParsedData(null);
      setError(null);
    }
  }, [jsonInput, setParsedData, setError]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setInputJson(value);
    
    if (value.trim()) {
      const result = formatJSON(value);
      if (result.success) {
        setParsedData(result.data);
        setError(null);
      } else {
        setError(result.error);
        setParsedData(null);
      }
    } else {
      setParsedData(null);
      setError(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Main Textarea */}
      <div className="flex-1 p-4">
        <textarea
          value={displayValue}
          onChange={handleInputChange}
          placeholder="Enter JSON data to get started&#10;&#10;Paste, type, or load sample data"
          className="w-full h-full p-4 font-mono text-sm resize-none focus:outline-none text-white"
          style={{
            backgroundColor: '#1f2937',
            border: '1px solid #374151',
            borderRadius: '8px'
          }}
          spellCheck={false}
        />
      </div>
      
      {/* Error Display */}
      {error && (
        <div className="p-4 border-t" style={{ borderColor: '#374151' }}>
          <div className="flex items-start gap-2" style={{ color: '#f87171' }}>
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold mb-1">Invalid JSON</p>
              <p className="font-mono" style={{ color: '#fca5a5' }}>{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JsonInput;