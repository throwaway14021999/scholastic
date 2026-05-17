# Foundation review

**Reviewer:** accessibility-reviewer + qa-engineer
**Date:** 2026-05-17
**Scope:** `src/styles/globals.css`, `tailwind.config.js`, `src/components/ui/*`, `src/providers.tsx`
**WCAG target:** 2.2 AA

## Verdict
**Hold.** The foundation is well-structured (Radix throughout, clean token system, forwardRef + displayName discipline, no `any`, no hex-in-components) but ships with several token/contrast issues that will propagate to every feature built on top:

1. The four brand status badge variants (`amber`, `rose`, `sage`, plus the `teal` button variant) **fail WCAG 1.4.3** for small body text — they sit between 3.0:1 and 4.0:1 on light. Fixing them at the token level once is far cheaper than auditing every screen later.
2. A **global `:focus-visible { outline: none }`** in `globals.css` removes the browser's default ring everywhere, and several primitives don't re-add one (dropdown items, select items rely on a near-invisible `focus:bg-muted` tint instead of a ring).
3. **`prefers-reduced-motion`** is not honored anywhere — design-system SKILL claims it is.
4. The custom **`Toaster`** is missing accessible names on close + likely won't announce to AT because it bypasses Radix's `useToast` pattern.

Fix the P0s, then ship.

---

## P0 — must fix before building features

### Contrast / color
- **[SC 1.4.3]** `src/components/ui/badge.tsx:16` — `variant="amber"` uses `bg-amber/10 text-amber` → text-amber (hsl 32 84% 46%, ≈ `#D88314`) on `#FBEFE0` measures **~3.05:1**, fails 4.5:1 for the 12 px text used in badges. Fix: switch text color to a darker token (introduce `--amber-deep` ≈ `hsl(32 90% 28%)` mirroring the teal-deep pattern) and use it for foreground; keep the `/10` wash.
- **[SC 1.4.3]** `src/components/ui/badge.tsx:17` — `variant="rose"` text-on-wash measures **~4.0:1**. Same fix: add `--rose-deep` ≈ `hsl(350 75% 35%)` for foreground.
- **[SC 1.4.3]** `src/components/ui/badge.tsx:18` — `variant="sage"` is the worst at **~3.0:1**. Add `--sage-deep` ≈ `hsl(145 30% 28%)` for foreground.
- **[SC 1.4.3]** `src/components/ui/button.tsx:14` — `variant="teal"`: `bg-teal text-white` measures **~4.0:1**. Either bump teal darker for the button background (use `bg-teal-deep`), or change foreground to a slightly off-white that still passes — but raising the bg is cleaner. Fix: `bg-teal-deep text-white hover:bg-teal-deep/90`. (Same review applies for dark mode where teal is lightened — verify 4.5:1 with the chosen `text` color.)

### Focus visibility
- **[SC 2.4.7]** `src/styles/globals.css:118-120` — `:focus-visible { @apply outline-none }` strips the native ring globally. Combined with primitives that don't re-add one, this is a blanket regression. Fix: remove the global rule; let each interactive primitive declare its own `focus-visible:ring-*` and only suppress on the elements that need it.
- **[SC 2.4.7]** `src/components/ui/dropdown-menu.tsx:20,72,88,111` — `DropdownMenuItem`/`SubTrigger`/`CheckboxItem`/`RadioItem` indicate focus only via `focus:bg-muted`. `bg-muted` (`38 18% 92%`) on `bg-popover` (`#fff`) is **~1.04:1** — visually undetectable. Fix: add `focus:ring-2 focus:ring-ring focus:ring-inset` or swap to `focus:bg-accent focus:text-accent-foreground` so the wash is teal-tinted, not white-on-white.
- **[SC 2.4.7]** `src/components/ui/select.tsx:109` — `SelectItem` has the same `focus:bg-muted` problem. Apply the same fix.
- **[SC 2.4.7]** `src/components/ui/badge.tsx:6` — uses `focus:` rather than `focus-visible:`, so a mouse click triggers a ring. If badges are not interactive, drop the ring entirely; if they can be (e.g. filter chips), switch to `focus-visible:`.

