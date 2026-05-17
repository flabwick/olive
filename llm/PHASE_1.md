# Phase 1 — Design System

**Status:** Not started  
**Depends on:** Phase 0 complete  
**Unlocks:** Phase 2 (primitives build on top of these atoms)

Phase 1 delivers three things: a complete, Olive-themed component library; a persistent playground for designing and iterating on components before they touch real app code; and the documentation system that prevents component sprawl for the rest of the project.

No feature code. No business logic. No Supabase. Atoms only.

---

## New dependencies

```
framer-motion@^11.0.0
```

Install now even though it's first used in Phase 2. Resolving version conflicts here is better than mid-primitive.

---

## Task list

---

### T1.1 — Finalise token values

`src/styles/tokens.css` was created in Phase 0 with variable names but placeholder values. This is the first task because every component decision in this phase flows from these values.

Fill in the actual Olive design values. The variable names are already the contract — do not rename them, only set their values.

**Font stack:**

Olive uses Literata as its editorial serif — for content-heavy areas, wiki entries, and card text. Add to `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..900;1,7..72,300..900&display=swap" rel="stylesheet">
```

Then in `tokens.css`:
```css
--font-sans:  'Inter', system-ui, sans-serif;   /* UI chrome, labels, buttons */
--font-serif: 'Literata', Georgia, serif;        /* Card text content, wiki entries */
--font-mono:  'JetBrains Mono', monospace;       /* Code, URLs, numeric fields */
```

Literata is for content areas, not UI chrome. Buttons, tabs, labels, and nav all use `--font-sans`. Establish this distinction in tokens so individual components never have to make this decision themselves.

**No dark mode.** Do not add a dark mode block. Leave this comment at the bottom of `tokens.css` as a placeholder:

```css
/* Dark mode: deferred to Phase 10.
   Add @media (prefers-color-scheme: dark) { } block here.
   All values reference CSS custom properties so retrofitting this is additive. */
```

---

### T1.2 — Complete shadcn/ui component set

Phase 0 installed: button, badge, input, select, textarea, tooltip, popover.

Add the remaining components needed across the full app:

```
npx shadcn@latest add dialog sheet separator tabs skeleton scroll-area avatar dropdown-menu context-menu
```

Do not add anything beyond this list speculatively. New shadcn components are added at the phase that first needs them — not before.

After installing, verify each component renders without console errors before moving on.

---

### T1.3 — Custom Chip component

shadcn/ui has no Chip component. Chip is used in: vault item tags, wiki entry tags, SelectionField active options, active filter indicators. It needs to exist once — not reimplemented per feature.

File: `src/components/ui/chip.tsx`

Requirements:
- Props: `label: string`, `onRemove?: () => void`, `variant?: 'default' | 'muted'`
- Remove button only renders when `onRemove` is provided
- Uses `--color-text-secondary` and `--color-border-secondary` tokens — no hardcoded colours
- Follows the CVA pattern consistent with other shadcn components in `src/components/ui/`

Add to COMPONENTS.md immediately after creating (see T1.5).

---

### T1.4 — Verify grain and patterns

`src/styles/grain.css` and `src/styles/patterns.css` were created in Phase 0. Verify them in the playground (T1.6) — not a temp route.

Confirm all 6 pattern classes render visibly: `pattern-bamboo`, `pattern-plus`, `pattern-diagonal-lines`, `pattern-diagonal-stripes`, `pattern-rain`, `pattern-texture`. Confirm `.grain` overlays correctly on top of a flat colour. Fix any issues in the source CSS files.

---

### T1.5 — Create COMPONENTS.md

File: `llm/COMPONENTS.md`

This is the registry of every UI component in the project. The agent checks it before creating any new component. If something close to what is needed already exists, it extends or composes that — it does not create a parallel implementation.

```markdown
# Component registry

The agent checks this file before creating any new component.
If a component close to what you need already exists, extend or compose it.
Do not create a new component that duplicates the purpose of an existing one.

**Rule:** A component belongs in `src/components/ui/` or `src/primitives/` only if it
is used in two or more distinct places. Single-use components live inside their
feature folder and are not listed here.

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

| Component | File | Purpose | Used in |
|---|---|---|---|
| Chip | components/ui/chip.tsx | Dismissible tag/label | Vault tags, SelectionField, wiki tags, filter indicators |

---

## Primitives
Cross-feature shared building blocks. Built in Phase 2+.
Each primitive has its own directory under `src/primitives/`.
Document here as each is completed.

| Primitive | Directory | Purpose |
|---|---|---|
| (none yet — populated in Phase 2) | | |
```

---

### T1.6 — Playground route system

The playground is a permanent development route at `/dev/playground`. It is not a temporary file — it lives in the repo indefinitely but is blocked from production. Every component gets a playground entry before it is used in real app code. This is where iteration happens.

**Files to create:**

```
src/app/routes/
├── dev.tsx                        # /dev — redirects to /dev/playground, blocked in prod
└── dev.playground.tsx             # /dev/playground — playground shell

src/dev/
├── PlaygroundShell.tsx            # Two-column layout: sidebar nav + render area
├── PlaygroundIndex.tsx            # Landing page listing all entries
└── entries/
    ├── tokens.tsx                 # Colour swatches, type scale, spacing, radius
    ├── grain-patterns.tsx         # Grain overlay + all 6 hero patterns
    ├── shadcn-atoms.tsx           # All shadcn components in all variants
    └── chip.tsx                   # Chip variants
```

**`dev.tsx`:**
```tsx
import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/dev')({
  beforeLoad: () => {
    if (import.meta.env.PROD) throw redirect({ to: '/' })
    throw redirect({ to: '/dev/playground' })
  },
})
```

