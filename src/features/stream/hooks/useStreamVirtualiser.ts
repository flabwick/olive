// src/features/stream/hooks/useStreamVirtualiser.ts
import * as React from 'react'
import { useVirtualizer, defaultRangeExtractor } from '@tanstack/react-virtual'
import type { VirtualItem } from '@tanstack/react-virtual'
import type { Virtualizer } from '@tanstack/react-virtual'
import {
  sizeCacheByCardId,
  DEFAULT_ROW_ESTIMATE,
} from '../lib/streamLayout'

const OVERSCAN = 3

function buildInitialMeasurements(itemKeys: readonly string[]): VirtualItem[] {
  let offset = 0
  return itemKeys.map((id, index) => {
    const size = sizeCacheByCardId.get(id) ?? DEFAULT_ROW_ESTIMATE
    const item: VirtualItem = {
      index,
      key: id,
      size,
      start: offset,
      end: offset + size,
      lane: 0,
    }
    offset += size
    return item
  })
}

export function useStreamVirtualiser(
  parentRef: React.RefObject<HTMLDivElement | null>,
  /** Store order only — must not change during drag (see D002). */
  itemKeys: readonly string[],
  activeIndex: number,
  activeId: string | null,
): Virtualizer<HTMLDivElement, Element> {
  const activeIndexRef = React.useRef(activeIndex)
  activeIndexRef.current = activeIndex
  const activeIdRef = React.useRef(activeId)
  activeIdRef.current = activeId

  const itemKeysKey = itemKeys.join('\0')

  const getItemKey = React.useCallback(
    (index: number) => itemKeys[index] ?? index,
    [itemKeysKey],
  )

  const initialMeasurementsCache = React.useMemo(
    () => buildInitialMeasurements(itemKeys),
    [itemKeysKey],
  )

  const measureElement = React.useCallback(
    (el: Element, _entry: ResizeObserverEntry | undefined) => {
      const index = Number((el as HTMLElement).getAttribute('data-index'))
      const id = itemKeys[index]
      if (id && id === activeIdRef.current) {
        return sizeCacheByCardId.get(id) ?? DEFAULT_ROW_ESTIMATE
      }
      const height = el.getBoundingClientRect().height
      if (!Number.isNaN(index) && id) {
        sizeCacheByCardId.set(id, height)
      }
      return height
    },
    [itemKeysKey],
  )

  return useVirtualizer({
    count: itemKeys.length,
    getItemKey,
    initialMeasurementsCache,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => sizeCacheByCardId.get(itemKeys[index] ?? '') ?? DEFAULT_ROW_ESTIMATE,
    overscan: OVERSCAN,
    measureElement,
    rangeExtractor: (range) => {
      const next = new Set(defaultRangeExtractor(range))
      const active = activeIndexRef.current
      if (active >= 0) {
        next.add(active)
        for (let i = active - OVERSCAN; i <= active + OVERSCAN; i++) {
          if (i >= 0 && i < itemKeys.length) next.add(i)
        }
      }
      return Array.from(next).sort((a, b) => a - b)
    },
  })
}
