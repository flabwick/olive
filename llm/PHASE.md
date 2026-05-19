# Olive — Phase Tracker

**Current Phase:** Phase 3 — Card Types  
**Status:** Complete  
**Branch:** phase2

---

## Phase 0 — Scaffold

**Status:** Complete (2026-05-14)

All tasks complete. See `llm/logging/PHASE_0_LOG.md` for full execution log.

| Task | Description | Status |
|---|---|---|
| T0.1 | Bootstrap (Vite + TS) | ✓ Complete |
| T0.2 | Tailwind + tokens | ✓ Complete |
| T0.3 | TanStack Router | ✓ Complete |
| T0.4 | Zustand stores | ✓ Complete |
| T0.5 | Supabase client | ✓ Complete |
| T0.6 | Icon wrapper | ✓ Complete |
| T0.7 | shadcn/ui init | ✓ Complete |
| T0.8 | Constants stubs | ✓ Complete |
| T0.9 | Card types contract | ✓ Complete |
| T0.10 | AI contract | ✓ Complete |
| T0.11 | .llmignore | ✓ Complete |
| T0.12 | llm/ scaffold | ✓ Complete (SPEC.md blocked) |

---

## Phase 1 — Design System

**Status:** Complete (2026-05-15)  
**Depends on:** Phase 0 (complete)  
**Unlocks:** Phase 2 (primitives)

All tasks complete. See `llm/logging/PHASE_1_LOG.md` for full execution log.

| Task | Description | Status |
|---|---|---|
| T1.1 | Finalise token values (Literata, remove dark mode) | ✓ Complete |
| T1.2 | Complete shadcn/ui component set | ✓ Complete |
| T1.3 | Custom Chip component | ✓ Complete |
| T1.4 | Verify grain and patterns | ✓ Complete |
| T1.5 | Create COMPONENTS.md | ✓ Complete |
| T1.6 | Playground route system | ✓ Complete |
| T1.7 | Create PLAYGROUND_RULES.md | ✓ Complete |
| T1.8 | Populate initial playground entries | ✓ Complete |
| T1.9 | Update AGENT.md | ✓ Complete |
| T1.10 | Update PHASE.md | ✓ Complete |

New files from Phase 1:
- `llm/COMPONENTS.md`
- `llm/PLAYGROUND_RULES.md`
- `src/dev/PlaygroundShell.tsx`
- `src/dev/PlaygroundIndex.tsx`
- `src/dev/entries/tokens.tsx`
- `src/dev/entries/grain-patterns.tsx`
- `src/dev/entries/shadcn-atoms.tsx`
- `src/dev/entries/chip.tsx`
- `src/app/routes/dev.tsx`
- `src/app/routes/dev.playground.tsx`
- `src/components/ui/chip.tsx`

---

## Phase 2 — Shared Primitives

**Status:** Complete (2026-05-17)  
**Depends on:** Phase 1 (complete)  
**Branch:** phase1  
**Unlocks:** Phase 3 (all card types extend these primitives)

All tasks complete. See `llm/logging/PHASE_2_LOG.md` for full execution log.

| Task | Description | Status |
|---|---|---|
| T2.1 | Field primitive — 9 renderer dispatch | ✓ Complete |
| T2.2 | FoldableHeading TipTap extension | ✓ Complete |
| T2.3 | CardShell + CardHeader primitives | ✓ Complete |
| T2.4 | MagicWandInput primitive | ✓ Complete |
| T2.5 | OverlayPanel + Breadcrumb primitives | ✓ Complete |
| T2.6 | OutputHistoryPanel — typed Field results via shadcn Tabs | ✓ Complete |
| T2.7 | CardLinkPicker primitive | ✓ Complete |
| T2.8 | FileViewer primitive | ✓ Complete |
| T2.9 | CardShell header redesign (buttons, edit bar, resize) | ✓ Complete |
| T2.10 | CardMentionInput primitive (`@` trigger chip input) | ✓ Complete |

New files from Phase 2:
- `src/primitives/field/` (index, Field, 9 renderers, HeadingFoldExtension)
- `src/primitives/card-shell/` (CardShell, CardHeader, index)
- `src/primitives/magic-wand/` (MagicWandInput, index)
- `src/primitives/overlay/` (OverlayPanel, Breadcrumb, index)
- `src/primitives/output-history/` (OutputHistoryPanel, index)
- `src/primitives/card-link-picker/` (CardLinkPicker, index)
- `src/primitives/file-viewer/` (FileViewer, index)
- `src/primitives/card-mention/` (CardMentionInput, index)
- `src/styles/tiptap.css`
- `src/styles/fileviewer.css`
- `src/dev/entries/field.tsx`
- `src/dev/entries/card-shell.tsx`
- `src/dev/entries/overlay-panel.tsx`
- `src/dev/entries/output-history.tsx`
- `src/dev/entries/card-link-picker.tsx`
- `src/dev/entries/file-viewer.tsx`
- `src/dev/entries/card-mention.tsx`

