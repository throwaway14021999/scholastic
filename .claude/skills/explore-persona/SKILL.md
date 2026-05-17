---
name: explore-persona
description: Deeply explore the product space for a Scholastic persona before specifying features. Use when starting a new persona, or when you feel the existing feature set for a persona is shallow or generic. Produces a discovery doc that feeds the product-manager.
---

# Explore a Scholastic persona

Spawns the `product-explorer` agent for a single persona, then routes the top-5 feature list to the `product-manager` for conversion into specs.

## Inputs
- One persona name: admin | teacher | student | parent | staff

## Steps
1. Spawn `product-explorer` for the persona. Brief: persona name, the editorial-scholarly product positioning, the existing pillars (Attend / Learn / Assess / Communicate / Run).
2. Wait for `docs/personas/<persona>.md` to be written.
3. Read the "Top 5 features for v1" list out of the discovery doc.
4. For each top-5 feature, spawn `product-manager` in parallel to write `docs/features/<slug>.md`.

## Output
- `docs/personas/<persona>.md` with the full discovery
- `docs/features/<slug>.md` × 5 with build-ready specs
