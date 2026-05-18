// src/features/stream/hooks/useStreamDragState.ts
import * as React from 'react'
import type { DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core'
import { useBoardStore } from '@/stores/board.store'
import { getCachedCardHeight, sizeCacheByCardId } from '../lib/streamLayout'

export interface UseStreamDragStateOptions {
  streamId: string
  cardIds: string[]
}

export function useStreamDragState({ streamId, cardIds }: UseStreamDragStateOptions) {
  const reorderCard = useBoardStore(state => state.reorderCard)

  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [overId, setOverId] = React.useState<string | null>(null)

  const activeIndex = activeId ? cardIds.indexOf(activeId) : -1
  const overIndex = overId ? cardIds.indexOf(overId) : -1

  const [dragHeight, setDragHeight] = React.useState(0)

  const handleDragStart = React.useCallback((event: DragStartEvent) => {
    const id = event.active.id as string
    const rect = event.active.rect.current?.initial
    const measured = rect?.height
    const height = measured && measured > 0 ? measured : getCachedCardHeight(id)
    sizeCacheByCardId.set(id, height)
    setDragHeight(height)
    setActiveId(id)
    setOverId(null)
  }, [])

  const handleDragOver = React.useCallback((event: DragOverEvent) => {
    const next = event.over ? (event.over.id as string) : null
    setOverId(prev => (prev === next ? prev : next))
  }, [])

  const clearDrag = React.useCallback(() => {
    setActiveId(null)
    setOverId(null)
    setDragHeight(0)
  }, [])

  const handleDragEnd = React.useCallback((event: DragEndEvent) => {
    const { active, over } = event
    clearDrag()
    if (!over || active.id === over.id) return
    const s = useBoardStore.getState().streams[streamId]
    if (!s) return
    const fromIndex = s.cardIds.indexOf(active.id as string)
    const toIndex = s.cardIds.indexOf(over.id as string)
    if (fromIndex === -1 || toIndex === -1) return
    reorderCard(streamId, fromIndex, toIndex)
  }, [streamId, reorderCard, clearDrag])

  const handleDragCancel = React.useCallback(() => {
    clearDrag()
  }, [clearDrag])

  return {
    activeId,
    overId,
    activeIndex,
    overIndex,
    dragHeight,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  }
}
