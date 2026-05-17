---
name: plan-feature
description: Orchestrate the planning of a Scholastic feature end-to-end — product spec, UX flow, visual spec, and architecture. Use when starting work on a new feature for any persona. The result is three artifacts ready for engineers to implement.
---

# Plan a Scholastic feature

This skill runs the planning chain: **product-manager → ux-designer → visual-designer → tech-lead**. The result is a complete planning package (spec + design + architecture) that engineers can execute against.

## Inputs the user provides
- A feature name or one-line intent (e.g. "Teacher attendance taker for one class session")
- The target persona(s)
- Any constraints (must be mobile-first, must work offline, etc.)

If any of these are missing, ask once, then proceed with reasonable defaults.

## Steps to execute

### 1. Run product-manager
Spawn the `product-manager` agent. Brief:
- The feature name and one-line intent
- The persona(s)
- The pillar (Attend / Learn / Assess / Communicate / Run)
- Constraints

Expected output: `docs/features/<slug>.md` with problem, user stories, flows, acceptance criteria, out-of-scope, open questions.

### 2. Run ux-designer
After the spec exists, spawn `ux-designer`. Brief:
- Path to the spec file
- Reminder of the persona's working context (Teacher in classroom, Parent on phone in evening, etc.)

Expected output: `docs/design/<slug>.md` with screen inventory, flows, per-screen layout direction, accessibility notes, edge cases.

### 3. Run visual-designer
After UX exists, spawn `visual-designer`. Brief:
- Path to the design doc
- Reminder of the editorial-scholarly aesthetic

Expected output: A `## Visual` section appended to the design doc.

### 4. Run tech-lead
After visual exists, spawn `tech-lead`. Brief:
- Paths to the spec and design doc
- Existing code conventions (`src/components/ui/`, `src/mock/`, `src/features/`)

Expected output: A `## Architecture` section appended to the design doc with routes, types, mock repository functions, and component boundaries.

## Parallelization

If planning multiple features in one pass:
- Run product-manager calls for all features in parallel (one tool call message, multiple Agent invocations).
- Then run ux-designer for all in parallel.
- Then visual-designer for all in parallel.
- Then tech-lead for all in parallel.

This keeps the chain ordered (each depends on the previous output) but parallelizes within each phase.

## Done when
- `docs/features/<slug>.md` exists with complete spec
- `docs/design/<slug>.md` exists with UX + Visual + Architecture sections
- A short summary is reported to the user with paths and the "ready to build" signal

## Next step
Trigger the `build-feature` skill, or invoke the `senior-frontend` / `junior-frontend` agents directly with the design doc.
