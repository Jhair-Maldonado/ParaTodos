import { create } from 'zustand';

// Estado del asistente de compra (simulado, sin servidor).
// `context` lo registra la página actual (por ejemplo, el detalle de una prenda)
// para que el asistente pueda responder sobre lo que el usuario está viendo.
const useAssistantStore = create((set, get) => ({
  isOpen: false,
  tourOpen: false,
  messages: [],
  suggestion: null, // ayuda proactiva visible en la barra sin abrir el panel
  context: null,
  open: (initialMessage) => set((s) => ({
    isOpen: true,
    suggestion: null,
    messages: initialMessage ? [...s.messages, { from: 'bot', text: initialMessage }] : s.messages,
  })),
  close: () => set({ isOpen: false }),
  push: (msg) => set((s) => ({ messages: [...s.messages, msg].slice(-40) })),
  suggest: (text) => { if (!get().isOpen) set({ suggestion: text }); },
  clearSuggestion: () => set({ suggestion: null }),
  setContext: (context) => set({ context }),
  startTour: () => set({ tourOpen: true, isOpen: false }),
  endTour: () => set({ tourOpen: false }),
}));

export default useAssistantStore;
