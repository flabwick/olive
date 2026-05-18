# Phase 3 Execution Log — Card Types

**Completed:** 2026-05-17  
**Branch:** phase2  
**Preceded by:** Phase 2 (Shared Primitives)

---

## Overview

Phase 3 implemented all four card types as feature components on top of the Phase 2 primitives. All cards read from and write to `useBoardStore`. No Supabase calls. No AI calls.

---

## Contract changes made

### `llm/contracts/card.types.ts`

**`title: string` added to `BaseCard`**
All card types need a display title. Without it, `CardLinkPicker`, `EmbeddedCard`, and `SearchSubtype` result rows had no label to show. Adding to BaseCard means every card carries it — including cards created by upload in TransientCard.

**`ContainerTab` interface added**
```ts
export interface ContainerTab {
  id: string
  label: string
  childIds: string[]
}
```
Replaces the previous flat `childIds: string[]` and `label: string` on `ContainerCard`. The tab-based design requires tabs to be first-class objects with their own identity so they can be added, removed, renamed, and reordered independently.

**`ContainerCard` redesigned**
```ts
export interface ContainerCard extends BaseCard {
  type: 'container'
  tabs: ContainerTab[]   // was: childIds + label
}
```

### `llm/contracts/store.types.ts`

Added Card CRUD to `BoardStore`:
```ts
cards: Record<string, Card>
addCard: (card: Card) => void
updateCard: (id: string, updates: Partial<ContentCard> | Partial<ContainerCard> | Partial<ProcessCard> | Partial<TransientCard>) => void
removeCard: (id: string) => void
```

**Why the union signature on `updateCard`:** `Card` is a discriminated union. `Partial<Card>` only exposes fields common to all members (`id`, `type`, `title`, …). Calling `updateCard(id, { value: v })` would fail because `value` isn't on every member. The explicit union `Partial<ContentCard> | Partial<ContainerCard> | Partial<ProcessCard> | Partial<TransientCard>` correctly permits type-specific field updates.

---

## Task notes

### T3.1 — ContentCard

`ContentCard` wraps `CardShell` with:
- Front: `<Field>` for the typed value
- Back: `ContentCardBack` (metadata)
- `FilePreview` for `fieldType: 'file'` — a separate component that opens inline or in a portal

**FilePreview renderers:**
| Type | Renderer |
|---|---|
| pdf | pdfjs-dist canvas (all pages, sequential render) |
| docx | mammoth → HTML, sanitised with DOMPurify-style approach |
| txt / log | `<pre>` |
| md / mdx | Custom line-by-line parser with scoped CSS |
| json / code | Dark `<pre>` |
| csv | Sticky-header table |
| html | Sandboxed `<iframe>` |

pdfjs worker: `new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)` — Vite resolves this as an asset URL.

### T3.2 — ContainerCard

Tab-based panel. Design decisions:

**EmbeddedCard instead of nested CardShell**
Full CardShells inside a container would nest 3D perspective transforms causing visual glitches. `EmbeddedCard` is a thin custom renderer: mini-header (drag handle · type badge · title · fold caret) + framer-motion height fold + a content body switch (ContentBody, ProcessBody, FallbackBody). No flip, no edit bar, no resize handle.

**CSS variable scope for width**
CardShell's outer div width is `var(--card-width)`. ContainerCard wraps it in:
```tsx
<div style={{ '--card-width': 'var(--container-card-width)' } as React.CSSProperties}>
```
CSS variable scoping means CardShell inherits the wider width from its ancestor without any prop or primitive modification. `--container-card-width: 520px` is defined in `tokens.css`.

**Tab strip behaviour**
- Click → switch active tab
- Double-click label → inline rename (controlled `<input>`)
- Trash icon on active tab (only if >1 tabs remain)
- `+` button appends new tab, auto-focuses it
- Active tab shows child count badge
- dnd-kit `SortableContext` with `verticalListSortingStrategy` for card reorder within a tab

**`handleReorder` wiring**
`ContainerCardFront` calls `onReorder(tabId, newIds)` with the full reordered ID list. `ContainerCard` does:
```ts
saveTabs(tabs.map(t => t.id === tabId ? { ...t, childIds: newIds } : t))
```

### T3.3 — ProcessCard

6 primitives: Get, Split, Make, Compare, Check, Save.

