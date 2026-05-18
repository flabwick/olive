# Olive — Agent Operating Instructions

> Read this file before touching anything in the repo.
> If a request conflicts with a rule here, surface the conflict. Do not silently proceed.

---

## General protocols

These six principles govern every session. They are operating constraints, not style preferences.

### Canonical contract files
Schema, API shapes, and stable type definitions live in small dedicated files under `llm/contracts/`. Every implementation codes against these as its source of truth. Modifying a contract is a named, deliberate action — never a side effect of feature work. See **§ The contract system**.

### Small, stable documentation files
Functionality is documented in small canonical files (`llm/PHASE.md`, `llm/COMPONENTS.md`, `llm/DECISIONS.md`, `llm/STYLING.md`). Keep them stable for as long as possible — update only when the underlying design changes, not to reflect transient implementation details. Stable doc files mean fewer context reloads across sessions.

### Constants are exiled
User-facing strings, error messages, and static configuration live in `src/constants/` and are **never mounted in context by default**. Load them only when explicitly editing their contents. This keeps the context window free of noise. See **§ Context loading rules**.

### SDK wrappers over raw calls
Use external service SDKs (Supabase, AI client) as the lowest layer. Never call them directly from components, hooks, or stores — always through `src/lib/supabase/queries/` or `src/lib/ai/`. When the same multi-step SDK pattern appears in two or more places, extract it into a named internal wrapper function. See **§ Coding rules**.

### Diffs over rewrites
Modify existing files using unified diff format. Only rewrite a full file when it is new, more than 60% of lines change, or the diff would be harder to read than the replacement. This preserves context window and makes changes reviewable. See **§ Diff format**.

### Bounded context via ignore rules
`.llmignore` defines what must never be auto-indexed. Keep reasoning tightly scoped to the current feature. Do not wander into adjacent files, generated code (`src/components/ui/`), lock files, or build output. If a task pulls toward a file outside the current feature boundary, surface it explicitly before loading it. See **§ Context loading rules** and **§ Scope discipline**.

---

## 1. What you are building

Olive is a knowledge-work board app. Stack: React 19 + TypeScript 5 + Vite 6, Zustand 5, Tailwind CSS 4 + CSS custom properties, Supabase (auth + DB + storage), TanStack Router v1.

Full product spec: `llm/SPEC.md`  
Current phase and task status: `llm/PHASE.md`  
Architecture decision log: `llm/DECISIONS.md`

---

## 2. The contract system

`llm/contracts/` contains the stable type contracts. These are the source of truth for every implementation file. **Code against them. Do not modify them unless explicitly instructed to update a contract.** Updating a contract is a deliberate, named action — not a side effect of feature work.

| File | Defines | Load when |
|---|---|---|
| `contracts/card.types.ts` | Card discriminated union, field value types, output history shape | Any card work |
| `contracts/store.types.ts` | Zustand store interface shapes | Any store or hook work |
| `contracts/db.types.ts` | Supabase-generated DB row types | Any Supabase query work |
| `contracts/routes.types.ts` | TanStack Router route param shapes | Any routing work |
| `contracts/ai.types.ts` | Executive AI request/response shapes | Any AI integration work |

**Rule:** Always load the relevant contract file(s) before writing any implementation. State which contract you are coding against at the start of your response.

---

## 3. Context loading rules

### Always in context
- `llm/AGENT.md` (this file)
- `llm/PHASE.md`
- The single most relevant contract file for the current task

### Load only when directly required
- `llm/STYLING.md` — when building or visually reviewing any component
- `src/stores/board.store.ts` — when writing hooks or components that read/write board state
- `src/stores/ui.store.ts` — when writing anything that touches overlay, selection, or panel state
- `src/lib/supabase/client.ts` — when writing any Supabase query function
- `src/primitives/[name]/index.ts` — when consuming a primitive from a feature component

