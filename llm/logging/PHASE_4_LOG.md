# Phase 4 Execution Log — Stream

**Completed:** 2026-05-17  
**Branch:** phase2  
**Preceded by:** Phase 3 (Card Types)

---

## Overview

Phase 4 implemented the `Stream` feature: a virtualised, drag-to-reorder vertical list of cards. `Stream` composes `@dnd-kit/sortable` with `@tanstack/react-virtual` — the two libraries have an architectural conflict (both want to own element positioning) that required a specific resolution pattern documented in D002.

New package: `@tanstack/react-virtual@^3.13.24`.

---

## Contract changes made

### `llm/contracts/store.types.ts`

**`Stream` interface added**
```ts
export interface Stream {
  id: string
  boardId: string
  name: string
  cardIds: string[]
}
```

**`streams` typed**
`streams: Record<string, unknown>` → `streams: Record<string, Stream>`

**Stream CRUD added to `BoardStore`**
```ts
addStream: (boardId: string, name: string) => string
removeStream: (id: string) => void
renameStream: (id: string, name: string) => void
reorderCard: (streamId: string, fromIndex: number, toIndex: number) => void
moveCard: (cardId: string, fromStreamId: string, toStreamId: string, toIndex: number) => void
insertCard: (streamId: string, cardId: string, atIndex: number) => void
```

**`UIStore` updated**
```ts
activeStreamId: string | null
setActiveStream: (id: string | null) => void
```

---

## Task notes

### T4.0 — Contract updates

Stream CRUD actions split into three spatial concerns:
- `reorderCard` — within the same stream (index swap)
- `moveCard` — across streams (remove from source, insert into target)
- `insertCard` — place an existing card at a specific position (used by `AddCardButton`)

`board.store.ts` seeded with a demo stream (`stream-demo`) with an empty `cardIds` list. `ui.store.ts` seeded with `activeStreamId: 'stream-demo'`.

### T4.1 — `useStream` hook

Simple selector hook: reads `streams[streamId]` and `cards`, derives `Card[]` list.
Returns `{ stream, cards, isLoading: false }` — `isLoading` placeholder for Phase 6 when live data arrives.

### T4.2 — `useStreamVirtualiser` hook

`useVirtualizer` from `@tanstack/react-virtual`. Key decisions:

- `estimateSize: () => 180` — a conservative initial guess; actual heights are measured on first render via `measureElement` (getBoundingClientRect).
- `overscan: 3` — renders 3 extra items above and below the viewport.
- `rangeExtractor` — overrides the default to force-include `activeIndex.current` in the rendered range even when it scrolls near the edge of the overscan buffer. Without this, dnd-kit's drag source unmounts mid-drag causing the ghost to detach.

React 19 changed `useRef<T>(null)` to return `RefObject<T | null>`, so the hook signature accepts `React.RefObject<HTMLDivElement | null>`.

### T4.3 — `StreamCard` component

Bridges dnd-kit and the virtualiser. Applies `useSortable({ id })` for drag handle ref, attributes, listeners, and `isDragging`. Does **not** apply `transform` or `transition` from `useSortable` — TanStack Virtual's absolute `translateY` owns positioning.

**Dragging state rendering:**
```tsx
if (isDragging) {
  return (
    <div ref={setNodeRef} style={{ position: 'relative' }}>
      {/* Invisible card preserves exact height for the virtualiser */}
      <div style={{ opacity: 0, pointerEvents: 'none' }}>{inner}</div>
      {/* Amber dashed drop zone indicator */}
      <div style={{
        position: 'absolute', inset: 0,
        border: '2px dashed var(--color-brand-amber)',
        borderRadius: 'var(--border-radius-md)',
        background: 'var(--color-background-tertiary)',
      }} />
    </div>
  )
}
```

The invisible card approach is critical: TanStack Virtual measures element heights and caches them. If the placeholder is shorter than the original card, the virtualiser's size map goes stale and items jump on drop. Keeping the exact card layout (hidden) maintains the correct measurement.

### T4.4 — `Stream` component

**Speculative reorder:** During drag, `sortedCardIds` is computed with `arrayMove(ids, from, to)` using the dragged item's current `overId`. This causes items to logically reposition as the user hovers, giving the "stepping aside" effect. On `dragEnd`, the speculative state is cleared and `reorderCard` writes the final order to the store.

**Responsive padding:** `clamp(0.75rem, 2.5vw, 1.5rem)` — scales from tight mobile gutters to comfortable desktop margins.

**Card width:** CSS custom property cascading. Setting `--card-width: 100%` and `--container-card-width: 100%` on the inner padding div makes all CardShell instances fill the stream column. ContainerCard's usual `520px` width override is overridden here so all cards are consistently full-width.

