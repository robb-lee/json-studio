import React from 'react';
import { ChevronRight, ChevronDown, Copy, Code, Hash, Type, Package, List } from 'lucide-react';
import useJsonStore from '../store/useJsonStore';
import useCodeSnippetStore from '../store/useCodeSnippetStore';

const TreeView = () => {
  const { parsedData, expandedNodes, toggleNodeExpansion, expandAll, collapseAll, searchTerm } = useJsonStore();
  const { openModal } = useCodeSnippetStore();

  const getTypeIcon = (value) => {
    if (value === null) return <Hash className="w-4 h-4 text-gray-400" />;
    if (typeof value === 'boolean') return <Hash className="w-4 h-4 text-purple-500" />;
    if (typeof value === 'number') return <Hash className="w-4 h-4 text-blue-500" />;
    if (typeof value === 'string') return <Type className="w-4 h-4 text-green-500" />;
    if (Array.isArray(value)) return <List className="w-4 h-4 text-orange-500" />;
    if (typeof value === 'object') return <Package className="w-4 h-4 text-indigo-500" />;
    return null;
  };

  const getValueColor = (value) => {
    if (value === null) return 'text-gray-400';
    if (typeof value === 'boolean') return 'text-purple-500';
    if (typeof value === 'number') return 'text-blue-500';
    if (typeof value === 'string') return 'text-green-500';
    return 'text-gray-300';
  };

  const formatValue = (value) => {
    if (value === null) return 'null';
    if (typeof value === 'string') return `"${value}"`;
    if (typeof value === 'boolean') return value.toString();
    if (typeof value === 'number') return value.toString();
    return '';
  };

  const copyToClipboard = async (text) => {
    await navigator.clipboard.writeText(text);
  };

  const handleNodeClick = (path, e) => {
    e.stopPropagation();
    openModal(path);
  };

  const renderNode = (key, value, path = 'root', level = 0) => {
    const currentPath = path === 'root' ? key : `${path}.${key}`;
    const isExpanded = expandedNodes.has(currentPath);
    const isObject = typeof value === 'object' && value !== null;
    const isArray = Array.isArray(value);
    const hasChildren = isObject && Object.keys(value).length > 0;
    
    const shouldHighlight = searchTerm && 
      (key.toLowerCase().includes(searchTerm.toLowerCase()) ||
       (!isObject && String(value).toLowerCase().includes(searchTerm.toLowerCase())));

    return (
      <div key={currentPath} className="select-none">
        <div
          className={`flex items-center gap-2 py-1 px-2 hover:bg-gray-700 rounded cursor-pointer group ${
            shouldHighlight ? 'bg-yellow-900/30' : ''
          }`}
          style={{ paddingLeft: `${level * 20}px` }}
          onClick={() => isObject && toggleNodeExpansion(currentPath)}
        >
          {isObject ? (
            <span className="flex-shrink-0">
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </span>
          ) : (
            <span className="w-4" />
          )}
          
          {getTypeIcon(value)}
          
          <span className="font-medium text-gray-300">
            {key}
          </span>
          
          {isArray && (
            <span className="text-xs text-gray-500">
              [{value.length}]
            </span>
          )}
          
          {isObject && !isArray && (
            <span className="text-xs text-gray-500">
              {`{${Object.keys(value).length}}`}
            </span>
          )}
          
          {!isObject && (
            <span className={`ml-2 ${getValueColor(value)}`}>
              {formatValue(value)}
            </span>
          )}
          
          <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
            <button
              onClick={(e) => handleNodeClick(currentPath, e)}
              className="p-1 hover:bg-gray-600 rounded"
              title="Get code snippet"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                copyToClipboard(JSON.stringify(value, null, 2));
              }}
              className="p-1 hover:bg-gray-600 rounded"
              title="Copy value"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {isObject && isExpanded && hasChildren && (
          <div>
            {Object.entries(value).map(([childKey, childValue]) =>
              renderNode(childKey, childValue, currentPath, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="font-mono text-sm p-4 bg-gray-900 h-full">
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={expandAll}
          className="px-3 py-1 text-xs bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
        >
          Expand All
        </button>
        <button
          onClick={collapseAll}
          className="px-3 py-1 text-xs bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
        >
          Collapse All
        </button>
      </div>
      
      <div className="border border-gray-700 rounded-lg p-4 bg-gray-800">
        {parsedData && typeof parsedData === 'object' ? (
          Object.entries(parsedData).map(([key, value]) =>
            renderNode(key, value)
          )
        ) : (
          <div className="text-gray-500">
            {formatValue(parsedData)}
          </div>
        )}
      </div>
      
    </div>
  );
};

export default TreeView;