**`_PrimitiveConfigBase`** is a shared renderer that accepts a `fields` array (from `PRIMITIVE_FIELDS[primitive]`) and dispatches per field:
- `card-link` → `CardLinkPicker` inline (toggled via `editingKey` state) or `CardLinkField` (read mode)
- `selection` with `options` → native `<select>`
- All other types → `<Field>` with `isEditing` toggle

Each primitive (GetConfig, SplitConfig, etc.) is a thin wrapper that passes the right `PRIMITIVE_FIELDS[primitive]` slice to `_PrimitiveConfigBase`.

**`ProcessCardFront`** shows:
- Primitive tab selector (6 icons + labels)
- Config panel via `_PrimitiveConfigBase`
- Run history summary (most recent run status + timestamp)

**`OutputHistoryPanel`** is used for the back face (already built in Phase 2).

### T3.4 — TransientCard

4 subtypes: Upload, Web, Search, Select.

**Subtype switcher** is shown in the card front as a 4-icon row. Clicking a different icon changes `card.subtype` via `updateCard`.

**OverlayPanel expansion** — the `↗` button sets `isExpanded = true`. The panel uses:
```tsx
<OverlayPanel isOpen={isExpanded} size="md" anchor="center" onClose={handleCollapse}
  breadcrumb={<Breadcrumb items={[{ label: card.title || 'Source' }]} />}>
```
OverlayPanel does not accept a `title` prop — it uses the `breadcrumb` slot in its header.

**UploadSubtype** — react-dropzone with `accept` typed as `Record<string, string[]>`. On drop, each file is converted to a `ContentCard` with `fieldType: 'file'` and `value: File`. `addCard` is called immediately. The dropped card IDs are tracked in local state to show a "N files added" confirmation.

**WebSearchSubtype / SearchSubtype** — stub UI with form inputs. No live calls.

**SelectSubtype** — card picker UI using `CardLinkPicker` inline.

### T3.5 — Cards feature index

`src/features/cards/index.ts` re-exports all four card components and the shared types. All consumer code imports from this path only.

---

## Issues resolved

### Implicit `any` in ContainerCard embedded card lookup
```ts
// Wrong — id is implicitly any
const embeddedCards = tab.childIds.map(id => cards[id]).filter(Boolean)

// Fixed — explicit type annotation + type guard
const embeddedCards = tab.childIds
  .map((id: string) => cards[id])
  .filter((c): c is NonNullable<typeof c> => c !== undefined)
```

### `CsvPreview` head possibly undefined
After `const [head, ...body] = rows`, `head` could be undefined if rows is empty. Fixed:
```ts
if (!rows || rows.length === 0) return <p>Empty file</p>
const [head, ...body] = rows
if (!head) return null
```

### `ProcessCardFront` outputs[0].runAt possibly undefined
Fixed: `card.outputs[0] && card.outputs[0].runAt` instead of `card.outputs.length > 0 && card.outputs[0].runAt`.

### OverlayPanel API mismatch
`TransientCard` initially called `<OverlayPanel title={...}>`. The primitive's API uses `isOpen` + `breadcrumb` (not a `title` prop). Fixed by importing `Breadcrumb` and composing correctly.

### Import depth errors
Files in `src/features/cards/` require more `../` levels to reach `llm/contracts/`:
- `src/features/cards/types.ts` (3 levels) → `../../../llm/contracts/`
- `src/features/cards/content/ContentCard.tsx` (4 levels) → `../../../../llm/contracts/`

---

## Packages installed

| Package | Version | Purpose |
|---|---|---|
| react-dropzone | ^14.3.0 | File upload UI in UploadSubtype |
| pdfjs-dist | ^4.10.0 | PDF canvas rendering in FilePreview |
| mammoth | ^1.9.0 | .docx → HTML conversion in FilePreview |

(`@dnd-kit/*` was installed in Phase 2.)

---

## Done conditions met

```
pnpm tsc --noEmit   → zero errors ✓
All four card types render in the playground Cards group ✓
ProcessCard shows all 6 primitive configs when viewed ✓
ContainerCard tabs switch, rename, add/remove, embedded cards fold ✓
TransientCard expands into OverlayPanel ✓
Upload in TransientCard creates real ContentCards in the store ✓
No Supabase calls. No AI calls. ✓
```
