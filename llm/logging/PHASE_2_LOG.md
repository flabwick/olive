# Phase 2 Execution Log

**Branch:** phase1  
**Started:** 2026-05-17  
**Status:** In progress

---

## T2.1–T2.7 — Initial primitives (prior sessions)

Field, CardShell, CardHeader, MagicWandInput, OverlayPanel, Breadcrumb, OutputHistoryPanel, CardLinkPicker built and playground-verified. See git history on `phase1` branch for details.

---

## T2.8 — FileViewer primitive

**Date:** 2026-05-17

### Files created
- `src/primitives/file-viewer/FileViewer.tsx`
- `src/primitives/file-viewer/index.ts`
- `src/styles/fileviewer.css`
- `src/dev/entries/file-viewer.tsx`

### What was built
Reads a `File` object and renders it inline below a dark terminal-style header bar (ext badge, filename, human-readable size, download button).

**Renderer dispatch by MIME / extension (`EXT_MAP`):**
| Format | Renderer |
|---|---|
| `txt`, `log` | `<pre>` with monospace font |
| `md`, `mdx` | Custom line-by-line markdown parser → `dangerouslySetInnerHTML` with scoped `.fv-md` CSS |
| `json`, code files | Dark `<pre>` |
| `csv` | Sticky-header table (`.fv-csv-table`) with alternating rows |
| `html` | Sandboxed `<iframe>` via blob URL |
| `pdf` | `<embed>` via blob URL |
| `epub` | Download prompt only |
| Unknown | File info card |

**Markdown parser** (`markdownToHtml`): line-by-line, fenced-code-block protection via placeholder tokens before processing, inline formatting via `inlineFmt()`. Handles headings, bold/italic/code/links/images, blockquotes, unordered/ordered lists, horizontal rules, fenced code with language badge.

**Blob URL cleanup:** all object URLs created for PDF/HTML rendering are revoked in the `useEffect` cleanup.

**FileField integration:** `src/primitives/field/renderers/FileField.tsx` updated with a View/Eye toggle. When active, `FileViewer` renders inline below the file chip with the top border-radius removed for visual continuity.

### Playground entry
`src/dev/entries/file-viewer.tsx` — 6 tabs with synthetic `File` objects: Markdown (research summary), Plain text (field notes), JSON (config data), CSV (experiment results), Python (data processing script), HTML (dashboard page). `React.useMemo` prevents file re-creation on each render.

### Issues resolved
- `String.prototype.replace()` callback extra params typed as `unknown` in strict TypeScript → explicitly typed as `(_m: string, lang: string, code: string) => string`
- Regex match groups `string | undefined` even when guaranteed → `?? ''` fallbacks on all group accesses
- CSV header destructure `const [header, ...body] = rows` → `string[] | undefined` → changed to `rows[0]` + early return

---

## T2.6 (redesign) — OutputHistoryPanel typed Field results

**Date:** 2026-05-17

### Files modified
- `src/primitives/output-history/OutputHistoryPanel.tsx` — full rewrite
- `src/primitives/output-history/index.ts` — removed `OutputTab` export (now internal)
- `src/dev/entries/output-history.tsx` — full rewrite with typed demo datasets

### What changed
Previous implementation showed raw JSON. Redesigned to use shadcn `Tabs` and render each run's result as a typed `<Field>`.

**`inferResult(raw: unknown)`** — runtime type inference:
1. `instanceof File` → `fieldType: 'file'`
2. `instanceof URL` → `fieldType: 'url'`
3. `instanceof Date` → `fieldType: 'date'`
4. `typeof === 'number'` → `fieldType: 'number'`
5. `typeof === 'string'` → try `new URL(raw)` (URL sniff), else `fieldType: 'text'`
6. Fallback → `JSON.stringify` as text

**Tab strip:** shadcn `TabsList` with `overflowX: auto; justifyContent: flex-start` so variable run counts scroll horizontally without wrapping. Each `TabsTrigger` shows "Run N", time, and a coloured status badge.

**ResultCard** per run status:
- `pending` → Clock icon, muted border
- `running` → spinning Spinner icon, amber warning surface
- `error` → red surface with `<pre>` error text
- `success` → bordered content card with field-type label strip (showing inferred type) + `<Field>` render + Export button

