# Phase 2 — Shared Primitives

**Status:** Not started  
**Depends on:** Phase 1 complete  
**Unlocks:** Phase 3 (all card types extend these primitives)

Phase 2 is the highest-leverage phase in the project. Six components built here are reused by every feature in Phases 3–10. Build them generically with clean APIs. A narrow API defined now prevents drift later.

**Rule for this phase:** No feature-specific logic. These components know nothing about boards, vault, or specific card types. They accept props and fire callbacks.

---

## New dependencies

```
framer-motion@^11.0.0        already installed in Phase 1
@dnd-kit/core@^6.3.0
@dnd-kit/sortable@^8.0.0
@dnd-kit/utilities@^3.2.2
fuse.js@^7.0.0
@tiptap/react@^2.11.0
@tiptap/pm@^2.11.0
@tiptap/starter-kit@^2.11.0
@tiptap/extension-placeholder@^2.11.0
@tiptap/extension-link@^2.11.0
```

TipTap is installed here because `FieldComponent` needs it for the text renderer. It will also be used in Phase 7 (vault wiki entries) — same install.

---

## Tasks

### T2.1 — FieldComponent

The most reused primitive in the project. Renders and edits any value type. Used in ContentCard (as the content itself), every ProcessCard field, ContainerCard children, and Vault entries.

**Contract:** `llm/contracts/card.types.ts` → `FieldValue`, `ContentFieldType`, `FieldLink`

Files to create:

```
src/primitives/field/
├── Field.tsx                    # Dispatcher — switches on fieldType, renders correct renderer
├── Field.types.ts               # FieldComponentProps interface
├── renderers/
│   ├── TextField.tsx            # TipTap rich text editor
│   ├── NumberField.tsx          # Input[type=number] with formatting
│   ├── DateField.tsx            # Date picker
│   ├── UrlField.tsx             # URL input + preview strip
│   ├── SelectionField.tsx       # Multi-option selector
│   ├── FileField.tsx            # File display (upload handled by TransientCard)
│   ├── WebResultField.tsx       # Read-only web result card
│   ├── SearchResultField.tsx    # Read-only search result card
│   └── CardLinkField.tsx        # Displays a linked card reference + output condition
└── index.ts                     # exports { Field }
```

`Field.tsx` interface:
```ts
interface FieldComponentProps {
  fieldType: ContentFieldType
  value: FieldValue
  isEditing: boolean
  onChange: (value: FieldValue) => void
  onEditStart?: () => void
  onEditEnd?: () => void
}
```

Renderers receive the resolved value and an `onChange` callback. They do not talk to Zustand or Supabase — they are pure display/edit components.

`CardLinkField.tsx` displays the linked card's title and output condition badge. Clicking it fires `onEditStart` which the parent uses to open `CardLinkPicker`.

---

### T2.2 — CardShell

The universal card wrapper. All four card types (Phase 3) extend this. Build it as a slot-based component — it does not care what the front or back contains.

**Contract:** None — CardShell has no dependency on card types. It receives slots.

Files to create:

```
src/primitives/card-shell/
├── CardShell.tsx        # Flip animation, front/back slots, sizing, drag handle
├── CardHeader.tsx       # Type indicator badge, title input, action buttons slot
└── index.ts             # exports { CardShell, CardHeader }
```

`CardShell.tsx` interface:
```ts
interface CardShellProps {
  front: React.ReactNode
  back: React.ReactNode
  header: React.ReactNode
  isFlipped: boolean
  onFlip: () => void
  isDragging?: boolean
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>
  className?: string
}
```

Flip animation: Framer Motion `rotateY` on a perspective wrapper. Front face `rotateY(0)`, back face `rotateY(180deg)`, shell flips to `rotateY(180deg)`. Use `backface-visibility: hidden` on both faces.

Drag handle: a small grip area in `CardHeader` that receives `dragHandleProps` from dnd-kit's `useSortable`. The shell itself is not the drag target — only the handle is.

Card sizing: default width `280px`, min-height `120px`. These are CSS custom properties set in `tokens.css`:
```css
--card-width: 280px;
--card-min-height: 120px;
```

---

### T2.3 — MagicWandInput

The AI description input that lives on every card's header. Stateless — it fires a callback and does nothing else. AI integration (Phase 8) wires up the callback.

