---
name: design-system
description: Reference for Scholastic's design system — color tokens, typography scale, spacing, primitive components, and aesthetic principles. Any team agent (ux-designer, visual-designer, senior-frontend, junior-frontend) should consult this when in doubt about a styling decision.
---

# Scholastic Design System

## Aesthetic positioning
**Editorial-scholarly modern.** Think: a quietly confident academic publication that happens to be software. Calm, paper-warm, considered. Not playful, not corporate, not glassy.

## Typography

| Role | Font | Use |
|---|---|---|
| Display | **Fraunces** (variable serif, optical sizes) | Page titles, card titles, KPI numerals |
| Body / UI | **Plus Jakarta Sans** | Everything else |
| Mono | JetBrains Mono | Code, kbd shortcuts |

**Type scale (rem / px):**
- `text-xs` 12 — eyebrows, badges
- `text-sm` 14 — body default
- `text-base` 16 — body emphasis
- `text-lg` 18 — small headings
- `text-xl` 20 — card titles
- `text-2xl` 24
- `text-3xl` 30 — page titles
- `text-4xl` 36 — hero titles
- `text-5xl` 48 — landing hero only

**Display headings:** add `font-display tracking-tight`. Use `italic` sparingly for ornamental eyebrows.
**Numerics:** always add `tabular-nums` on any numeric column.

## Color tokens (HSL CSS variables in `globals.css`)

| Token | Light | Use |
|---|---|---|
| `--cream` | warm off-white | page background |
| `--paper` | slightly warmer cream | hero surfaces |
| `--ink` | deep navy-black | primary text |
| `--teal` | hsl(178 60% 30%) | primary accent — CTAs, links |
| `--teal-deep` | hsl(180 70% 18%) | hover, accent text on light |
| `--amber` | hsl(32 84% 46%) | secondary signal — needs attention |
| `--rose` | destructive / late / overdue |
| `--sage` | success / healthy / on track |

**Semantic tokens (use these in components):**
- `bg-background` / `text-foreground` — base
- `bg-card` / `text-card-foreground` — surfaces
- `bg-muted` / `text-muted-foreground` — secondary
- `border-border` / `bg-input` — chrome
- `ring-ring` — focus
- `bg-primary` / `text-primary-foreground` — primary buttons (ink in light, ink in dark)

**Status badges:** use the named brand variants of `<Badge>`:
- `variant="sage"` — healthy / present / paid
- `variant="teal"` — info / active / live now
- `variant="amber"` — needs attention / late / pending
- `variant="rose"` — destructive / absent / overdue
- `variant="muted"` — neutral / excused / draft

## Spacing rhythm
- Container max-width: 1400 (`container 2xl`)
- Page gutter: 24–32 (`px-6 md:px-8`)
- Card padding: 20–24 (`p-5` or `p-6`)
- Section spacing: 32–40 (`space-y-8` or `space-y-10`)
- Grid gap default: 16 (`gap-4`)

## Border radius
`--radius: 0.75rem` (12px). Use `rounded-md` / `rounded-lg` from tokens; avoid raw px.

## Shadows
- `shadow-soft` — input chrome, subtle hover lift
- `shadow-card` — surface elevation (default for cards)
- `shadow-ring` — focus/selection emphasis

## Motion
- Page mount: `animate-fade-in` (350ms)
- Hover lift on cards: `transition-transform hover:-translate-y-px`
- Toasts: built-in
- Respect `prefers-reduced-motion` — no parallax, no autoplay

## Primitives available (`src/components/ui/`)
`Button` · `Card` · `Input` · `Label` · `Badge` · `Avatar` · `Tabs` · `Dialog` · `Sheet` · `DropdownMenu` · `Tooltip` · `Progress` · `Separator` · `ScrollArea` · `Switch` · `Checkbox` · `Popover` · `Select` · `Toaster` · `Table` · `Kbd` · `EmptyState` · `PageHeading` · `SectionHeading`

## Composition rules
- Page = `<PageHeading>` + content blocks in `<Card>` or sectioned with `<SectionHeading>`.
- Numeric tables get `tabular-nums` on number cells.
- Status is `<Badge>` + icon (never color-only).
- Empty states use `<EmptyState>` with icon + title + forward action.
- Decorative serif numerals in `font-display italic text-muted-foreground` for section ornaments.

## Anti-patterns (NEVER produce these)
- Purple-to-pink gradients
- Three accent colors equally weighted
- Inter / Roboto / system-font headings (always Fraunces for headings)
- Glassmorphism / heavy backdrop-blur
- Skeuomorphic illustrations
- Emoji as UI affordance (use lucide-react)
- Raw hex colors in components (use tokens)
- `font-bold` on headings (use Fraunces weight 500–600 instead — the serif carries the weight)
