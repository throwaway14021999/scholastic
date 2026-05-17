---
name: build-feature
description: Orchestrate the implementation of a Scholastic feature once it has been planned. Spawns backend, frontend, and QA agents in the right order against an existing planning package.
---

# Build a Scholastic feature

This skill runs the implementation chain: **junior-backend → (senior-frontend OR junior-frontend) → qa-engineer → accessibility-reviewer**.

## Inputs the user provides
- A feature slug (matches `docs/features/<slug>.md` and `docs/design/<slug>.md`)
- The complexity tier:
  - **hero** — senior-frontend (dashboards, attendance taker, live lectures, gradebook, quizzes)
  - **standard** — junior-frontend (lists, detail views, forms, settings)

If the design doc is missing or incomplete, abort and route back to `plan-feature`.

## Steps to execute

### 1. Mock backend (junior-backend)
Spawn `junior-backend`. Brief:
- Path to design doc
- Read the `## Architecture` section to find data shapes + repository functions
- Add to `src/mock/types.ts`, `src/mock/seed.ts`, and `src/mock/<domain>.ts`

Expected output: New typed entities, seed data, and async repository functions.

### 2. Frontend implementation (senior- or junior-frontend)
After backend is ready, spawn the chosen frontend agent. Brief:
- Path to design doc
- Confirmation that mock repository functions exist
- Existing primitive set in `src/components/ui/`
- The routes to register in `src/router.tsx`

Expected output: Screens implemented under `src/features/<persona>/<feature>/`, routes wired up, lint clean.

### 3. QA review (qa-engineer)
After implementation, spawn `qa-engineer`. Brief:
- All three doc paths (spec, design, architecture is inside design)
- Files that were implemented

Expected output: A `## QA Review` section appended to the design doc with verdict (ship/hold/reject) and defect list.

### 4. Address P0 / P1 defects
If verdict is `hold` or `reject`, route back to the frontend agent with the defect list. Loop until QA verdict is `ship`.

### 5. Accessibility deep dive (accessibility-reviewer)
For complex interactions (data grids, modals, live regions, video), spawn `accessibility-reviewer`. Brief same as QA.

Expected output: A `## Accessibility Review` section appended to design doc.

## Parallelization rules
- Backend and frontend are sequential (frontend needs the types/functions).
- QA and accessibility-reviewer can run in parallel after frontend is done.

## Done when
- Implementation is in main branch (or working tree clean)
- QA verdict is `ship`
- Accessibility review passes (or only `minor issues` remain, scheduled)
- A one-paragraph summary is reported to the user with the routes the user can navigate to in the dev server.
