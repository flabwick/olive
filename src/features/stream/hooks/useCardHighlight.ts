// src/features/stream/hooks/useCardHighlight.ts
import { useMemo } from 'react'
import { useBoardStore } from '@/stores/board.store'
import { useUIStore } from '@/stores/ui.store'
import type { FieldValue, FieldLink } from '../../../../llm/contracts/card.types'

function isFieldLink(v: FieldValue): v is FieldLink {
  return (
    v !== null &&
    typeof v === 'object' &&
    !(v instanceof File) &&
    !(v instanceof Date) &&
    !(v instanceof URL) &&
    'cardId' in v
  )
}

export function useCardHighlight(): Set<string> {
  const selectedCardId = useUIStore(state => state.selectedCardId)
  const cards = useBoardStore(state => state.cards)

  return useMemo(() => {
    if (!selectedCardId) return new Set<string>()

    const highlighted = new Set<string>([selectedCardId])

    for (const card of Object.values(cards)) {
      if (card.type === 'content') {
        if (isFieldLink(card.value) && card.value.cardId === selectedCardId) {
          highlighted.add(card.id)
        }
      } else if (card.type === 'process') {
        for (const value of Object.values(card.fields)) {
          if (isFieldLink(value) && value.cardId === selectedCardId) {
            highlighted.add(card.id)
            break
          }
        }
      }
    }

    return highlighted
  }, [selectedCardId, cards])
}
