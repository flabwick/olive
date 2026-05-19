# Component registry

The agent checks this file before creating any new component.
If a component close to what you need already exists, extend or compose it.
Do not create a new component that duplicates the purpose of an existing one.

**Rule:** A component belongs in `src/components/ui/` or `src/primitives/` only if it
is used in two or more distinct places. Single-use components live inside their
feature folder and are not listed here.

---

## Styling conventions

All components follow the Olive refined neo-brutalism system. Full guide: `llm/STYLING.md`.

| Decision | Default | Ghost / muted |
|---|---|---|
| Border weight | `2px solid var(--color-text-secondary)` | `1px solid var(--color-border-primary)` |
| Shadow | `var(--shadow-card)` on cards, `var(--shadow-sm)` on inline elements | none |
| Background | `--color-background-secondary` | transparent |
| Radius | `--border-radius-md` (panels, cards) | `--border-radius-sm` (chips, badges, tags) |
| Accent colour | Use `--color-brand-*` tokens — never generic primaries | — |
| Typography | `--font-sans` for all labels/UI | `--font-serif` for content text only |

**Never** hardcode a hex value, use `box-shadow` with a blur radius, or use pure white/grey as a surface.

---

## shadcn/ui components
Installed via CLI. Never hand-edited. Source of truth is `components.json`.
To update a shadcn component, re-run the CLI — do not edit the file directly.

| Component | File | Used for |
|---|---|---|
| Button | components/ui/button.tsx | Primary actions throughout |
| Badge | components/ui/badge.tsx | Status indicators, type labels |
| Input | components/ui/input.tsx | Text field atom |
| Select | components/ui/select.tsx | Dropdown selection |
| Textarea | components/ui/textarea.tsx | Multi-line text input |
| Tooltip | components/ui/tooltip.tsx | Icon button labels, truncated text |
| Popover | components/ui/popover.tsx | Floating panels anchored to a trigger |
| Dialog | components/ui/dialog.tsx | Modal overlays requiring confirmation |
| Sheet | components/ui/sheet.tsx | Side panel overlays |
| Separator | components/ui/separator.tsx | Visual dividers |
| Tabs | components/ui/tabs.tsx | Tab strips (OutputHistory, Dock) |
| Skeleton | components/ui/skeleton.tsx | Loading states |
| ScrollArea | components/ui/scroll-area.tsx | Custom scrollbar styling |
| Avatar | components/ui/avatar.tsx | User avatar in TopNav |
| DropdownMenu | components/ui/dropdown-menu.tsx | Action menus |
| ContextMenu | components/ui/context-menu.tsx | Right-click menus (vault folder tree) |

---

## Custom components
Hand-written. Modify directly. Each has a clearly defined single purpose.

| Component | File | Purpose | Styling notes | Used in |
|---|---|---|---|---|
| Chip | components/ui/chip.tsx | Dismissible tag/label | `default`: 2px warm charcoal border, linen bg, sm shadow. `muted`: 1px border, transparent bg. | Vault tags, SelectionField, wiki tags, filter indicators |

---

## Primitives
Cross-feature shared building blocks. Built in Phase 2+.
Each primitive has its own directory under `src/primitives/`.
Document here as each is completed.