Note: `src/dev/entries/magic-wand.tsx` was created then removed from the playground — its functionality is embedded directly in CardShell's edit bar.

---

## Phase 3 — Card Types

**Status:** Complete (2026-05-17)  
**Depends on:** Phase 2 (complete)  
**Branch:** phase2  
**Unlocks:** Phase 4 (board and stream layout)

All four card types implemented. All read from `useBoardStore`. No Supabase calls. No AI calls.

See `llm/logging/PHASE_3_LOG.md` for full execution log.

| Task | Description | Status |
|---|---|---|
| T3.1 | ContentCard — single typed value, FilePreview (pdfjs + mammoth) | ✓ Complete |
| T3.2 | ContainerCard — tab-based panel with embedded sortable cards | ✓ Complete |
| T3.3 | ProcessCard — 6 primitives (Get, Split, Make, Compare, Check, Save) | ✓ Complete |
| T3.4 | TransientCard — 4 subtypes (Upload, Web, Search, Select) | ✓ Complete |
| T3.5 | Cards feature index (`src/features/cards/index.ts`) | ✓ Complete |

### Contract updates (Phase 3)

`llm/contracts/card.types.ts`:
- Added `title: string` to `BaseCard` (all card types now have a display title)
- Added `ContainerTab { id, label, childIds[] }` interface
- `ContainerCard.childIds` + `ContainerCard.label` → replaced by `ContainerCard.tabs: ContainerTab[]`

`llm/contracts/store.types.ts`:
- Added `cards: Record<string, Card>` to `BoardStore`
- Added `addCard(card: Card): void`
- Added `updateCard(id, updates: Partial<ContentCard> | Partial<ContainerCard> | Partial<ProcessCard> | Partial<TransientCard>): void`
- Added `removeCard(id: string): void`

`src/constants/card-primitives.ts`:
- Added `PrimitiveFieldDef` interface
- Added `PRIMITIVE_FIELDS: Record<ProcessPrimitive, PrimitiveFieldDef[]>` — field schemas for all 6 process primitives

### New packages (Phase 3)

| Package | Version | Purpose |
|---|---|---|
| `react-dropzone` | ^14.3.0 | File upload UI in UploadSubtype |
| `pdfjs-dist` | ^4.10.0 | PDF canvas rendering in FilePreview |
| `mammoth` | ^1.9.0 | .docx → HTML conversion in FilePreview |

(`@dnd-kit/*` was installed in Phase 2.)

### New files from Phase 3

**Feature cards:**
- `src/features/cards/types.ts` — shared prop interfaces (ContentCardProps, ContainerCardProps, ProcessCardProps, TransientCardProps)
- `src/features/cards/index.ts` — public API re-export
- `src/features/cards/content/ContentCard.tsx`
- `src/features/cards/content/ContentCardBack.tsx`
- `src/features/cards/content/fields/FilePreview.tsx`
- `src/features/cards/content/index.ts`
- `src/features/cards/container/ContainerCard.tsx`
- `src/features/cards/container/ContainerCardFront.tsx`
- `src/features/cards/container/ContainerCardBack.tsx`
- `src/features/cards/container/EmbeddedCard.tsx`
- `src/features/cards/container/index.ts`
- `src/features/cards/process/ProcessCard.tsx`
- `src/features/cards/process/ProcessCardFront.tsx`
- `src/features/cards/process/primitives/_PrimitiveConfigBase.tsx`
- `src/features/cards/process/primitives/GetConfig.tsx`
- `src/features/cards/process/primitives/SplitConfig.tsx`
- `src/features/cards/process/primitives/MakeConfig.tsx`
- `src/features/cards/process/primitives/CompareConfig.tsx`
- `src/features/cards/process/primitives/CheckConfig.tsx`
- `src/features/cards/process/primitives/SaveConfig.tsx`
- `src/features/cards/process/index.ts`
- `src/features/cards/transient/TransientCard.tsx`
- `src/features/cards/transient/subtypes/UploadSubtype.tsx`
- `src/features/cards/transient/subtypes/WebSearchSubtype.tsx`
- `src/features/cards/transient/subtypes/SearchSubtype.tsx`
- `src/features/cards/transient/subtypes/SelectSubtype.tsx`
- `src/features/cards/transient/index.ts`

