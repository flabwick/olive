// src/stores/board.store.ts
import { create } from 'zustand'
import { arrayMove } from '@dnd-kit/sortable'
import type { BoardStore } from '../../llm/contracts/store.types'
import type { Card, ContentCard, ContainerCard, ProcessCard, TransientCard } from '../../llm/contracts/card.types'

export const useBoardStore = create<BoardStore>()((set) => ({
  boards: {},
  activeBoard: 'demo',
  streams: {
    'stream-demo': { id: 'stream-demo', boardId: 'demo', name: 'Stream 1', cardIds: [] },
  },
  cards: {},

  addCard: (card: Card) =>
    set(state => ({ cards: { ...state.cards, [card.id]: card } })),

  updateCard: (id: string, updates: Partial<ContentCard> | Partial<ContainerCard> | Partial<ProcessCard> | Partial<TransientCard>) =>
    set(state => {
      const existing = state.cards[id]
      if (!existing) return state
      return { cards: { ...state.cards, [id]: { ...existing, ...updates } as Card } }
    }),

  removeCard: (id) =>
    set(state => {
      const next = { ...state.cards }
      delete next[id]
      return { cards: next }
    }),

  setActiveBoard: (id) => set({ activeBoard: id }),

  addStream: (boardId: string, name: string) => {
    const id = crypto.randomUUID()
    set(state => ({
      streams: { ...state.streams, [id]: { id, boardId, name, cardIds: [] } },
    }))
    return id
  },

  removeStream: (id) =>
    set(state => {
      const next = { ...state.streams }
      delete next[id]
      return { streams: next }
    }),

  renameStream: (id, name) =>
    set(state => {
      const stream = state.streams[id]
      if (!stream) return state
      return { streams: { ...state.streams, [id]: { ...stream, name } } }
    }),

  reorderCard: (streamId, fromIndex, toIndex) =>
    set(state => {
      const stream = state.streams[streamId]
      if (!stream) return state
      const cardIds = arrayMove(stream.cardIds, fromIndex, toIndex)
      return { streams: { ...state.streams, [streamId]: { ...stream, cardIds } } }
    }),

  moveCard: (cardId, fromStreamId, toStreamId, toIndex) =>
    set(state => {
      const fromStream = state.streams[fromStreamId]
      const toStream = state.streams[toStreamId]
      if (!fromStream || !toStream) return state
      const fromIds = fromStream.cardIds.filter(id => id !== cardId)
      const toIds = [...toStream.cardIds]
      toIds.splice(toIndex, 0, cardId)
      return {
        streams: {
          ...state.streams,
          [fromStreamId]: { ...fromStream, cardIds: fromIds },
          [toStreamId]: { ...toStream, cardIds: toIds },
        },
      }
    }),

  insertCard: (streamId, cardId, atIndex) =>
    set(state => {
      const stream = state.streams[streamId]
      if (!stream) return state
      const cardIds = [...stream.cardIds]
      cardIds.splice(atIndex, 0, cardId)
      return { streams: { ...state.streams, [streamId]: { ...stream, cardIds } } }
    }),
}))
