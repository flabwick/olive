# Architecture decisions

## D001 — Feature-first file structure
Date: 2026-05-14
We use feature-first rather than layer-first organisation.
Reason: keeps agent context surface small — a card feature session loads only cards/.

## D002 — dnd-kit + TanStack Virtual scroll approach
Date: 2026-05-17  
Updated: 2026-05-18

`Stream` composes `@dnd-kit/sortable` with `@tanstack/react-virtual` (useVirtualizer).

**How it works:**
- `SortableContext` receives the full `stream.cardIds` array (store order) so dnd-kit can compute all sortable positions including off-screen items.
- `useVirtualizer` renders only the items in (and around) the viewport using absolute `translateY` positioning inside a fixed-height container.
- `getItemKey` keys measurements by card id so variable-height cards keep correct heights after reorder.
- During drag, the virtualiser keeps **store order** (`cardIds`) — never speculative `arrayMove` in the virtualiser (that rebuilds all row offsets and flickers).
- Gap preview uses `translateY` shifts on rows between source and target (`getRowShiftPx`) with a CSS transition; the dragged row shows a fixed-height amber drop slot from cached height.
- The cursor ghost is `StreamCardOverlay` in `DragOverlay`.
- `rangeExtractor` force-includes the active store index so the dragged `StreamCard` never unmounts mid-drag.

**Stream drag invariants (do not break):**
1. `SortableContext.items` = store `cardIds` only — never speculative order during drag.
2. Virtualiser display order may differ, but the **active card must never unmount** while `activeId` is set.
3. Active index for `rangeExtractor` is the **store index** of the dragged card (stable during drag).
4. `DndContext` props must be referentially stable: module-level constants, `useCallback`, refs — no inline arrays/functions.
5. `useSortable` `setNodeRef` must stay on **one DOM host** for the component's lifetime (no branch swap on `isDragging`).
6. `useSortable({ animateLayoutChanges: () => false })` — TanStack Virtual owns positioning, not dnd-kit transforms.
7. Never call `virtualizer.measure()` after reorder — it wipes `itemSizeCache` and every row falls back to `estimateSize` (~180px), causing overlap. Use per-card `sizeCacheByCardId` + `initialMeasurementsCache` and remount `StreamVirtualRows` on `cardIdsKey` change instead.
8. Do not reorder virtualiser `itemKeys` during drag — use `getRowShiftPx` + CSS `transition` on `transform` for smooth gap preview.

**Implementation:** `useStreamDragState` (drag state + handlers), `useStreamVirtualiser` (virtual list + range pinning). See checklist comment in `Stream.tsx`.

**Alternative considered:** Using `overscan: 3` alone without `rangeExtractor`. Rejected because overscan does not guarantee the dragged item stays mounted when drag distance exceeds the overscan buffer or when speculative reorder changes display indices.