**Infinite loop fix:** dnd-kit's `DndContext` internally runs `useLatestValue(props, Object.values(props))` in a `useIsomorphicLayoutEffect`. If any prop reference changes each render, the layout effect fires every render, which calls `measureRects()`, which calls `setRects()`, which triggers a re-render — loop. Two root causes fixed:

1. `modifiers={[restrictToVerticalAxis]}` was a new array literal on every render. Moved to module-level constant `MODIFIERS`.
2. Handler functions (`onDragStart` etc.) were new references on every render. Wrapped in `useCallback` with stable deps; handlers use `useBoardStore.getState()` instead of closing over reactive state.

**Drop animation:** Spring overshoot cubic-bezier `(0.34, 1.56, 0.64, 1)` — "gravity falling into place." Also applied as `modifiers={MODIFIERS}` on `DragOverlay` to restrict ghost movement to the vertical axis.

### T4.5 — `AddCardButton` + `CardTypePicker`

`AddCardButton`: hover-reveal `+` affordance between every card. Uses shadcn `Popover` anchored to the button. Opacity fades from 0 to 1 on parent hover via CSS `:hover` + child transition.

`CardTypePicker`: two-step flow.
- Step 1: four card type tiles (Content / Container / Process / Transient)
- Step 2 (Process only): six primitive tiles (Get / Split / Make / Compare / Check / Save)

On selection: calls `addCard` with a fully typed initial card, then `insertCard` to place it at the correct stream position. Uses `satisfies` for type-safe construction against the discriminated union.

### T4.6 — `useCardHighlight` hook

Walks `boardStore.cards` one level deep: finds all cards that link to `selectedCardId` via their `fields` values. Returns a `Set<string>` of card IDs. `StreamCard` applies `ring-2 ring-[var(--color-border-info)]` when a card's ID is in the set.

### T4.7 — Feature index

`src/features/stream/index.ts` exports only `Stream` and `useStream`. Internal components (`StreamCard`, `AddCardButton`, etc.) are not exported — they are implementation detail.

### T4.8 — Playground entry

`src/dev/entries/stream.tsx` seeds boardStore with 5 demo cards (text ContentCard, number ContentCard, ContainerCard with 2 tabs, ProcessCard-make, TransientCard-upload) in a `useEffect` via `useBoardStore.setState`. The entry is an exception to PLAYGROUND_RULES rule 3 — it imports from `src/features/stream` and `src/stores/`.

---

## Issues resolved

### Height jank during drag

**Symptom:** Cards jumped when hovering during drag because the speculative `arrayMove` reorder changed translated positions while stale measurements caused the virtualiser's size map to be wrong.

**Fix:** Removed `transition: 'transform 180ms ease'` from the virtualiser wrapper divs entirely. Positions now snap instantly to their speculative values. Only the `DragOverlay` ghost animates smoothly. The trade-off is accepted: stale-measurement jitter is worse than instant repositioning for a drag interaction.

### React "Maximum update depth exceeded" infinite loop

**Symptom:** Browser console: `Maximum update depth exceeded... at measureRects (chunk-NAO5ENO2.js:2102)... The above error occurred in the <DndContext2> component.`

**Root cause:** `DndContext`'s `useLatestValue` hook tracks all props via `Object.values(props)` in a layout effect dependency array. Unstable references in `modifiers` and event handlers caused the effect to fire every render → `measureRects` → `setRects` → setState → re-render → loop.

**Fix:** Two changes together solved it:
1. `MODIFIERS` moved from inline `[restrictToVerticalAxis]` to a module-level constant.
2. All four handlers wrapped in `useCallback` with minimal deps. Handlers read live store state via `useBoardStore.getState()` rather than closing over reactive selectors, keeping deps to `[streamId]` or `[]`.

---

## Packages installed

| Package | Version | Purpose |
|---|---|---|
| @tanstack/react-virtual | ^3.13.24 | Virtualised list rendering in Stream |

---

## Done conditions met

```
pnpm tsc --noEmit            → zero errors ✓
/dev/playground → Stream group → stream entry loads ✓
Demo cards render in the stream ✓
Cards drag to reorder correctly ✓
AddCardButton creates new cards at the correct position ✓
ContainerCard (full width) renders without layout breakage ✓
SortableContext receives the full card ID list, not just virtual subset ✓
EmbeddedCard is not used in StreamCard ✓
COMPONENTS.md has Feature components section ✓
DECISIONS.md has D002 entry ✓
React infinite loop (measureRects) resolved ✓
```
