---
name: review-feature
description: Run a paired QA + accessibility review on an already-built Scholastic feature. Use when bugs are reported, before a release cut, or as a sanity check after multiple iterations.
---

# Review a Scholastic feature

This skill spawns `qa-engineer` and `accessibility-reviewer` in parallel against an existing implementation, then synthesizes the findings.

## Inputs
- Feature slug (must match `docs/design/<slug>.md`)

## Steps
1. Spawn `qa-engineer` and `accessibility-reviewer` in parallel — single tool-call message, two Agent invocations.
2. Wait for both to finish.
3. Synthesize the union of P0/P1 defects from both into one ranked list.
4. Report to the user with the verdict and the next responsible owner (senior-frontend usually).

## Output
Both reviews land in `docs/design/<slug>.md` as `## QA Review` and `## Accessibility Review` sections.