**Playground datasets:** TEXT_OUTPUTS (HTML strings), NUMBER_OUTPUTS (numerics with a `running` state), FILE_OUTPUTS (`new File([content], 'name.ext')`), URL_OUTPUTS (strings auto-detected as URL type).

---

## T2.9 — CardShell header redesign + edit bar + resize

**Date:** 2026-05-17

### Files modified
- `src/styles/tokens.css` — `--card-width: 280px` → `360px`
- `src/primitives/card-shell/CardHeader.tsx` — full rewrite
- `src/primitives/card-shell/CardShell.tsx` — full rewrite
- `src/dev/entries/card-shell.tsx` — full rewrite

### CardHeader changes
Removed `actions?: React.ReactNode` slot and `onFlip`/`isFlipped` external props. All buttons now explicit.

**Button row** (left to right):
| Element | Icon | Condition |
|---|---|---|
| Drag handle | DotsSixVertical | Always |
| Type badge | — (text) | Always |
| Editable title | — (input) | Always |
| Edit bar toggle | PencilSimple (amber when active) | Always |
| Run | Play | `cardType === 'process'` |
| Save | FloppyDisk | `cardType === 'content'` |
| Fold | CaretUp / CaretDown | Always |
| Flip | ArrowsClockwise | Always |
| Close | X | When `onClose` provided |

Lock/Unlock button was initially added then removed as unnecessary.

**New props:** `isEditing`, `onToggleEdit`, plus all button callbacks now explicit instead of via an `actions` slot.

### CardShell changes

**State moved internal:** `isFlipped` → `flipMode: 'none' | 'back' | 'edit'`, `isFolded`, `isEditing`, `editText`, `wandLoading`, `manualHeight`.

**`flipMode` logic:**
- `'none'` → front face visible
- `'back'` → normal flip (output history / back content)
- `'edit'` → configure flip (editFields content)
- Header flip button toggles `none ↔ back`; clicking flip while folded auto-unfolds first
- Edit bar sliders icon → sets `flipMode = 'edit'`

**Edit bar** (shown when `isEditing`):
- Slim tertiary-background strip at bottom of card body
- `[input "Describe a change…"] [✨ wand] [| divider] [⚙ sliders]`
- Enter submits to `onEdit` (async, clears + closes); Escape dismisses
- Wand amber when input non-empty; sliders → configure flip
- `autoFocus` on mount

**Back face:** conditional content based on `flipMode`:
- `'back'` → title label + "Back" flip button + `{back}` content
- `'edit'` → "Configure" label + "Done" flip button + `{editFields}` content
- Both faces end with `<ResizeHandle />`

**Resize handle:**
- 10px strip with centered 24×2px pill indicator
- Pill darkens on hover; cursor `ns-resize`
- `onMouseDown` → global `mousemove`/`mouseup` listeners
- `outerRef` on the untransformed perspective div → `offsetHeight` always reliable regardless of which face is visible
- `manualHeight` enforces `MIN_HEIGHT = 120px` via `Math.max`
- When `manualHeight` set and not folded: front face gets `height: manualHeight`; fold `motion.div` gets `flex: 1, overflow: auto, maxHeight: manualHeight - 36 - 10`
- When folded: `height` removed from front face, fold animation collapses body normally
- Back face (absolute, `inset: 0`) inherits height from flip container which is driven by front face → resize works from both faces

**Playground `editFields`:** each card type has relevant config rows using `ConfigRow` / `ConfigInput` / `ConfigSelect` helper components local to the entry file.

### Issues resolved during this task
None — TypeScript passed clean on first attempt for all changes.

---

## TypeScript verification

All changes pass `pnpm tsc --noEmit` with zero errors after each task.

---

## Events

- 2026-05-17: FileViewer primitive and playground entry created
- 2026-05-17: OutputHistoryPanel redesigned with typed Field results and shadcn Tabs
- 2026-05-17: CardShell/CardHeader full API redesign — header internalized, buttons explicit
- 2026-05-17: `--card-width` widened 280→360px
- 2026-05-17: Edit bar added (AI + manual sliders → configure flip)
- 2026-05-17: Lock/unlock button added then removed
- 2026-05-17: Resize handle added to front and back faces with shared `manualHeight` state
- 2026-05-17: COMPONENTS.md, PHASE.md, PHASE_2_LOG.md updated
