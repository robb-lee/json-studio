import { create } from 'zustand';

const useCodeSnippetStore = create((set) => ({
  isOpen: false,
  selectedPath: null,
  
  openModal: (path) => set({ isOpen: true, selectedPath: path }),
  closeModal: () => set({ isOpen: false, selectedPath: null }),
}));

export default useCodeSnippetStore;