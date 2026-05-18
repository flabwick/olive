// llm/contracts/store.types.ts

import type { Card, ContentCard, ContainerCard, ProcessCard, TransientCard } from './card.types'

export interface Stream {
  id: string
  boardId: string
  name: string
  cardIds: string[]   // ordered list of card IDs in this stream
}

export interface BoardStore {
  boards: Record<string, unknown>      // typed in Phase 5
  activeBoard: string | null
  streams: Record<string, Stream>
  cards: Record<string, Card>
  addCard: (card: Card) => void
  updateCard: (id: string, updates: Partial<ContentCard> | Partial<ContainerCard> | Partial<ProcessCard> | Partial<TransientCard>) => void
  removeCard: (id: string) => void
  setActiveBoard: (id: string) => void
  addStream: (boardId: string, name: string) => string  // returns new stream id
  removeStream: (id: string) => void
  renameStream: (id: string, name: string) => void
  reorderCard: (streamId: string, fromIndex: number, toIndex: number) => void
  moveCard: (cardId: string, fromStreamId: string, toStreamId: string, toIndex: number) => void
  insertCard: (streamId: string, cardId: string, atIndex: number) => void
}

export interface UIStore {
  selectedCardId: string | null
  overlayStack: string[]               // OverlayPanel stack — Phase 2
  splitView: [string, string] | null   // SplitScreen — Phase 5
  activeStreamId: string | null
  setSelectedCard: (id: string | null) => void
  pushOverlay: (id: string) => void
  popOverlay: () => void
  setSplitView: (streams: [string, string] | null) => void
  setActiveStream: (id: string | null) => void
}
