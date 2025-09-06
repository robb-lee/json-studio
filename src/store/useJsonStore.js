import { create } from 'zustand';

const useJsonStore = create((set, get) => ({
  inputJson: '',
  jsonInput: '', // For backward compatibility
  parsedData: null,
  error: null,
  viewMode: 'tree', // 'tree', 'table', 'text'
  isDarkMode: false,
  searchTerm: '',
  searchMode: 'search', // 'search' | 'filter'
  expandedNodes: new Set(['root']),
  // Tree view global controls
  treeDefaultOpen: true,
  treeOpenVersion: 0,
  showOnlyMatches: false,
  indent: 2,
  
  setInputJson: (json) => {
    try {
      if (json && json.trim()) {
        const parsed = JSON.parse(json)
        set({ inputJson: json, jsonInput: json, parsedData: parsed, error: null })
      } else {
        set({ inputJson: json, jsonInput: json, parsedData: null, error: null })
      }
    } catch (e) {
      set({ inputJson: json, jsonInput: json, parsedData: null, error: e?.message || 'Invalid JSON' })
    }
  },
  setJsonInput: (json) => {
    try {
      if (json && json.trim()) {
        const parsed = JSON.parse(json)
        set({ inputJson: json, jsonInput: json, parsedData: parsed, error: null })
      } else {
        set({ inputJson: json, jsonInput: json, parsedData: null, error: null })
      }
    } catch (e) {
      set({ inputJson: json, jsonInput: json, parsedData: null, error: e?.message || 'Invalid JSON' })
    }
  },
  
  setParsedData: (data) => {
    // Use setTimeout to ensure state update is processed in next tick
    setTimeout(() => {
      set({ parsedData: data, error: null });
    }, 0);
  },
  
  setError: (error) => set({ error, parsedData: null }),
  
  setViewMode: (mode) => set({ viewMode: mode }),
  setIndent: (indent) => set({ indent: Number(indent) || 2 }),
  
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
  
  setSearchTerm: (term) => set({ searchTerm: term }),
  setSearchMode: (mode) => set({ searchMode: mode === 'filter' ? 'filter' : 'search' }),
  
  toggleNodeExpansion: (path) => set((state) => {
    const newExpanded = new Set(state.expandedNodes);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    return { expandedNodes: newExpanded };
  }),
  
  expandAll: () => set((state) => ({
    treeDefaultOpen: true,
    treeOpenVersion: (state.treeOpenVersion || 0) + 1,
  })),

  collapseAll: () => set((state) => ({
    treeDefaultOpen: false,
    treeOpenVersion: (state.treeOpenVersion || 0) + 1,
  })),

  toggleShowOnlyMatches: () => set((state) => ({ showOnlyMatches: !state.showOnlyMatches })),
  
  formatJson: () => set((state) => {
    try {
      if (state.inputJson) {
        const parsed = JSON.parse(state.inputJson)
        const formatted = JSON.stringify(parsed, null, state.indent || 2)
        return { inputJson: formatted, jsonInput: formatted, parsedData: parsed, error: null }
      }
    } catch (error) {
      console.error('Error formatting JSON:', error)
      return { error: error?.message || 'Invalid JSON', parsedData: null }
    }
    return {}
  }),
  
  minifyJson: () => set((state) => {
    try {
      if (state.inputJson) {
        const parsed = JSON.parse(state.inputJson)
        const minified = JSON.stringify(parsed)
        return { inputJson: minified, jsonInput: minified, parsedData: parsed, error: null }
      }
    } catch (error) {
      console.error('Error minifying JSON:', error)
      return { error: error?.message || 'Invalid JSON', parsedData: null }
    }
    return {}
  }),
  
  clearJson: () => set({ 
    inputJson: '', 
    jsonInput: '', 
    parsedData: null, 
    error: null 
  }),
}));

export default useJsonStore;
