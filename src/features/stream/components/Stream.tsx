// src/features/stream/components/Stream.tsx
//
// Stream drag checklist — see llm/DECISIONS.md D002 before editing drag/virtualiser logic.
import * as React from 'react'
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { DropAnimation, Modifier } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useStreamDragState } from '../hooks/useStreamDragState'
import { StreamCardOverlay } from './StreamCardOverlay'
import { AddCardButton } from './AddCardButton'
import { StreamVirtualRows } from './StreamVirtualRows'
import { useBoardStore } from '@/stores/board.store'
import type { Card } from '../../../../llm/contracts/card.types'

// Spring easing: slight overshoot then settle — "gravity falling into place"
const DROP_ANIMATION: DropAnimation = {
  duration: 320,
  easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
}

// Stable module-level references — must not be new arrays/functions on every render
// or dnd-kit's internal useLatestValue(props, Object.values(props)) loop fires every render.
const restrictToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 })
const MODIFIERS: Modifier[] = [restrictToVerticalAxis]
const POINTER_SENSOR_OPTIONS = { activationConstraint: { distance: 8 } }

interface StreamProps {
  streamId: string
  className?: string
}

export function Stream({ streamId, className }: StreamProps) {
  const stream = useBoardStore(state => state.streams[streamId])
  const allCards = useBoardStore(state => state.cards)

  const parentRef = React.useRef<HTMLDivElement>(null)
  const cardIds = stream?.cardIds ?? []

  const {
    activeId,
    activeIndex,
    overIndex,
    dragHeight,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  } = useStreamDragState({ streamId, cardIds })

  const streamCards = React.useMemo((): Card[] =>
    cardIds.map(id => allCards[id]).filter((c): c is Card => c !== undefined),
  [cardIds, allCards])

  const cardIdsKey = cardIds.join('\0')
  const sensors = useSensors(useSensor(PointerSensor, POINTER_SENSOR_OPTIONS))

  if (!stream) return null

  const activeCard: Card | null = activeId ? (allCards[activeId] ?? null) : null

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={MODIFIERS}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div
          ref={parentRef}
          className={className}
          style={{ height: '100%', overflowY: 'auto', position: 'relative' }}
        >
          {/* --card-width and --container-card-width cascade to all card children */}
          <div style={{
            padding: 'clamp(0.75rem, 2.5vw, 1.5rem)',
            '--card-width': '100%',
            '--container-card-width': '100%',
          } as React.CSSProperties}>
            <AddCardButton streamId={streamId} position={0} />

            <StreamVirtualRows
              key={cardIdsKey}
              parentRef={parentRef}
              streamId={streamId}
              cardIds={cardIds}
              streamCards={streamCards}
              activeId={activeId}
              activeIndex={activeIndex}
              overIndex={overIndex}
              dragHeight={dragHeight}
            />

            {/* Bottom breathing room */}
            <div style={{ height: '2rem' }} />
          </div>
        </div>
      </SortableContext>

      <DragOverlay
        dropAnimation={DROP_ANIMATION}
        modifiers={MODIFIERS}
      >
        {activeCard ? <StreamCardOverlay card={activeCard} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