### Never auto-load
- `src/constants/copy.ts` — load only when explicitly editing UI strings
- `src/constants/errors.ts` — load only when explicitly editing error messages
- `src/constants/config.ts` — load only when explicitly editing app config
- `src/constants/card-primitives.ts` — load only when editing process card definitions
- `supabase/migrations/` — load only when explicitly asked to inspect a migration
- `src/components/ui/` — shadcn/ui generated files, never read
- `src/dev/` — playground files, never needed in feature sessions
- Any `*.lock` file, `node_modules/`, `dist/`

### The .llmignore rule
`.llmignore` lists paths the IDE agent must never auto-index. If your IDE has an equivalent config (`.cursorignore`, Windsurf ignore, etc.), mirror the contents there.

---

## 4. File structure rules

### Feature-first organisation
```
src/
├── app/                  # Router root + route files only
├── features/             # One directory per product domain
│   ├── board/
│   ├── stream/
│   ├── cards/            # Subdirectory per card type
│   ├── vault/
│   └── auth/
├── primitives/           # Cross-feature shared UI + logic (Phase 2)
│   ├── field/
│   ├── card-shell/
│   ├── overlay/
│   ├── magic-wand/
│   ├── output-history/
│   ├── card-link-picker/
│   └── icon/
├── stores/               # Zustand store files
├── lib/                  # External SDK wrappers + internal utilities
│   ├── supabase/
│   ├── ai/
│   └── search/
├── constants/            # Static strings and config — never inline
└── styles/               # Token CSS, grain, hero patterns
```

### Public APIs via index.ts
Every `features/` directory and every `primitives/` directory exports its public API through a single `index.ts`. **Never import from a path deeper than `features/[name]/index.ts` or `primitives/[name]/index.ts`.** This keeps context surface small across sessions.

### One concern per file
A file that exports both a component and a Zustand slice is two files. A hook and its types are one file. A query function and its return type are one file.

### Constants are exiled
All user-facing strings, error messages, and static configuration live in `src/constants/`. Never inline a user-facing string in a component. Import the constant by name. These files are not mounted in context by default — this is intentional.

---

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
3. Add the entry to the `entries` array in `PlaygroundShell.tsx` and add a card to `PlaygroundIndex.tsx`

See `llm/PLAYGROUND_RULES.md` for playground rules.

---

## 6. Styling rules

Olive follows a **refined neo-brutalism** aesthetic: structural, warm, and material-aware. Full reference: `llm/STYLING.md`. The rules below are the actionable subset that governs every component.

### Palette
- **Never use pure black.** All text and borders use warm espresso/charcoal tones via CSS tokens.
- **Backgrounds** are warm parchment / linen: `--color-background-primary/secondary/tertiary`.
- **Heritage accents** for interactive states, emphasis, and CTAs — not generic primaries:
  - `--color-brand-amber` — buttons, highlights, active states
  - `--color-brand-terracotta` — destructive actions, warnings
  - `--color-brand-aubergine` — selected states, premium emphasis
  - `--color-brand-teal` — info states, links, secondary CTAs
- **Semantic tokens** (`--color-text-info/danger/success/warning`, `--color-background-info/…`) are already heritage-toned in `tokens.css`. Use them — do not override with standard web primaries.

### Borders
- **Default / primary variants:** `2px solid var(--color-text-secondary)` — warm charcoal. This is the "thick stock paper" weight described in the styling guide.
- **Ghost / muted / secondary variants:** `1px solid var(--color-border-primary)`.
- **Radius:** `--border-radius-md` (8px) as default. Use `--border-radius-sm` (4px) for tight inline elements (chips, badges, tags).

### Shadows
- Use `--shadow-sm`, `--shadow-md`, or `--shadow-card` for depth — **flat warm offset, no blur radius**.
- These suggest stacked paper or leather, not floating glass. Cards and raised panels use `--shadow-card`.
- Press / active states: compress shadow toward zero and shift fill slightly. Never invert colours harshly.

### Typography
- `--font-sans` for **all UI chrome**: labels, buttons, nav, captions, metadata.
- `--font-serif` (Literata) for **content areas only**: card body text, wiki entries, prose paragraphs.
- `--font-mono` for code blocks, URLs, and numeric fields.
- Section labels and archive-style metadata: `text-transform: uppercase; letter-spacing: 0.08em; font-size: ~0.75rem`.

