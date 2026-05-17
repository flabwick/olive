# Olive — Phase Tracker

**Current Phase:** Phase 1 — Design System  
**Status:** In progress  
**Branch:** phase/PHASE_0-BULK1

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
| T1.4 | Verify grain and patterns | ✓ Complete (verify in playground) |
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

## Phase 2 — Primitives

**Status:** In progress  
**Depends on:** Phase 1 (complete)  
**Branch:** phase1

Phase 2 builds the cross-feature shared primitives under `src/primitives/`.
Each primitive has its own directory with an `index.ts` public API.

See `llm/logging/PHASE_2_LOG.md` for full execution log.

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

New files from Phase 2 (to date):
- `src/primitives/field/` (index, Field, 9 renderers)
- `src/primitives/field/HeadingFoldExtension.tsx`
- `src/primitives/card-shell/` (CardShell, CardHeader, index)
- `src/primitives/magic-wand/` (MagicWandInput, index)
- `src/primitives/overlay/` (OverlayPanel, Breadcrumb, index)
- `src/primitives/output-history/` (OutputHistoryPanel, index)
- `src/primitives/card-link-picker/` (CardLinkPicker, index)
- `src/primitives/file-viewer/` (FileViewer, index)
- `src/styles/tiptap.css` (`.pm-folded { display: none }` fold rule)
- `src/styles/fileviewer.css` (`.fv-md`, `.fv-csv-table`, `.fv-code-block`)
- `src/dev/entries/field.tsx`
- `src/dev/entries/card-shell.tsx`
- `src/dev/entries/magic-wand.tsx`
- `src/dev/entries/overlay-panel.tsx`
- `src/dev/entries/output-history.tsx`
- `src/dev/entries/card-link-picker.tsx`
- `src/dev/entries/file-viewer.tsx`
