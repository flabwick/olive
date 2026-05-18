// src/features/stream/lib/streamLayout.ts

/** Cached row heights by card id — shared by virtualiser and drag shifts. */
export const sizeCacheByCardId = new Map<string, number>()

export const DEFAULT_ROW_ESTIMATE = 180

export function getCachedCardHeight(cardId: string): number {
  return sizeCacheByCardId.get(cardId) ?? DEFAULT_ROW_ESTIMATE
}

/** Cumulative top offset for a row from cached heights (matches virtualiser when measured). */
export function getRowStart(cardIds: readonly string[], index: number): number {
  let offset = 0
  for (let i = 0; i < index; i++) {
    offset += getCachedCardHeight(cardIds[i] ?? '')
  }
  return offset
}

/**
 * Vertical shift for a row while dragging — opens a gap at the drop index without
 * reordering the virtualiser list (avoids layout flicker).
 */
export function getRowShiftPx(
  index: number,
  fromIndex: number,
  overIndex: number,
  dragHeight: number,
): number {
  if (fromIndex === -1 || overIndex === -1 || fromIndex === overIndex) return 0
  if (index === fromIndex) return 0

  if (fromIndex < overIndex) {
    if (index > fromIndex && index <= overIndex) return -dragHeight
  } else {
    if (index >= overIndex && index < fromIndex) return dragHeight
  }
  return 0
}

/**
 * Y offset for the floating drop slot (top of dashed placeholder).
 * The gap opens at the hovered row's original slot — that row shifts away via
 * getRowShiftPx, so we must not apply its shift to the placeholder too.
 */
export function getDropSlotY(
  fromIndex: number,
  overIndex: number,
  _dragHeight: number,
  getStart: (index: number) => number,
): number {
  if (overIndex === -1 || fromIndex === overIndex) {
    return getStart(fromIndex)
  }
  return getStart(overIndex)
}

/** Source row collapsed while the drop slot is shown elsewhere. */
export function isSourceCollapsed(
  fromIndex: number,
  overIndex: number,
): boolean {
  return fromIndex !== -1 && overIndex !== -1 && fromIndex !== overIndex
}
