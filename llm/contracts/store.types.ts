// llm/contracts/store.types.ts

export interface BoardStore {
  boards: Record<string, unknown>      // typed in Phase 3
  activeBoard: string | null
  streams: Record<string, unknown>     // typed in Phase 4
  setActiveBoard: (id: string) => void
}

export interface UIStore {
  selectedCardId: string | null
  overlayStack: string[]               // OverlayPanel stack — Phase 2
  splitView: [string, string] | null   // SplitScreen — Phase 5
  setSelectedCard: (id: string | null) => void
  pushOverlay: (id: string) => void
  popOverlay: () => void
  setSplitView: (streams: [string, string] | null) => void
}
