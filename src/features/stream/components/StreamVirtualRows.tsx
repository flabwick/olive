// src/features/stream/components/StreamVirtualRows.tsx
//
// Remounts when cardIdsKey changes so the virtualiser rebuilds offsets after reorder.
import * as React from 'react'
import { useStreamVirtualiser } from '../hooks/useStreamVirtualiser'
import { getRowShiftPx, getDropSlotY, isSourceCollapsed, getRowStart } from '../lib/streamLayout'
import { StreamCard } from './StreamCard'
import { StreamDropSlot } from './StreamDropSlot'
import { AddCardButton } from './AddCardButton'
import type { Card } from '../../../../llm/contracts/card.types'

export interface StreamVirtualRowsProps {
  parentRef: React.RefObject<HTMLDivElement | null>
  streamId: string
  cardIds: readonly string[]
  streamCards: Card[]
  activeId: string | null
  activeIndex: number
  overIndex: number
  dragHeight: number
}

export function StreamVirtualRows({
  parentRef,
  streamId,
  cardIds,
  streamCards,
  activeId,
  activeIndex,
  overIndex,
  dragHeight,
}: StreamVirtualRowsProps) {
  const virtualizer = useStreamVirtualiser(parentRef, cardIds, activeIndex, activeId)
  const isDragging = activeId !== null
  const useFloatingSlot = isDragging && isSourceCollapsed(activeIndex, overIndex)

  const getStart = React.useCallback(
    (index: number) => getRowStart(cardIds, index),
    [cardIds],
  )

  const dropSlotY = useFloatingSlot
    ? getDropSlotY(activeIndex, overIndex, dragHeight, getStart)
    : 0

  React.useLayoutEffect(() => {
    if (isDragging) return
    const frame = requestAnimationFrame(() => {
      const root = parentRef.current
      if (!root) return
      root.querySelectorAll('[data-index]').forEach((el) => {
        virtualizer.measureElement(el)
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [isDragging, parentRef, virtualizer])

  return (
    <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
      {useFloatingSlot && (
        <StreamDropSlot top={dropSlotY} height={dragHeight} />
      )}

      {virtualizer.getVirtualItems().map(virtualRow => {
        const card = streamCards[virtualRow.index]
        if (!card) return null

        const isActive = card.id === activeId
        const rowShift = isDragging
          ? getRowShiftPx(virtualRow.index, activeIndex, overIndex, dragHeight)
          : 0

        const showInlinePlaceholder = isActive && !useFloatingSlot
        const collapseSource = isActive && useFloatingSlot

        return (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualRow.start + rowShift}px)`,
              transition: isDragging ? 'transform 180ms ease' : undefined,
              zIndex: isActive ? 1 : 0,
              ...(collapseSource ? { height: 0, overflow: 'hidden', opacity: 0 } : {}),
            }}
          >
            <StreamCard
              card={card}
              index={virtualRow.index}
              isDragPlaceholder={showInlinePlaceholder}
              placeholderHeight={dragHeight}
            />
            {!collapseSource && (
              <AddCardButton streamId={streamId} position={virtualRow.index + 1} />
            )}
          </div>
        )
      })}
    </div>
  )
}