### ARIA / screen reader
- **[SC 4.1.2]** `src/components/ui/toaster.tsx:69-80` — `ToastClose` renders only an `<X />` icon with no accessible name (compare to `dialog.tsx:43` and `sheet.tsx:62` which both include `<span className="sr-only">Close</span>`). Add `<span className="sr-only">Dismiss notification</span>` inside the button and/or `aria-label="Dismiss notification"` on the `Close` element.
- **[SC 4.1.3]** `src/components/ui/toaster.tsx:126-138, 157-174` — the imperative `toast()` function pushes into a module-scoped array and renders `<Toast>` children inside `<ToastProvider>`. Radix's `ToastProvider` only wires `aria-live` on toasts mounted via its lifecycle; this hand-rolled bridge can cause toasts to skip announcement on some screen readers, especially when the same `key` is reused. Fix: either (a) wrap the visible region of `Toaster` in an explicit `<div role="region" aria-label="Notifications" aria-live="polite">` around `<ToastViewport>` (or set `label` prop on the viewport), and add `aria-live="polite"`/`aria-live="assertive"` per-toast based on `variant`; or (b) refactor to use Radix's recommended hook pattern. At minimum, set `label="Notifications ({hotkey})"` on `<ToastViewport>`.

### Motion
- **[SC 2.3.3 / 2.2.2]** `src/styles/globals.css` (entire file) and `tailwind.config.js:77-105` — the design system explicitly states "respect `prefers-reduced-motion`," but no `@media (prefers-reduced-motion: reduce)` rule exists. The `animate-fade-in`, `animate-fade-in-slow`, `accordion-*`, and `shimmer` keyframes will run regardless. Add to `globals.css`:

  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
  ```

  Also kill the `shimmer` infinite loop specifically (`animation: none`) since infinite animation is the worst offender.

---

## P1 — fix this milestone

### Contrast / UI-component contrast
- **[SC 1.4.11]** `src/components/ui/switch.tsx:11` — unchecked track `bg-muted-foreground/30` against `bg-background` (cream) is **~1.6:1**. The track is a UI control boundary and must reach 3:1 vs adjacent color. Fix: use a solid `bg-muted-foreground/60` or introduce a dedicated `--switch-track` token.
- **[SC 1.4.11]** `src/components/ui/switch.tsx:19` — Thumb `bg-background` (cream) on the unchecked `muted-foreground/30` track also fails 3:1 boundary. Either darken the track or add an explicit thumb border.
- **[SC 1.4.11]** `src/components/ui/checkbox.tsx:13` — Unchecked checkbox uses `border-input` (`36 18% 86%`, ≈ `#DDD7CB`) on `bg-background` (cream). That's **~1.4:1** — the box outline is essentially invisible against the page background. Fix: use `border-ink/30` or darken `--input` for the border to hit 3:1.

### Focus ring consistency
- **[SC 2.4.7]** `src/components/ui/input.tsx:12` uses `focus-visible:ring-offset-1`, while `src/components/ui/button.tsx:7` uses `focus-visible:ring-offset-2`. Pick one offset and use it everywhere. Same drift in `src/components/ui/select.tsx:17` (`focus:ring-offset-1` plus `focus:` not `focus-visible:`).
- **[SC 2.4.7]** `src/components/ui/select.tsx:17` — uses `focus:` rather than `focus-visible:`; mouse click leaves a ring. Switch to `focus-visible:`.
- **[SC 2.4.7]** `src/components/ui/dialog.tsx:41` and `src/components/ui/sheet.tsx:60` — close buttons use `focus:ring-*` not `focus-visible:`. Align.
- **[SC 2.4.7]** `src/components/ui/toaster.tsx:57,72` — ToastAction uses `focus:`, ToastClose has no focus styling at all. Add `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2` to ToastClose.

### Token discipline (hardcoded sizes bypassing the scale)
- `src/components/ui/button.tsx:29` — `text-[15px]` in `size: "lg"`. Either add a `text-[15px]` to the scale officially or use `text-sm`.
- `src/components/ui/section-heading.tsx:32` — `md:text-[15px]` on PageHeading description. Same issue.
- `src/components/ui/table.tsx:64` — `text-[11px]` on `TableHead`. The scale floor is 12 px (`text-xs`). Either raise to `text-xs` or document an explicit `text-[11px]` exception in the SKILL.
- `src/components/ui/kbd.tsx:9` — `text-[10px]`. Same. Kbd is small by convention; if kept, document it.

### Code quality
- `src/components/ui/toaster.tsx:117-138` — module-level mutable state (`let counter`, `let toastState`, `Set` of listeners) is brittle under React strict-mode double mounts and Vite HMR. Refactor into a `useSyncExternalStore`-based store or use Radix's documented `useToast` pattern.
- `src/providers.tsx:32` — `setPersona` is reassigned each render and included in the memo'd value; the `useMemo` already takes care of it, but for clarity wrap in `useCallback`.
- `src/providers.tsx:55-66` — Theme reads only from `localStorage`, ignoring `window.matchMedia('(prefers-color-scheme: dark)')` for first-time visitors. Add a default-from-system fallback.