**`dev.playground.tsx`:**
```tsx
import { createFileRoute, redirect } from '@tanstack/react-router'
import { PlaygroundShell } from '@/dev/PlaygroundShell'

export const Route = createFileRoute('/dev/playground')({
  beforeLoad: () => {
    if (import.meta.env.PROD) throw redirect({ to: '/' })
  },
  component: PlaygroundShell,
})
```

**`PlaygroundShell.tsx`:** Two-column layout. Left sidebar: unstyled list of entry names as `<Link>` components. Right: the selected entry renders in the main area with generous padding and a neutral surface background so components are clearly visible. No app chrome — no TopNav, no StreamTabs. Blank canvas only.

**`PlaygroundIndex.tsx`:** The default right-panel content when no entry is selected. Lists all available entries as clickable cards with a one-line description of what each entry shows.

**Playground entry rules** (enforced by PLAYGROUND_RULES.md in T1.7):
- Import only from `src/components/ui/`, `src/primitives/`, and `src/styles/`
- No imports from `src/features/` or `src/stores/`
- No Supabase calls
- All props are hardcoded — use realistic-looking fake data inline
- Callbacks are `console.log` or no-ops
- Never imported by real app code

---

### T1.7 — Create PLAYGROUND_RULES.md

File: `llm/PLAYGROUND_RULES.md`

```markdown
# Playground rules

The playground lives at `/dev/playground`.
It is blocked from production via `import.meta.env.PROD` checks in the route files.

## Purpose
The playground is where components are designed and iterated before being used
in real app code. A component should look and behave correctly in the playground
before being integrated into any feature.

## Rules for the agent

1. Every new component added to `src/components/ui/` or `src/primitives/` gets
   a playground entry in the same session it is created — not later.

2. Playground entry files live in `src/dev/entries/`.
   Name the file after the component: `card-shell.tsx`, `field-text.tsx`, etc.

3. Entries import only from:
   - `src/components/ui/`
   - `src/primitives/`
   - `src/styles/`
   They never import from `src/features/`, `src/stores/`, or `src/lib/`.

4. All props in entries are hardcoded.
   Use realistic-looking fake data written inline — no generated data, no store reads.
   Callbacks use `console.log` or are no-ops.

5. Playground entry files are never imported by real app code.
   They exist solely for visual development and design verification.

6. When iterating on a component's design or behaviour:
   - Make changes to the component source file
   - Verify in the playground
   - Only integrate into features when the playground entry looks correct

7. After adding a new entry, add a link to `PlaygroundIndex.tsx`.
   The index is the human's reference for what has been built and verified.

## Adding a new entry

1. Create `src/dev/entries/[component-name].tsx`
2. Add a `<Link>` to the sidebar list in `PlaygroundShell.tsx`
3. Add a card to `PlaygroundIndex.tsx` with a one-line description
```

---

### T1.8 — Populate initial playground entries

With the system in place, add entries for everything in Phase 1:

**`entries/tokens.tsx`:** Full colour token set as labelled swatches — backgrounds, text colours, border colours, semantic colours. The three font families at 300/400/500/700 weights. The four border radius values as rounded squares. This entry doubles as the living style guide.

**`entries/grain-patterns.tsx`:** Six divs side by side, 200×120px each, one per pattern class with its CSS class name as a label. One additional div showing `.grain` over a flat background colour.

**`entries/shadcn-atoms.tsx`:** Every installed shadcn component in all its variants. Group by component type with a heading per group. Goal: one page that lets you visually verify the entire atom layer at a glance.

**`entries/chip.tsx`:** Chip in `default` and `muted` variants. With and without `onRemove`. A horizontal row of multiple chips. A chip inside a flex container alongside other elements to verify inline behaviour.

---

### T1.9 — Update AGENT.md

Add a new section 5 to `llm/AGENT.md` (shift existing sections 5–10 up by one). Insert after the current section 4 (File structure rules):

```markdown
## 5. Component discipline

Before creating any new UI component, check `llm/COMPONENTS.md`.

If a component that serves the same purpose already exists: use it, extend it,
or compose it. Do not create a parallel implementation.

**Shared component rule:** A component belongs in `src/components/ui/` or
`src/primitives/` only if it is used in two or more distinct places.
Single-use components live inside their feature folder and are not listed in COMPONENTS.md.

After creating any shared component, in the same response:
1. Add it to `llm/COMPONENTS.md`
2. Create a playground entry in `src/dev/entries/`
3. Add a link to `PlaygroundIndex.tsx`

See `llm/PLAYGROUND_RULES.md` for playground rules.
```

Also add to section 3 (Context loading rules) under "Never auto-load":
```
src/dev/        — playground files, never needed in feature sessions
```

---

### T1.10 — Update PHASE.md

Mark Phase 0 as complete. Set Phase 1 as current. List the new files this phase introduces so future sessions know they exist:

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

## Done condition

```
pnpm tsc --noEmit     → zero errors
pnpm dev              → /dev/playground loads without errors
                      → sidebar shows all four initial entries
                      → tokens entry renders colour swatches and type scale
                      → grain-patterns entry shows all 6 patterns visibly
                      → shadcn-atoms entry shows all installed components
                      → chip entry shows all Chip variants
                      → /dev or /dev/playground in prod build redirects to /
```

All of the following exist and are populated:
- `llm/COMPONENTS.md` — lists all shadcn components and Chip
- `llm/PLAYGROUND_RULES.md`
- `llm/AGENT.md` — updated with component discipline section and dev/ in ignore list

`framer-motion` is installed.  
`tokens.css` has real values, Literata is loading (verify in Network tab).  
No hardcoded colours in any component file.  
No dark mode block in `tokens.css`.