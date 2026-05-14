// src/stores/board.store.ts
import { create } from 'zustand'
import type { BoardStore } from '../../llm/contracts/store.types'

export const useBoardStore = create<BoardStore>()((set) => ({
  boards: {},
  activeBoard: null,
  streams: {},
  setActiveBoard: (id) => set({ activeBoard: id }),
}))
