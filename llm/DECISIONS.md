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

---

## D003 — CSS grid-template-rows fold animation
Date: 2026-05-19

`CardShell` folds its body using a CSS `grid-template-rows: 0fr ↔ 1fr` transition, not a Framer Motion height animation.

**Why Framer Motion height was dropped:**
`animate={{ height }}` calls a JS callback every rAF frame, sets `element.style.height`, and forces a synchronous layout reflow. In a 50-card stream, each frame triggers 50+ layout recalculations × 60 fps — visible lag on any long card or dense stream.

**How the CSS grid approach works:**
The body is wrapped in a `display: grid` div. `gridTemplateRows` toggles between `'0fr'` (collapsed) and `'1fr'` (expanded) with a `transition: grid-template-rows 0.2s ease`. The inner child div carries `minHeight: 0` — this is the critical invariant: without it, the browser cannot compress the cell below the content's intrinsic minimum, so `0fr` never fully collapses. No JavaScript runs during the animation; the browser compositor handles it entirely.

**Alternative considered:** FLIP animation (record start/end heights, animate the delta). Rejected — FLIP requires a DOM remount or forced style recalculation to measure the end state, which reintroduces layout thrash at the transition boundary.

---

## D004 — Per-card-type header color tokens
Date: 2026-05-19

`CardHeader` sets its background from a `getCardHeaderBg(cardType, processSubtype)` helper that returns a `var(--color-header-*)` CSS token. Eight tokens cover all card types and process primitives:

| Token | Card / subtype | Value |
|---|---|---|
| `--color-header-content` | content | `#faf9f7` (parchment) |
| `--color-header-container` | container | `#c9bea3` (warm oak) |
| `--color-header-get` | process · get | `#a8c5c0` (muted teal) |
| `--color-header-make` | process · make | `#3a1e40` (deep aubergine) |
| `--color-header-check` | process · check | `#c0c5ad` (dusty sage) |
| `--color-header-save` | process · save | `#8a2e18` (oxblood) |
| `--color-header-compare` | process · compare | `#3d3830` (warm charcoal) |
| `--color-header-split` | process · split | `#d6ccba` (muted clay) |

Transient cards return `'transparent'` — no fill, dashed border.

Three process primitives (make / save / compare) are dark enough to require inverted chrome. `isCardHeaderDark(cardType, processSubtype)` returns `true` for these; `CardHeader` and `CardShell`'s back-face header both consume it to flip icon and text colors to warm-cream `rgba(255,255,255,…)` variants.

`getCardHeaderBg` and `isCardHeaderDark` are exported from `CardHeader.tsx` so `CardShell` can apply the same scheme to the back-face header without duplicating the lookup.

---

## D005 — Resize ceiling via DOM measurement
Date: 2026-05-19

The resize ceiling in `CardShell` is computed from live DOM values, not from an approximated header height constant.

**Old approach (removed):** `APPROX_HEADER_H = 37` was subtracted from `manualHeight` to derive `bodyMaxH` as a CSS `maxHeight` on the body element. This was systematically ~1px off from the actual rendered header height (which varies with font, padding, border), creating a hairline scroll at the resize ceiling.

**Current approach:**
```ts
const faceH    = faceRef.current?.offsetHeight  // total front-face height
const bodyH    = bodyRef.current?.clientHeight   // current visible body height
const contentH = bodyRef.current?.scrollHeight   // full content height (even if clipped)
const maxHeight = faceH - bodyH + contentH       // exact ceiling
```
`faceH - bodyH` gives the exact chrome height (header + resize handle) from the DOM — no approximation. `bodyRef.scrollHeight` is the full content height, reliable even when the body is clipped by `overflow: hidden`. The ceiling equals the card height where body height exactly matches content height, so no scroll is ever introduced.

`bodyMaxH` and `APPROX_HEADER_H` were removed entirely. Without an artificial `maxHeight` on the body, `flex: 1` gives the body exactly the remaining face height — which at the ceiling equals content height — so `scrollHeight === clientHeight` and no scrollbar appears.
