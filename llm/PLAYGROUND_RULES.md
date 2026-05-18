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

   **Exception — store-connected entries (Phase 3+):** Entries that demonstrate
   store-connected feature components (`content-card`, `container-card`,
   `process-card`, `transient-card`, `stream`) are permitted to import from
   `src/features/` and `src/stores/`. These entries seed the board store with
   demo data via a `<Seeder>` component and render the live component from the
   store. They remain playground-only and must not be imported by real app code.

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
2. Add the entry to the `entries` array in `PlaygroundShell.tsx`
3. Add a card to `PlaygroundIndex.tsx` with a one-line description