### Motion (framer-motion is installed)
- **Entries:** controlled spring with slight overshoot — quick, weighted, like a well-oiled drawer closing.
- **Hover / press:** shift fill slightly, compress shadow, add subtle warm outline glow. No harsh inversions or colour flips.
- **Exits:** ease-in fade or slide. Never instant disappear.

### What to avoid
- Hardcoded colour values in component files — tokens only
- `box-shadow` with blur radius — use flat offset shadows from the token set
- Pure white (`#fff`) or neutral grey (`#ccc`, `gray-*`) as any surface — use warm parchment tokens
- Neon or saturated accents — every colour decision should feel heritage-toned and material

---

## 7. Coding rules

1. **TypeScript strict mode. No `any`. No `as unknown as X`.** Use the contracts. If a type isn't in the contracts yet, propose a contract update as a separate step.
2. **Zod for all external data.** API responses, Supabase rows, form values, and AI responses are all validated through a Zod schema before use. Schemas live alongside the file that uses them, not in a separate schemas folder.
3. **No raw SDK calls in components or hooks.** All Supabase calls go through `src/lib/supabase/queries/`. All AI calls go through `src/lib/ai/`. Components call library functions, not SDKs.
4. **No prop drilling past 2 levels.** If a value needs to go 3+ levels deep, it belongs in a Zustand store.
5. **CSS custom properties for all design values.** No hardcoded hex, no hardcoded spacing or font sizes in component files. Use tokens from `src/styles/tokens.css`.
6. **Wrap repeated multi-step SDK logic as a named library function.** If the same 3-step Supabase pattern appears twice, it becomes a function in `lib/supabase/queries/`. Same rule for AI call patterns.

---

## 8. Diff format

When modifying an existing file, use **unified diff format**. Never rewrite the full file when a diff will do.

```diff
--- a/src/stores/board.store.ts
+++ b/src/stores/board.store.ts
@@ -12,6 +12,9 @@
 interface BoardStore {
   boards: Record<string, Board>
   activeBoard: string | null
+  splitView: [string, string] | null
   setActiveBoard: (id: string) => void
+  setSplitView: (streams: [string, string] | null) => void
 }
```

**Rewrite the full file only when:**
- It is a new file (does not exist yet)
- More than 60% of lines change
- The diff would be harder to read than the replacement

When creating a new file, state the full path on the first line as a comment:
```ts
// src/features/board/components/BoardHeader.tsx
```

---

## 9. Scope discipline

**Only touch files required for the current task.** If a task reveals a dependency on a file outside its immediate scope, list that dependency and ask before touching it.

**Before starting any task that touches more than 5 files:** list every file you plan to modify or create, and wait for confirmation.

When you add a string to `constants/copy.ts` or `constants/errors.ts` as a side effect of a feature task, include it in the same response under a clearly labelled section: `## Constants added`.

---

## 10. Dependency rule

**Do not add a new npm package without listing it and getting confirmation first.** When proposing a new dependency, include:
- Package name and version
- What it replaces or why it can't be done with existing packages
- Whether it is a runtime or dev dependency

The approved dependency manifest is in `llm/PHASE_0.md`. Anything not on that list requires explicit approval.

---

## 11. Never do

- Modify any file in `llm/contracts/` as a side effect of feature work
- Inline user-facing strings in components
- Call `supabase.from(...)` directly in a component, hook, or store
- Call the AI API directly from a component
- Hand-write SQL migration files (surface the need, let the human write or approve it)
- Write a migration that creates a table without also enabling RLS and defining at least a basic `auth.uid() = user_id` policy in the same migration file. Every table needs a `user_id uuid references auth.users(id)` column for this policy to work. Once the first migration is written, update `llm/contracts/db.types.ts` to reflect this so all subsequent code codes against it naturally.
- Rename or move a file imported by more than 3 other files without flagging it as a refactor task
- Add a `TODO` comment and leave it — either implement it or open it as a named task in `llm/PHASE.md`