Files to create:

```
src/primitives/magic-wand/
├── MagicWandInput.tsx   # Expandable textarea + submit button + loading state
└── index.ts
```

Interface:
```ts
interface MagicWandInputProps {
  onSubmit: (description: string) => Promise<void>
  isLoading?: boolean
  placeholder?: string
}
```

Behaviour: collapsed by default (just the wand icon in CardHeader). Clicking the icon expands a textarea inline. Submitting fires `onSubmit` and collapses. While `isLoading` is true, show a spinner and disable the input.

The component does not know what `onSubmit` does. In Phases 3–7, `onSubmit` is a no-op. Phase 8 replaces it with the real AI call.

---

### T2.4 — OverlayPanel

A floating panel with a breadcrumb slot. Used as: transient card expansion, popup output view, advanced/manual config panel, vault item preview. One component, many contexts.

**Contract:** `llm/contracts/store.types.ts` → `UIStore.overlayStack` (for push/pop)

Files to create:

```
src/primitives/overlay/
├── OverlayPanel.tsx     # Floating panel, backdrop, close button
├── Breadcrumb.tsx       # Breadcrumb trail for nested overlays
└── index.ts
```

Interface:
```ts
interface OverlayPanelProps {
  isOpen: boolean
  onClose: () => void
  breadcrumb?: React.ReactNode
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'fullscreen'
  anchor?: 'center' | 'right'
}
```

The panel does not manage its own open state — the parent does, driven by `UIStore.overlayStack`. Opening and closing fires `pushOverlay`/`popOverlay` on the store. This ensures only one overlay is open at a time unless intentionally stacked.

Framer Motion `AnimatePresence` for enter/exit animation.

---

### T2.5 — OutputHistoryPanel

The back face of every ProcessCard. Displays a tabbed list of past runs. All 6 process card primitives (Phase 3) use the same panel — only their output content differs.

**Contract:** `llm/contracts/card.types.ts` → `ProcessCardOutput`

Files to create:

```
src/primitives/output-history/
├── OutputHistoryPanel.tsx   # Tab strip of runs + selected run detail view
├── OutputTab.tsx            # Single run tab (timestamp, status badge)
└── index.ts
```

Interface:
```ts
interface OutputHistoryPanelProps {
  outputs: ProcessCardOutput[]
  onExport?: (output: ProcessCardOutput) => void
}
```

Tab strip: most recent run first. Each tab shows the run timestamp and a status badge (pending / running / success / error). The detail view shows `output.result` rendered as formatted JSON for now — Phase 8 will make this richer.

Export button per tab fires `onExport` — in Phase 6 this sends the output to the Dock.

---

### T2.6 — CardLinkPicker

A Fuse.js-powered picker for selecting a card and output condition when linking a field. Used in `CardLinkField` (when the user wants to link a field to another card's output), the command palette (Phase 10), and TransientCard's select subtype (Phase 3).

**Contract:** `llm/contracts/card.types.ts` → `FieldLink`, `Card`

Files to create:

```
src/primitives/card-link-picker/
├── CardLinkPicker.tsx   # Search input + results list + output condition selector
└── index.ts
```

Interface:
```ts
interface CardLinkPickerProps {
  cards: Card[]          // cards in current board, passed by parent
  onSelect: (link: FieldLink) => void
  onClose: () => void
}
```

Fuse.js config: search over card title and type. Threshold `0.3`. Keys: `['title', 'type']`. The `cards` array comes from `useBoardStore` in the parent — the picker itself does not read from the store.

After selecting a card, show a secondary step: pick the output condition (`most-recent`, a specific value, or a status). This resolves to a `FieldLink` object which is passed to `onSelect`.

---

## Contracts updated

No new contracts. This phase implements against existing `card.types.ts` and `store.types.ts`.

If a type is missing from the contracts during implementation, propose the addition in the response under `## Contract updates needed` before proceeding.

---

## Done condition

```
pnpm tsc --noEmit   → zero errors
```

All six primitives render without errors in isolation. No Supabase calls. No AI calls. No board or vault logic. Each primitive's `index.ts` exports its public API.

Test each primitive manually by importing it into `src/app/routes/board.$boardId.tsx` temporarily, then remove before Phase 3.