**Playground entries:**
- `src/dev/entries/content-card.tsx`
- `src/dev/entries/container-card.tsx`
- `src/dev/entries/process-card.tsx`
- `src/dev/entries/transient-card.tsx`

### Modified files (Phase 3)

| File | Change |
|---|---|
| `llm/contracts/card.types.ts` | `title` on BaseCard, `ContainerTab`, ContainerCard redesign |
| `llm/contracts/store.types.ts` | Card CRUD actions added |
| `src/stores/board.store.ts` | Implemented `addCard`, `updateCard`, `removeCard` |
| `src/primitives/card-shell/CardShell.tsx` | `cardType` union extended with `'transient'` |
| `src/primitives/card-shell/CardHeader.tsx` | `cardType` union extended with `'transient'` |
| `src/constants/card-primitives.ts` | Added `PrimitiveFieldDef`, `PRIMITIVE_FIELDS` |
| `src/styles/tokens.css` | Added `--container-card-width: 520px` |
| `src/dev/PlaygroundShell.tsx` | Added Cards group with 4 entries |
| `src/dev/PlaygroundIndex.tsx` | Added Cards group with 4 entries |

### Done condition

```
pnpm tsc --noEmit   → zero errors ✓
All four card types render in the playground Cards group ✓
ProcessCard shows all 6 primitive configs when viewed ✓
ContainerCard tabs switch, rename, add/remove, embedded cards fold ✓
TransientCard expands into OverlayPanel ✓
Upload in TransientCard creates real ContentCards in the store ✓
No Supabase calls. No AI calls. ✓
```

---

## Phase 4 — Stream

**Status:** Complete (2026-05-17)
**Depends on:** Phase 3 (complete)
**Branch:** phase2
**Unlocks:** Phase 5 (board wraps streams; StreamTabs, SplitScreen, BoardSwitcher all compose Stream)

All stream tasks complete. New dependency: `@tanstack/react-virtual@^3.13.24`.

See `llm/logging/PHASE_4_LOG.md` for full execution log (if created).

| Task | Description | Status |
|---|---|---|
| T4.0 | Contract updates — `Stream` interface, store CRUD, `UIStore.activeStreamId` | ✓ Complete |
| T4.1 | `useStream` hook | ✓ Complete |
| T4.2 | `useStreamVirtualiser` hook (with `rangeExtractor` — see D002) | ✓ Complete |
| T4.3 | `StreamCard` component | ✓ Complete |
| T4.4 | `Stream` component (DndContext + SortableContext + virtualizer) | ✓ Complete |
| T4.5 | `AddCardButton` + `CardTypePicker` | ✓ Complete |
| T4.6 | `useCardHighlight` hook | ✓ Complete |
| T4.7 | `src/features/stream/index.ts` | ✓ Complete |
| T4.8 | Playground entry — Stream group | ✓ Complete |
| T4.9 | `COMPONENTS.md` — Feature components section | ✓ Complete |

### Contract updates (Phase 4)

`llm/contracts/store.types.ts`:
- Added `Stream` interface (`id`, `boardId`, `name`, `cardIds: string[]`)
- Replaced `streams: Record<string, unknown>` → `streams: Record<string, Stream>`
- Added `addStream`, `removeStream`, `renameStream`, `reorderCard`, `moveCard`, `insertCard` to `BoardStore`
- Added `activeStreamId: string | null` and `setActiveStream` to `UIStore`

### New files from Phase 4

- `src/features/stream/hooks/useStream.ts`
- `src/features/stream/hooks/useStreamVirtualiser.ts`
- `src/features/stream/hooks/useCardHighlight.ts`
- `src/features/stream/components/StreamCard.tsx`
- `src/features/stream/components/StreamCardOverlay.tsx`
- `src/features/stream/components/AddCardButton.tsx`
- `src/features/stream/components/CardTypePicker.tsx`
- `src/features/stream/components/Stream.tsx`
- `src/features/stream/index.ts`
- `src/dev/entries/stream.tsx`

### Modified files (Phase 4)

| File | Change |
|---|---|
| `llm/contracts/store.types.ts` | `Stream` interface + store action additions |
| `src/stores/board.store.ts` | Stream CRUD implemented; demo seed stream added |
| `src/stores/ui.store.ts` | `activeStreamId` + `setActiveStream` added |
| `src/dev/PlaygroundShell.tsx` | Stream group added |
| `src/dev/PlaygroundIndex.tsx` | Stream group added |
| `llm/COMPONENTS.md` | Feature components section added |
| `llm/DECISIONS.md` | D002 — dnd-kit + TanStack Virtual approach |

### Done condition