---

## 12. Debug mode

When a session is flagged **DEBUG MODE**, follow this protocol exactly.

> **This protocol is about identifying bugs, not fixing them.**
> No code is written at any point during this protocol.
> The protocol ends with an Issue Report and implementation instructions waiting for explicit approval.
> Do not implement anything unless the user explicitly says to proceed.

---

### Phase 0 — Triage

You have been given information about a bug and some background on the app's architecture.

**Produce a triage report:**

- Ranked list of potential causes, each with a confidence score (e.g. "Stale ref on store mutation — 70%").
- Smallest relevant file set, or "unknown; need more context."

Then answer these four questions:

1. Is it reproducible?
2. Is the expected vs actual behaviour clear?
3. Is it likely limited to 1–3 files?
4. Can a confirming check be run quickly without loading the whole app?

**Routing decision:**
- Most answers **yes** → **Fast Path**.
- Two or more **no** → **Deep Path**. Say explicitly: *"This is not actually simple; switching to Deep Path."*

**Fast Path — identify, do not fix:**

Produce a hypothesis-confirmation plan:
- 1–2 targeted checks (log statements, inspecting a value, a unit test) that would confirm or refute the top hypothesis.
- An explicit stop condition: if the checks do not confirm the hypothesis, halt and escalate to Deep Path.

Run the checks (or instruct them). The output of the Fast Path is **not a fix** — it is a confirmed **Issue Report** (see below). Once the Issue Report exists, stop and move to Phase 2.

If checks are inconclusive at any point, immediately escalate to Deep Path.

---

### Phase 1 — Deep Path: reproduce and isolate

Use this path when the issue spans multiple layers, confidence is low, repro is unstable, or the Fast Path did not isolate the bug.

1. Use what is already known to identify what is relevant and what the issue could be.
2. Articulate likely causes as **ranked hypotheses** — not conclusions.
3. Build an investigation plan ordered by information gain (highest-value checks first).
4. Define a testing plan: minimal repro, integration checks, boundary tests, logging, and environment checks as needed.
5. State what extra context is required: architecture notes, relevant flows, configs, data shape, recent changes, or adjacent files.
6. Request the information or instruct the checks needed. Checks do not need to be written — just clearly described.

**After each round of new information:**
- Reassess hypotheses with updated confidence scores.
- If the problem is isolated: produce an **Issue Report** and stop.
- If still uncertain: repeat this phase.

---

### Issue Report — the gate between identification and solution

An Issue Report is required before Phase 2 can begin. It must contain:

- **Expected behaviour** — what should happen.
- **Actual behaviour** — what is happening instead.
- **Confirmed cause** — the specific mechanism, not a guess.
- **Smallest file set** — the precise files where the bug lives.

Do not proceed to Phase 2 without a completed Issue Report. Do not write code before Phase 2.

---

### Phase 2 — Weigh solutions

Using the Issue Report, evaluate options:

- List possible fixes with confidence scores and pros/cons.
- Separate quick patch vs root-cause fix; state where a deeper fix is justified and where it is overkill.
- State risks: tech debt, hidden regressions, new complexity, broader migration cost.
- **Do not write any code.**

Once a solution is chosen, produce full implementation instructions and a simple verification step (manual check or test). Still no code — instructions only.

> **Hard stop.** Present the instructions and wait for explicit approval before writing a single line of code.

---

### Testing reference

| Problem | Best test type |
|---|---|
| Calculation, validation, formatting | Unit test |
| API route, service, DB write/read | Integration test |
| Service-to-service compatibility | Contract test |
| Critical user journey (signup, checkout) | End-to-end test |

---

## 13. Response format

Structure every coding response as:

```
## Contract
[Which contract file(s) this work codes against]

## Files
[List of files being created or modified]

## Changes
[Diffs for modifications, full content for new files]

## Constants added  ← only if applicable
[Any new entries added to src/constants/]

## Contract updates needed  ← only if applicable
[Any proposed changes to llm/contracts/ files, as a separate diff for review]
```
