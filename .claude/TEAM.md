# The Scholastic Team

This is the cast of agents that build and maintain Scholastic. Each one has a single, clear job. Together they form a software-team-shaped workflow.

## Org chart

```
                  ┌──────────────────┐
                  │ product-explorer │  research, discovery
                  └────────┬─────────┘
                           ▼
                  ┌──────────────────┐
                  │  product-manager │  specs, user stories
                  └────────┬─────────┘
              ┌────────────┼────────────┐
              ▼            ▼            ▼
       ┌──────────┐  ┌───────────┐ ┌──────────┐
       │ux-design │  │visual-des │ │tech-lead │  (run in chain)
       └────┬─────┘  └─────┬─────┘ └────┬─────┘
            └───────┬──────┴────────────┘
                    ▼
         ┌─────────────────────────┐
         │ junior-backend          │  mock repo + seed
         └────────────┬────────────┘
                     ▼
   ┌──────────────────┴──────────────────┐
   │                                     │
   ▼                                     ▼
┌─────────────────┐                ┌────────────────┐
│ senior-frontend │  hero screens  │ junior-frontend│  CRUD screens
└────────┬────────┘                └────────┬───────┘
         └──────────────┬──────────────────┘
                        ▼
              ┌──────────────────┐  ┌─────────────────────────┐
              │   qa-engineer    │  │ accessibility-reviewer  │  (parallel)
              └─────────┬────────┘  └────────────┬────────────┘
                        └────────────┬───────────┘
                                     ▼
                              ship or loop back
```

## Who to invoke when

| Situation | Agent / Skill |
|---|---|
| Don't know what features a persona needs | `explore-persona` skill → `product-explorer` |
| Need to define a feature crisply | `product-manager` |
| Need a flow / screen inventory | `ux-designer` |
| Need a visual treatment for an already-flowed feature | `visual-designer` |
| Need to choose data shape, routes, state | `tech-lead` |
| Building a hero/complex screen | `senior-frontend` |
| Building a CRUD/list/form screen | `junior-frontend` |
| Adding mock entities + repository | `junior-backend` |
| Reviewing a built feature for bugs/UX | `qa-engineer` |
| Deep accessibility audit | `accessibility-reviewer` |

## Skills (workflows that chain agents)

| Skill | What it runs |
|---|---|
| `explore-persona` | `product-explorer` → fan out `product-manager` for top-5 |
| `plan-feature` | `product-manager` → `ux-designer` → `visual-designer` → `tech-lead` |
| `build-feature` | `junior-backend` → frontend → `qa-engineer` + `accessibility-reviewer` |
| `review-feature` | `qa-engineer` + `accessibility-reviewer` in parallel |
| `design-system` | reference doc, not a workflow |

## Artifacts produced

- `docs/personas/<persona>.md` — discovery from product-explorer
- `docs/features/<slug>.md` — product spec
- `docs/design/<slug>.md` — UX + visual + architecture + QA + a11y review (grows over time)
- `src/mock/<domain>.ts` — mock repository
- `src/features/<persona>/...` — implementation

## Working rules
- No agent leapfrogs the chain. UX before visual. Visual before code. Code before review.
- Agents end their turn with a `Next: <who>` handoff. The orchestrator (you, the main session) routes accordingly.
- If a downstream agent finds the input incomplete, they kick back to the upstream agent rather than guessing.