---

## P2 — suggestions

- `src/styles/globals.css:153, dialog.tsx:18, sheet.tsx:18` — `backdrop-blur-sm` on overlays contradicts the SKILL's "no glassmorphism / heavy backdrop-blur" anti-pattern. Either drop the blur or remove the rule from the anti-pattern list.
- `src/providers.tsx` — App should expose a `<a href="#main">Skip to main content</a>` skip link in the layout shell. Out of scope for primitives, but add to the layout backlog. (SC 2.4.1)
- `src/components/ui/avatar.tsx:20-30` — `AvatarImage` accepts `alt` via `...props` but provides no default and no docs warning. Add a JSDoc `@param alt - required for non-decorative avatars` and consider making `alt` required at the type level.
- `src/components/ui/progress.tsx` — Add a comment in the file (or wrap with required `aria-label`) reminding callers that progress bars without context need an accessible name.
- `src/components/ui/table.tsx` — No helper for numeric columns. The SKILL says numeric columns get `tabular-nums`; a `<TableCellNumeric>` or `numeric` prop on `TableHead/TableCell` would prevent the rule from being forgotten.
- `src/components/ui/dropdown-menu.tsx, popover.tsx, select.tsx, dialog.tsx, sheet.tsx, tooltip.tsx` — Several uses of bare `border` class without explicit color (relying on the global `* { border-border }` cascade). Works but explicit `border-border` improves resilience to future global edits.
- `src/styles/globals.css:86-88` — `* { @apply border-border }` is a wide selector. Consider scoping to `:where(*)` to keep specificity low.
- `tailwind.config.js:113-115` — `shadow-ring` is defined but I don't see it used anywhere in the primitives reviewed. Either remove or apply on `focus-visible` for the elevated-selection case.
- `src/providers.tsx:39,68` — Consider exporting the contexts (not just the hook) so tests can wrap with custom providers.

---

## What's good

- Token system is coherent: brand tokens (`--ink`, `--teal`, etc.) feed the semantic shadcn tokens (`--background`, `--foreground`, etc.), and the Tailwind config picks them up via `hsl(var(--*))`. Dark mode is real, not just a recolor.
- **Every primitive uses `forwardRef` with both `React.ElementRef` and `React.ComponentPropsWithoutRef` typing, and sets a `displayName`.** No `any` anywhere. No `console.log`. Type discipline is exemplary.
- **No raw hex in component files.** Hex only appears as comments in `globals.css` next to HSL values. Discipline holds.
- File lengths are all well under 250 lines; the largest (`dropdown-menu.tsx`) is 185 lines. Naming is consistent.
- Radix is used wholesale for every primitive that needs ARIA semantics (`Dialog`, `DropdownMenu`, `Popover`, `Select`, `Switch`, `Checkbox`, `Tabs`, `Tooltip`, `ScrollArea`, `Separator`, `Toast`, `Progress`, `Avatar`, `Label`). Composition (`asChild`, Slot in Button) is set up properly.
- `text-foreground` (ink ≈ `#181F2E`) on `bg-background` (cream ≈ `#FAF7F2`) measures **~17:1** — primary body contrast is excellent. `text-muted-foreground` light (`#5C667A`) on `bg-card` (#FFF) measures **~6.5:1** — passes AA comfortably. Dark mode equivalents both clear 5:1.
- Button primitive has thoughtful affordances: `active:translate-y-px`, `[&_svg]:size-4`, real `focus-visible` ring, `disabled:opacity-50 disabled:pointer-events-none`.
- Dialog/Sheet close buttons include `sr-only` text — pattern is established, just not applied consistently to Toaster.
- `tabular-nums` utility class is wired into `globals.css` and the SKILL doc reinforces it for numeric columns.

---

**Tested with (simulated):**
- Keyboard-only walkthrough of each primitive's interactive surface
- VoiceOver narration assumptions (macOS Safari) for Toast / Dialog / Dropdown
- Contrast computed from HSL → sRGB → relative luminance per WCAG 2.x formula
- `prefers-reduced-motion` audit of all keyframes
- 200 % browser zoom assumed (no fixed-height issues spotted in primitives)

**Next:** senior-frontend to address P0/P1 before any feature work lands on this foundation.
