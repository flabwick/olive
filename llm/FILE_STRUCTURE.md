# Olive — File Structure Reference

Last updated: Phase 0
Read-only reference. The build order spec that drove this is in `llm/PHASE_0.md`.

---

```
olive/
│
├── llm/                              # Agent-facing docs — not shipped
│   ├── AGENT.md                      # Master operating instructions (read first)
│   ├── PHASE.md                      # Current phase + task checklist
│   ├── SPEC.md                       # Product spec (source: olive9.md)
│   ├── DECISIONS.md                  # Architecture decision log
│   └── contracts/                    # Stable type contracts — code against these
│       ├── README.md                 # "Do not modify as a side effect"
│       ├── card.types.ts             # Card discriminated union + field types
│       ├── store.types.ts            # Zustand store interface shapes
│       ├── db.types.ts               # Supabase-generated DB types [in .llmignore]
│       ├── routes.types.ts           # TanStack Router route params
│       └── ai.types.ts               # Executive AI request/response shapes
│
├── src/
│   ├── main.tsx                      # Entry — imports: tokens.css → tailwind → app
│   │
│   ├── app/                          # Router root only — no business logic
│   │   ├── router.tsx                # createRouter instance
│   │   └── routes/
│   │       ├── __root.tsx            # Root layout (Outlet only until Phase 5)
│   │       ├── index.tsx             # Redirects to /board/demo
│   │       ├── board.$boardId.tsx    # Board route
│   │       └── vault.tsx             # Vault route
│   │
│   ├── features/                     # One directory per product domain
│   │   │                             # Each exposes a public API via index.ts
│   │   │                             # Never import deeper than features/[name]/index.ts
│   │   │
│   │   ├── board/                    # Phase 5 — board chrome, switcher
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── index.ts
│   │   │
│   │   ├── stream/                   # Phase 4 — virtual scroll, stream tabs
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── index.ts
│   │   │
│   │   ├── cards/                    # Phase 3 — all four card types
│   │   │   ├── content/              # ContentCard + 8 field subtypes
│   │   │   │   ├── ContentCard.tsx
│   │   │   │   ├── fields/           # One file per field subtype
│   │   │   │   └── index.ts
│   │   │   ├── container/            # ContainerCard
│   │   │   │   ├── ContainerCard.tsx
│   │   │   │   └── index.ts
│   │   │   ├── process/              # ProcessCard + 6 primitive configs
│   │   │   │   ├── ProcessCard.tsx
│   │   │   │   ├── primitives/       # One file per primitive (get, split, make…)
│   │   │   │   └── index.ts
│   │   │   ├── transient/            # TransientCard + 4 subtypes
│   │   │   │   ├── TransientCard.tsx
│   │   │   │   ├── subtypes/
│   │   │   │   └── index.ts
│   │   │   └── index.ts              # Re-exports all card types
│   │   │
│   │   ├── vault/                    # Phase 7 — inbox, library, wiki
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── index.ts
│   │   │
│   │   └── auth/                     # Phase 9 — sign in/out UI
│   │       ├── components/
│   │       └── index.ts
│   │
│   ├── primitives/                   # Phase 2 — cross-feature shared UI + logic
│   │   │                             # Built once, imported by features via index.ts
│   │   │
│   │   ├── field/                    # FieldComponent — renders/edits any value type
│   │   │   ├── Field.tsx             # Dispatcher — picks renderer by fieldType
│   │   │   ├── renderers/            # One file per value type
│   │   │   └── index.ts
│   │   │
│   │   ├── card-shell/               # CardShell — flip, front/back, header, drag handle
│   │   │   ├── CardShell.tsx
│   │   │   ├── CardHeader.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── overlay/                  # OverlayPanel — floating panel + breadcrumbs
│   │   │   ├── OverlayPanel.tsx
│   │   │   ├── Breadcrumb.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── magic-wand/               # MagicWandInput — AI description input
│   │   │   ├── MagicWandInput.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── output-history/           # OutputHistoryPanel — tabbed run history
│   │   │   ├── OutputHistoryPanel.tsx
│   │   │   ├── OutputTab.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── card-link-picker/         # Fuse.js card reference picker
│   │   │   ├── CardLinkPicker.tsx
│   │   │   └── index.ts
│   │   │
│   │   └── icon/                     # Icon re-export wrapper
│   │       └── index.ts              # Only file that imports @phosphor-icons/react
│   │
│   ├── stores/
│   │   ├── board.store.ts            # BoardStore — boards, streams, active state
│   │   ├── ui.store.ts               # UIStore — overlays, selection, split view
│   │   └── index.ts                  # Re-exports stores + their types
│   │
│   ├── lib/                          # External SDK wrappers + internal utilities
│   │   │                             # Components never import SDKs directly
│   │   │
│   │   ├── supabase/
│   │   │   ├── client.ts             # createClient singleton — typed with Database
│   │   │   ├── auth.ts               # getSession, signIn, signOut wrappers
│   │   │   └── queries/              # Typed query functions — one file per domain
│   │   │       ├── boards.ts
│   │   │       ├── cards.ts
│   │   │       └── vault.ts
│   │   │
│   │   ├── ai/
│   │   │   ├── client.ts             # Vercel AI SDK init + LiteLLM base URL config
│   │   │   └── executive.ts          # configureCard(request) wrapper — Phase 8
│   │   │
│   │   └── search/
│   │       └── fuse.ts               # Fuse.js factory with default configs per entity type
│   │
│   ├── constants/                    # Static data — all in .llmignore
│   │   │                             # Never inline strings/config in components
│   │   │                             # Import by name from the relevant constant
│   │   │
│   │   ├── copy.ts                   # All user-facing UI strings
│   │   ├── errors.ts                 # All user-facing error messages
│   │   ├── config.ts                 # Static app config (not secrets)
│   │   └── card-primitives.ts        # Process card primitive definitions + labels
│   │
│   └── styles/
│       ├── tokens.css                # CSS custom properties — the only place values are set
│       ├── grain.css                 # .grain utility — SVG noise overlay
│       └── patterns.css              # .pattern-* hero background classes
│
├── supabase/
│   ├── config.toml
│   ├── migrations/                   # Human-reviewed only — in .llmignore
│   └── seed.sql                      # In .llmignore
│
├── public/
│   └── favicon.svg
│
├── .llmignore                        # Files the agent must never auto-index
├── .cursorignore                     # Mirror of .llmignore for Cursor
├── .env                              # Secrets — gitignored
├── .env.example                      # Template — committed
├── .gitignore
├── components.json                   # shadcn/ui config
├── package.json
├── pnpm-workspace.yaml
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

---

## Import rules summary

| From | Can import | Cannot import |
|---|---|---|
| `features/[name]/` | `primitives/*/index.ts`, `stores/index.ts`, `lib/*/`, `constants/` | Other features directly |
| `primitives/[name]/` | `stores/index.ts`, `lib/*/`, `constants/` | `features/` |
| `stores/` | `lib/supabase/`, `contracts/` | `features/`, `primitives/` |
| `lib/supabase/queries/` | `lib/supabase/client.ts`, `contracts/db.types.ts` | `stores/`, `features/`, `primitives/` |
| `lib/ai/` | `lib/ai/client.ts`, `contracts/ai.types.ts` | `stores/`, `features/`, `primitives/` |
| Any component | `primitives/icon/index.ts` | `@phosphor-icons/react` directly |

---

## File size guidelines (token budget)

| Directory | Target max lines | Reason |
|---|---|---|
| `primitives/*/index.ts` | 5 lines | Re-exports only |
| `features/*/index.ts` | 15 lines | Re-exports only |
| `stores/*.store.ts` | 80 lines | Shape + actions |
| `lib/supabase/queries/*.ts` | 120 lines | Split by domain if larger |
| `constants/*.ts` | Unlimited | Never loaded by default |
| `llm/contracts/*.ts` | 150 lines max | Split if contract grows larger |

When a file exceeds its target, split it before the next session — bloated files waste context budget on every future load.