```
pnpm tsc --noEmit   → zero errors
pnpm dev            → /dev/playground → Stream group → stream entry loads
                    → demo cards render in the stream
                    → cards drag to reorder correctly
                    → AddCardButton creates new cards at the correct position
                    → ContainerCard (520px wide) renders without layout breakage
SortableContext receives the full card ID list, not just the virtual subset ✓
EmbeddedCard is not used in StreamCard ✓
COMPONENTS.md has a Feature components section listing stream-internal components ✓
DECISIONS.md has a D002 entry documenting the dnd-kit + virtual scroll approach ✓
```

---

## Inter-phase — CardShell improvements
Date: 2026-05-19  
Branch: phase3

Post-Phase-4 improvements to `CardShell` and related components. Not part of any numbered phase — applied on top of the Phase 4 baseline before Phase 5 begins.

### Changes

**1. Card header redesign (three-zone layout + type colors)**
- `CardHeader` reorganised into three zones: left (drag handle + fold caret), center (type badge + title), right (flip · edit · run pill/save · close).
- Run action becomes a labelled pill button for process cards; save stays an icon for content cards.
- Per-card-type header background via `--color-header-*` tokens and `getCardHeaderBg()` helper. Dark variant (make/save/compare) inverts chrome to warm-cream.
- Close (X) button wired: `StreamCard` now passes `onClose={() => removeCard(card.id)}` to all four card types.
- See D004.

**2. Resize ceiling + handle positioning**
- Resize ceiling computed from DOM (`faceRef.offsetHeight − bodyRef.clientHeight + bodyRef.scrollHeight`) — no approximation constant. Hard clamp: `Math.max(MIN_HEIGHT, Math.min(raw, maxHeight))`.
- `APPROX_HEADER_H`, `bodyMaxH`, and rubber-band resist logic all removed.
- Resize handle indicator bar `position: absolute; bottom: 3px` — stays visually anchored at card bottom edge regardless of content height.
- See D005.

**3. Fold animation performance**
- Replaced Framer Motion `animate={{ height }}` (per-frame JS layout reflow) with CSS `grid-template-rows: 0fr/1fr` transition (compositor-only, zero JS per frame).
- `minHeight: 0` on the inner grid child is a required invariant for full collapse.
- See D003.

### Modified files

| File | Change |
|---|---|
| `src/styles/tokens.css` | Added 8 `--color-header-*` tokens |
| `src/primitives/card-shell/CardHeader.tsx` | Three-zone layout, type color helpers, RunPill, close button |
| `src/primitives/card-shell/CardShell.tsx` | DOM-measured resize ceiling, CSS grid fold, back-face header parity |
| `src/features/cards/process/ProcessCard.tsx` | Passes `processSubtype={card.primitive}` to CardShell |
| `src/features/stream/components/StreamCard.tsx` | Wires `onClose={() => removeCard(card.id)}` for all card types |
| `src/dev/entries/card-shell.tsx` | Updated playground: all 6 process variants, close/fold/resize demos |
| `llm/COMPONENTS.md` | Updated CardShell, CardHeader, StreamCard entries |
| `llm/DECISIONS.md` | Added D003, D004, D005 |

---

## Phase 5 — Board Layout

**Status:** Planned  
**Depends on:** Phase 4 (complete)  
**Branch:** TBD  
**Unlocks:** Phase 6 (auth + persistence; board structure is required before data can sync)

Phase 5 builds the board shell that wraps and composes `Stream`. All layout modes share a single `Stream` component instance per column — no parallel implementations.

| Task | Description | Status |
|---|---|---|
| T5.0 | Contract updates — `Board` interface, `BoardStore` board CRUD, `UIStore` layout state | Planned |
| T5.1 | `StreamTabs` component — tab strip that switches the active stream; reads `UIStore.activeStreamId` | Planned |
| T5.2 | `Board` component — single-stream layout wrapping `Stream` with `StreamTabs` above | Planned |
| T5.3 | `SplitScreen` component — two-column layout; each column is a `Stream`; divider drag-to-resize | Planned |
| T5.4 | `BoardSwitcher` component — switcher between boards in the sidebar | Planned |
| T5.5 | `BoardHeader` component — board title, layout mode toggle (single / split), board actions menu | Planned |
| T5.6 | Wire board route — `/board/:boardId` renders `Board` via TanStack Router | Planned |
| T5.7 | Playground entry — Board group | Planned |
| T5.8 | Update COMPONENTS.md, DECISIONS.md, PHASE.md | Planned |

### Done condition

```
pnpm tsc --noEmit   → zero errors
/board/:boardId     → renders board with stream
StreamTabs switches the active stream
SplitScreen shows two streams side-by-side; divider is draggable
BoardSwitcher lists boards from the store; clicking switches active board
No Supabase calls. No AI calls.
```
