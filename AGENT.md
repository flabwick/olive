# Olive — Agent Operating Instructions

> Read this file before touching anything in the repo.
> If a request conflicts with a rule here, surface the conflict. Do not silently proceed.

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

## 5. Coding rules

1. **TypeScript strict mode. No `any`. No `as unknown as X`.** Use the contracts. If a type isn't in the contracts yet, propose a contract update as a separate step.
2. **Zod for all external data.** API responses, Supabase rows, form values, and AI responses are all validated through a Zod schema before use. Schemas live alongside the file that uses them, not in a separate schemas folder.
3. **No raw SDK calls in components or hooks.** All Supabase calls go through `src/lib/supabase/queries/`. All AI calls go through `src/lib/ai/`. Components call library functions, not SDKs.
4. **No prop drilling past 2 levels.** If a value needs to go 3+ levels deep, it belongs in a Zustand store.
5. **CSS custom properties for all design values.** No hardcoded hex, no hardcoded spacing or font sizes in component files. Use tokens from `src/styles/tokens.css`.
6. **Wrap repeated multi-step SDK logic as a named library function.** If the same 3-step Supabase pattern appears twice, it becomes a function in `lib/supabase/queries/`. Same rule for AI call patterns.

---

## 6. Diff format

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

## 7. Scope discipline

**Only touch files required for the current task.** If a task reveals a dependency on a file outside its immediate scope, list that dependency and ask before touching it.

**Before starting any task that touches more than 5 files:** list every file you plan to modify or create, and wait for confirmation.

When you add a string to `constants/copy.ts` or `constants/errors.ts` as a side effect of a feature task, include it in the same response under a clearly labelled section: `## Constants added`.

---

## 8. Dependency rule

**Do not add a new npm package without listing it and getting confirmation first.** When proposing a new dependency, include:
- Package name and version
- What it replaces or why it can't be done with existing packages
- Whether it is a runtime or dev dependency

The approved dependency manifest is in `llm/PHASE_0.md`. Anything not on that list requires explicit approval.

---

## 9. Never do

- Modify any file in `llm/contracts/` as a side effect of feature work
- Inline user-facing strings in components
- Call `supabase.from(...)` directly in a component, hook, or store
- Call the AI API directly from a component
- Hand-write SQL migration files (surface the need, let the human write or approve it)
- Write a migration that creates a table without also enabling RLS and defining at least a basic `auth.uid() = user_id` policy in the same migration file. Every table needs a `user_id uuid references auth.users(id)` column for this policy to work. Once the first migration is written, update `llm/contracts/db.types.ts` to reflect this so all subsequent code codes against it naturally.
- Rename or move a file imported by more than 3 other files without flagging it as a refactor task
- Add a `TODO` comment and leave it — either implement it or open it as a named task in `llm/PHASE.md`

---

## 10. Response format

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