| Primitive | Directory | Purpose | Playground entry |
|---|---|---|---|
| Field | `primitives/field/` | Dispatches to 9 renderer sub-components based on `fieldType`. Renderers: TextField (TipTap + `FoldableHeading` extension — Obsidian-style heading fold with H1/H2/H3 card borders and a caret-in-margin toggle; fold does not pollute undo history), NumberField, DateField, UrlField, SelectionField, FileField (includes inline `FileViewer` toggle), WebResultField, SearchResultField, CardLinkField. | `dev/entries/field.tsx` |
| CardShell | `primitives/card-shell/` | Universal card wrapper. Width: `--card-width = 360px`. Renders `CardHeader` internally. Props: `cardType` (`content`/`process`/`container`/`transient`), `processSubtype?` (`get`/`split`/`make`/`compare`/`check`/`save` — drives header color for process cards), `typeLabel`, `title`, `onTitleChange`, `front`, `back`, `editFields?`, `onClose?`, `onRun?`, `onSave?`, `onEdit?`. Internal state: `flipMode` (`none`/`back`/`edit`) drives 3D spring flip; `isFolded` collapses body via CSS `grid-template-rows: 0fr/1fr` transition (no per-frame JS — see D003); edit bar (`isEditing`) shows slim `[input][wand][divider][sliders]` strip — sliders flips to configure face. Bottom resize handle on both front and back faces; `manualHeight` state enforces `MIN_HEIGHT = 120px`; resize ceiling computed from DOM (`faceRef.offsetHeight − bodyRef.clientHeight + bodyRef.scrollHeight`) — no approximation (see D005). Transient cards render with a dashed border and no shadow. **Width override pattern:** wrap CardShell in a `<div style={{ '--card-width': 'var(--container-card-width)' } as React.CSSProperties}>` to inject a wider width via CSS variable scoping — used by ContainerCard to apply `--container-card-width: 520px` without modifying the primitive. | `dev/entries/card-shell.tsx` |
| CardHeader | `primitives/card-shell/` | Internal header for CardShell — not instantiated directly by consumers. **Three zones:** left (drag handle + fold caret), center (type badge + editable title), right (flip · edit pencil · run pill / save icon · close X). Header background set via `getCardHeaderBg(cardType, processSubtype)` — one CSS token per card type/process primitive. Dark headers (make/save/compare) invert icon and text colors to warm cream. Run is a labelled pill button (process cards only); Save stays an icon (content cards only). Exports `getCardHeaderBg` and `isCardHeaderDark` helpers for use by CardShell's back-face header. | (part of card-shell entry) |
| MagicWandInput | `primitives/magic-wand/` | Collapsible AI description textarea. Collapsed = wand icon. Expanded = textarea + submit. `onSubmit` is a no-op until Phase 8. **Note:** playground entry removed — MagicWandInput is embedded directly in CardShell's edit bar and has no standalone playground entry. | (none — embedded in card-shell) |
| OverlayPanel | `primitives/overlay/` | Portal-rendered floating panel. Sizes: sm/md/lg/fullscreen. Anchors: center/right. Framer Motion enter/exit. | `dev/entries/overlay-panel.tsx` |
| Breadcrumb | `primitives/overlay/` | Breadcrumb trail used inside OverlayPanel header. | (part of overlay-panel entry) |
| OutputHistoryPanel | `primitives/output-history/` | Back face of ProcessCards. shadcn `Tabs` strip (horizontally scrollable, newest run first) — each tab shows Run N, time, and status badge. Selected run renders result as a typed `<Field>` via `inferResult()`, which auto-detects `File`, `URL`, `Date`, `number`, and `string` (with URL sniffing). Status-specific states: pending (Clock), running (spinning Spinner), error (pre block), success (Field in bordered content card). `onExport` callback on success runs. | `dev/entries/output-history.tsx` |
| CardLinkPicker | `primitives/card-link-picker/` | Fuse.js fuzzy search (threshold 0.3, keys: title+type) to select a card and output condition. Two-step UI: search → condition picker. | `dev/entries/card-link-picker.tsx` |
| CardMentionInput | `primitives/card-mention/` | Chip input for linking board cards via `@` trigger. Props: `value: CardRef[]`, `onChange`, `cards: CardRef[]` (available board cards). Typing `@` opens an inline dropdown with filtered results (title substring match, capped at 8). Arrow keys + Enter/click to select; Backspace removes last chip. Type badge per result uses brand colour for each `cardType`. Excludes already-selected cards from results. | `dev/entries/card-mention.tsx` |
| FileViewer | `primitives/file-viewer/` | Reads a `File` object and renders inline. Dark terminal header: ext badge, filename, size, download button. Renderers by type: `txt`/`log` → `<pre>`; `md`/`mdx` → custom line-by-line markdown parser with scoped `.fv-md` prose CSS (headings, bold/italic/code/links, blockquotes, fenced code blocks, tables); `json` + code files → dark `<pre>`; `csv` → sticky-header table (`.fv-csv-table`); `html` → sandboxed `<iframe>`; `pdf` → `<embed>`; `epub` → download prompt. Blob URLs are cleaned up on unmount. | `dev/entries/file-viewer.tsx` |

---

## Feature components (not shared primitives)
Components that live inside a feature folder and are not available for reuse.
Listed here so future sessions know they exist and don't recreate them.

| Component | Location | Purpose |
|---|---|---|
| StreamCard | `features/stream/components/` | Sortable card wrapper — applies `useSortable`, passes `dragHandleProps` to the card. Wires `onClose={() => removeCard(card.id)}` via `useBoardStore` for all four card types. Only for use inside `Stream`. Do not use `EmbeddedCard` here. |
| AddCardButton | `features/stream/components/` | Hover-reveal `+` affordance between stream cards. Opens `CardTypePicker` in a Popover. |
| CardTypePicker | `features/stream/components/` | Two-step card creation popover: step 1 = card type, step 2 = primitive selection (Process cards only). |
| StreamCardOverlay | `features/stream/components/` | Visual-only drag ghost rendered in dnd-kit `DragOverlay`. Matches card shape with reduced opacity. |
| EmbeddedCard | `features/cards/container/` | Lightweight card renderer inside ContainerCard only. Not for use in Stream. |
