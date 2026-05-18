// src/features/stream/hooks/useStream.ts
import { useBoardStore } from '@/stores/board.store'
import type { Stream } from '../../../../llm/contracts/store.types'
import type { Card } from '../../../../llm/contracts/card.types'

export function useStream(streamId: string): {
  stream: Stream | undefined
  cards: Card[]
  isLoading: false
} {
  const stream = useBoardStore(state => state.streams[streamId])
  const allCards = useBoardStore(state => state.cards)

  const cards: Card[] = stream
    ? stream.cardIds.map(id => allCards[id]).filter((c): c is Card => c !== undefined)
    : []

  return { stream, cards, isLoading: false }
}
