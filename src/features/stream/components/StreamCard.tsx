// src/features/stream/components/StreamCard.tsx
import * as React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import type { Card } from '../../../../llm/contracts/card.types'
import { ContentCard, ContainerCard, ProcessCard, TransientCard } from '@/features/cards'
import { useCardHighlight } from '../hooks/useCardHighlight'
import { useBoardStore } from '@/stores/board.store'

interface StreamCardProps {
  card: Card
  index: number
  /** Replaces card content with a fixed-height drop slot (list order stays stable). */
  isDragPlaceholder?: boolean
  placeholderHeight?: number
}

export function StreamCard({
  card,
  isDragPlaceholder = false,
  placeholderHeight,
}: StreamCardProps) {
  const { setNodeRef, attributes, listeners, isDragging } = useSortable({
    id: card.id,
    animateLayoutChanges: () => false,
  })
  const highlighted = useCardHighlight()
  const { removeCard } = useBoardStore()

  const dragHandleProps: React.HTMLAttributes<HTMLDivElement> = { ...attributes, ...listeners }
  const onClose = () => removeCard(card.id)

  const inner = ((): React.ReactElement => {
    switch (card.type) {
      case 'content':   return <ContentCard   card={card} dragHandleProps={dragHandleProps} isDragging={isDragging} onClose={onClose} />
      case 'container': return <ContainerCard card={card} dragHandleProps={dragHandleProps} isDragging={isDragging} onClose={onClose} />
      case 'process':   return <ProcessCard   card={card} dragHandleProps={dragHandleProps} isDragging={isDragging} onClose={onClose} />
      case 'transient': return <TransientCard card={card} dragHandleProps={dragHandleProps} isDragging={isDragging} onClose={onClose} />
    }
  })()

  const showPlaceholder = isDragPlaceholder

  return (
    <div
      ref={setNodeRef}
      className={highlighted.has(card.id) ? 'ring-2 ring-[var(--color-border-info)]' : undefined}
      style={{ position: 'relative' }}
    >
      {showPlaceholder ? (
        <div
          aria-hidden
          style={{
            height: placeholderHeight,
            border: '2px dashed var(--color-brand-amber)',
            borderRadius: 'var(--border-radius-md)',
            background: 'color-mix(in srgb, var(--color-brand-amber) 8%, var(--color-background-tertiary))',
            boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--color-brand-amber) 20%, transparent)',
            boxSizing: 'border-box',
          }}
        />
      ) : (
        inner
      )}
    </div>
  )
}
