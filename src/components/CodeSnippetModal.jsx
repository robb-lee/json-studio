import React, { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { generateCodeSnippet, SUPPORTED_LANGUAGES } from '../utils/codeGenerator';

const CodeSnippetModal = ({ path, onClose }) => {
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [copiedLanguage, setCopiedLanguage] = useState(null);

  if (!path) return null;

  const handleCopy = async (language) => {
    const snippet = generateCodeSnippet(path, language);
    await navigator.clipboard.writeText(snippet);
    setCopiedLanguage(language);
    setTimeout(() => setCopiedLanguage(null), 2000);
  };

  const handleCopyAll = async () => {
    const allSnippets = SUPPORTED_LANGUAGES.map(lang => 
      `${lang.name}:\n${generateCodeSnippet(path, lang.id)}`
    ).join('\n\n');
    await navigator.clipboard.writeText(allSnippets);
    setCopiedLanguage('all');
    setTimeout(() => setCopiedLanguage(null), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">Code Snippets for Path: {path}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-700 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <div className="flex">
          <div className="w-48 border-r border-gray-700 p-4 bg-gray-900">
            <h3 className="text-sm font-semibold mb-3 text-gray-400">Languages</h3>
            <div className="space-y-1">
              {SUPPORTED_LANGUAGES.map(lang => (
                <button
                  key={lang.id}
                  onClick={() => setSelectedLanguage(lang.id)}
                  className={`w-full text-left px-3 py-2 rounded transition-colors flex items-center gap-2 ${
                    selectedLanguage === lang.id
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-gray-700 text-gray-300'
                  }`}
                >
                  <span>{lang.icon}</span>
                  <span className="text-sm">{lang.name}</span>
                </button>
              ))}
            </div>
            
            <button
              onClick={handleCopyAll}
              className="w-full mt-4 px-3 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors text-sm flex items-center justify-center gap-1"
            >
              {copiedLanguage === 'all' ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied All!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy All
                </>
              )}
            </button>
          </div>
          
          <div className="flex-1 p-4 bg-gray-800 overflow-auto">
            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-400 flex items-center gap-2">
                  <span>{SUPPORTED_LANGUAGES.find(l => l.id === selectedLanguage)?.icon}</span>
                  {SUPPORTED_LANGUAGES.find(l => l.id === selectedLanguage)?.name} Snippet
                </h3>
                <button
                  onClick={() => handleCopy(selectedLanguage)}
                  className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition-colors text-sm flex items-center gap-1"
                >
                  {copiedLanguage === selectedLanguage ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              
              <pre className="font-mono text-sm overflow-x-auto bg-gray-800 p-4 rounded border border-gray-700">
                <code className="text-gray-200">
                  {generateCodeSnippet(path, selectedLanguage)}
                </code>
              </pre>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              {SUPPORTED_LANGUAGES.filter(l => l.id !== selectedLanguage).slice(0, 6).map(lang => (
                <div key={lang.id} className="bg-gray-900 rounded p-3 border border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-400 flex items-center gap-1">
                      {lang.icon} {lang.name}
                    </span>
                    <button
                      onClick={() => handleCopy(lang.id)}
                      className="p-1 hover:bg-gray-700 rounded transition-colors"
                    >
                      {copiedLanguage === lang.id ? (
                        <Check className="w-3 h-3 text-green-500" />
                      ) : (
                        <Copy className="w-3 h-3 text-gray-400" />
                      )}
                    </button>
                  </div>
                  <pre className="font-mono text-xs overflow-x-auto">
                    <code className="text-gray-300">
                      {generateCodeSnippet(path, lang.id)}
                    </code>
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeSnippetModal;