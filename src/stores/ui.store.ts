// src/stores/ui.store.ts
import { create } from 'zustand'
import type { UIStore } from '../../llm/contracts/store.types'

export const useUIStore = create<UIStore>()((set) => ({
  selectedCardId: null,
  overlayStack: [],
  splitView: null,
  activeStreamId: 'stream-demo',
  setSelectedCard: (id) => set({ selectedCardId: id }),
  pushOverlay: (id) => set((state) => ({ overlayStack: [...state.overlayStack, id] })),
  popOverlay: () => set((state) => ({ overlayStack: state.overlayStack.slice(0, -1) })),
  setSplitView: (streams) => set({ splitView: streams }),
  setActiveStream: (id) => set({ activeStreamId: id }),
}))
