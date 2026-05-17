# Final QA review — built screens

**Reviewer:** qa-engineer
**Date:** 2026-05-17
**Scope:** the six priority surfaces (LandingPage, AdminToday, TeacherToday + TeacherAttendanceSession, StudentToday, ParentToday + ParentFees, StaffToday + StaffTransport) plus the foundation re-check against `docs/design/foundation-review.md`.

## Verdict

**Hold.** The product looks the part — tone, typography, color rhythm, and copy are easily the best foundation in this repo. The teacher attendance taker in particular is genuinely good. But two structural problems are unfit to ship:

1. **Card titles are non-semantic `<div>`s** (`src/components/ui/card.tsx:25-34`). Every card on every screen — and there are dozens — produces no `<h2>`/`<h3>` in the DOM. From a screen-reader's perspective each page is one `<h1>` and a wall of paragraphs. This is the single biggest regression versus the foundation review's "exemplary" rating.
2. **Two of the four `:focus-visible` P0s and most of the P1 chrome contrast P1s from the foundation review are still unfixed** — dropdown menu items, select items, switch track, checkbox border, and inconsistent `focus:` vs `focus-visible:` on Dialog/Select/Toast. The foundation gate was supposed to close these.

The badge-contrast and `prefers-reduced-motion` P0s did land cleanly, the toaster close button now has `aria-label="Dismiss notification"`, and a skip-link exists. So most of the chrome work is done. But the heading regression touches every screen and is not negotiable.

Fix the P0s below; the P1s can land in the same pass. After that, ship.

---

## P0 — must fix before shipping

### Semantic structure

- **[SC 1.3.1 / 2.4.6]** `src/components/ui/card.tsx:25-34` — `CardTitle` renders a `<div>`. Across the six screens reviewed, **every card heading** is therefore announced as plain text. On AdminToday alone the page exposes ten "missing" headings ("Attendance — last seven days", "Fees — Term 1", "Substitute coverage — needs your call", "Recent announcements", "Needs your attention"). Fix: make `CardTitle` render an `<h3>` by default with an `as` prop escape hatch (`as?: "h2" | "h3" | "h4"`). Audit pages once and pick the right level — most "section-ish" cards inside a screen with a single `PageHeading` should be `<h2>`.
- **[SC 2.4.1]** `src/components/shell/app-layout.tsx:35-40` — the skip link is rendered as a child of `<main>`, *after* `<Sidebar>` in the DOM. A keyboard user has to tab through the entire sidebar (~15 items per persona) to reach the skip-to-main link. Move the skip link to be the first focusable element of `<body>` — either render it before `<Sidebar />` in `AppLayout`, or hoist it into `main.tsx` so it precedes the router output.

### Focus visibility (foundation P0 #2 — not fully fixed)

- **[SC 2.4.7]** `src/components/ui/dropdown-menu.tsx:20, 72, 88, 111` — items still use `focus:bg-muted` only. `--muted` (`38 18% 92%`) on `--popover` (`#fff`) is ~1.04:1; the global `[role="menuitem"]:focus-visible { outline: none }` rule in `src/styles/globals.css:140` strips the fallback ring, so a keyboard user gets effectively no focus indicator. This is the notifications dropdown and the account menu in the topbar — both reached by every persona. Switch the wash to `focus:bg-accent focus:text-accent-foreground` (teal-tinted) **and** add `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset`.
- **[SC 2.4.7]** `src/components/ui/select.tsx:109` — same `focus:bg-muted` problem on `SelectItem`. Same fix.
- **[SC 2.4.7]** `src/components/ui/select.tsx:17` — `SelectTrigger` uses `focus:` (not `focus-visible:`), so a mouse click leaves a ring. Switch to `focus-visible:`.

### Loading states

- **[SC 4.1.3]** `src/features/teacher/TeacherAttendanceSession.tsx:92-120` — `students` is initialised to `null` and hydrated from `getStudentsForSession` (80ms simulated sleep). During that window the page renders the full chrome but an **empty** `<ul role="listbox">` with no skeleton, no "Loading roster…" message, and no `aria-busy`. On real network this will appear broken. Render a skeleton (4-6 placeholder rows) when `students === null`, and set `aria-busy="true"` on the listbox.

---

## P1 — fix this milestone

### Empty states

- **[Spec/UX]** `src/components/ui/empty-state.tsx` ships but **is not imported in a single feature file** (`grep -rn EmptyState src/features` → 0 hits). The closest substitute is an inline `border-dashed` `<p>` in `src/features/teacher/TeacherToday.tsx:183` ("You're caught up. Take a breath.") and `src/features/parent/ParentToday.tsx:169` ("Nothing pressing. Enjoy the quiet."). Both swallow the design system's empty-state pattern (icon + title + forward action). Use `<EmptyState>` and give each at least one forward action — e.g. "Take a breath" → "See last week's grades", "Nothing pressing" → "Browse upcoming assignments".
- **[Spec/UX]** `src/features/parent/ParentFees.tsx:78-136` — when there are no unpaid invoices, the page silently renders an empty "Open invoices" card (just the header). Add an `EmptyState` with "All caught up — receipts in your inbox" + action to view payment history.
- **[Spec/UX]** `src/features/admin/AdminToday.tsx:222-258` — `coverage` is hardcoded and never empty in this seed, but the realistic case ("no one is absent today") has no UX. Wrap the `.map` in a length check + `EmptyState` ("All teachers are in today. Calm morning.").
- **[Spec/UX]** `src/features/staff/StaffToday.tsx:78-107` — same: route list is rendered without an empty-state branch.

### Heading structure (downstream of P0 above)

- After `CardTitle` becomes a heading, pass `as="h2"` to top-level cards and `as="h3"` to nested cards. Specifically: `AdminToday.tsx:114, 159, 211, 267, 292` are siblings of the same `PageHeading <h1>` and should all be `<h2>`; the rows inside the coverage card (`absentName` text) stay as `<p>`. Don't add headings to `StatCard`; the `<p>` label there is correct.

### Focus / chrome contrast (foundation P1s — not yet fixed)

- **[SC 1.4.11]** `src/components/ui/switch.tsx:11` — unchecked track is still `bg-muted-foreground/30` (~1.6:1 on cream). Settings page will look broken to anyone with low-contrast vision. Use `bg-muted-foreground/60` or add a `--switch-track` token.
- **[SC 1.4.11]** `src/components/ui/checkbox.tsx:13` — unchecked checkbox border still `border-input` (~1.4:1 on cream). ParentFees uses 4-6 checkboxes inline; the unselected boxes are essentially invisible against the page wash. Use `border-ink/30` or darken `--input`.
- **[SC 2.4.7]** `src/components/ui/dialog.tsx:41` — Close button still `focus:` not `focus-visible:`. Same on `src/components/ui/toaster.tsx:57` (`ToastAction`). Align with Button's `focus-visible:`.
- **[Drift]** `src/components/ui/input.tsx:12` uses `ring-offset-1`; `src/components/ui/button.tsx:7` uses `ring-offset-2`; `src/components/ui/select.tsx:17` uses `ring-offset-1`. Pick one (suggest `ring-offset-2`) and align all three.

### Listbox semantics

- **[SC 4.1.2]** `src/features/teacher/TeacherAttendanceSession.tsx:329-400` — `<ul role="listbox">` with `<li role="option">` children is the right idea, but the `<ul>` itself has no `tabIndex={0}` and no `aria-activedescendant` pointing at the active row. Keyboard navigation works **because** the window-level handler exists, but a screen-reader user has no way to enter the listbox or hear which option is active. Either:
  - Add `tabIndex={0}`, `aria-activedescendant={filtered[activeIdx]?.id}` on the `<ul>`, give each `<li>` an `id`, and listen for keys on the `<ul>` (not `window`); or
  - Drop the listbox semantics and use a plain `<ul>` with focusable buttons inside (the four mark-buttons already are).
- The `onMouseEnter={() => setActiveIdx(i)}` on every row (`TeacherAttendanceSession.tsx:340`) makes the active-row indicator dance around as the user scrolls. Remove it; let click or arrow keys move the active row.

### Information-by-color-alone

- **[SC 1.4.1]** `src/components/shell/topbar.tsx:74` — the notification bell badge is a tiny amber dot with no `aria-label` ("3 unread notifications"). Add `aria-label` to the button reflecting the count.
- **[SC 1.4.1]** `src/features/parent/ParentToday.tsx:248-269` — the `KidChip` filter is `<button>` with no `aria-pressed` on the active state. A screen reader can't tell which filter is selected. Add `aria-pressed={active}`.

### File size discipline

- **[Code quality]** Files over the ~250-line guideline:
  - `src/features/teacher/TeacherAttendanceSession.tsx` — 474 lines (extract `MarkBtn`, `CountTile`, and the reducer to siblings)
  - `src/features/admin/AdminToday.tsx` — 428 lines (extract the `buildAttendanceTrend`/`buildCoverageList` mock helpers and the chart panels)
  - `src/features/landing/LandingPage.tsx` — 330 lines (extract `FeatureCard`, `StatPill`, `BrandMark`, `DecorativeBackdrop`)
  - `src/features/parent/ParentToday.tsx` — 297 lines (extract `KidChip`, `MiniStat`)

### Toaster store still hand-rolled

- **[Code quality]** `src/components/ui/toaster.tsx:117-138` — the foundation P1 ("module-level mutable state, brittle under StrictMode/HMR") was not addressed. The `aria-label` patch landed, but the underlying store is unchanged. Refactor to `useSyncExternalStore` or Radix's `useToast` pattern.

---

## P2 — nice to fix

- `src/features/landing/LandingPage.tsx:325` — the amber blur orb (`bg-amber/15 blur-3xl`) and teal orb (`bg-teal/20 blur-3xl`) on the hero approach the "no glassmorphism / heavy blur" anti-pattern in the design SKILL. The result looks good, but it sits in tension with the SKILL doc. Either reduce blur to `blur-2xl` or update the SKILL anti-pattern list.
- `src/features/admin/AdminToday.tsx:230` — `<AvatarFallback style={{ backgroundColor: c.absentColor }}>` and similar passes a literal `hsl()` color via inline style. Not a hex, but it bypasses tokens. Consider a palette of named "avatar tones" rather than free-form hsl literals.
- `src/features/teacher/TeacherAttendanceSession.tsx:132` — time column uses `font-mono` AND `tabular-nums`. `font-mono` is already monospaced; `tabular-nums` is redundant. Pick one (mono is the established convention for kbd/time in this app — keep it, drop `tabular-nums`).
- `src/features/parent/ParentToday.tsx:90, 236` — `toast()` is called inline in `onClick`. Works, but the messages are fragile if the toast text needs i18n later. Extract a small `useParentToasts()` if/when copy needs to move.
- `src/features/student/StudentToday.tsx:213-216` — `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))` builds a CSS string from a free-form color literal. Same critique as the avatar tones — fine for a demo, would not survive a theming pass.
- `src/features/staff/StaffTransport.tsx:69-70` — `isCurrent = i === 1`, `isPast = i === 0` is hardcoded. Fine for the mock, but flagged so it's not forgotten when wiring real data.
- `src/components/ui/card.tsx:38` — `CardDescription` also renders as `<div>`. Less critical than `CardTitle` (descriptions aren't navigable) but should be `<p>` for screen-reader rhythm and because the design treats it as a paragraph.
- `src/features/parent/ParentFees.tsx:144-162` — Payment history `.slice(0, 4)` is **after** `.map`, so it renders all rows then drops them in the layout. Move the slice before the map.
- `src/features/parent/ParentToday.tsx:18-20` — `kids` is hardcoded to indices `[2]` and `[57]`. If the seed shrinks, this will throw at runtime (`!`). Wrap in optional chaining + EmptyState.
- `src/features/teacher/TeacherAttendanceSession.tsx:155-186` — the `useEffect` keyboard listener disables exhaustive-deps and rebinds on every `filtered`/`activeIdx` change. That's a global `keydown` rebound on every keystroke (because `filtered` changes when the search input changes). Switch the handler to read from refs.

---

## What's good

- **The attendance taker is the strongest interaction in the app.** Phone-first ergonomics, keyboard shortcuts (P/A/L/E, ⌘Z, ⌘S, j/k), "mark all remaining present", undo with full history, an offline toggle that genuinely changes save semantics, optimistic toast feedback, a polite live region for save announcements (`TeacherAttendanceSession.tsx:295-303`), and `aria-pressed` on the per-status buttons. The reducer is clean. This is the core teacher promise and it delivers.
- **Editorial tone in copy holds across personas.** "A calm front-page brief replaces seventeen tabs and two WhatsApp groups." "Two children, four actions, two minutes." "School software should feel like a well-edited book." The voice is consistent and never tips into corporate or twee.
- **Token discipline holds in features.** Grep for raw hex in `src/features` returns one false positive (an `#features` anchor). No `: any`. No `console.log`. Files that exceed 250 lines exceed it for understandable reasons (richer screens), not bloat.
- **Foundation P0 contrast fixes landed.** `badge.tsx:15-18` now uses `text-{teal|amber|rose|sage}-deep` against `/15` washes; `button.tsx:14` uses `bg-teal-deep`. `globals.css:14-18` defines the corresponding deep tokens for both light and dark mode.
- **`prefers-reduced-motion` honored.** `src/styles/globals.css:147-156` implements the reduce-motion media query the SKILL promised but the foundation review flagged missing.
- **Toaster close button now has an accessible name.** `src/components/ui/toaster.tsx:76` — `aria-label="Dismiss notification"`. Foundation P0 #4 fixed.
- **Skip-to-content link exists** (just in the wrong place — see P0 above), and `<main id="main">` is correctly addressed.
- **Landmarks are real.** `<aside aria-label="Primary navigation">` (sidebar:14), `<header>` topbar, `<main id="main">`, `<nav>` inside sidebar.
- **Numeric columns use `tabular-nums` consistently** in fees, KPIs, attendance counts, and the transport ETA list (31 occurrences across feature files).
- **Status badges use the right semantic variants.** Sage for paid/present/on-time, amber for late/pending/needs-attention, rose for overdue/absent, muted for excused/done. No misuse spotted.
- **Avatar pattern is consistent**, hover lifts on cards (`StudentToday.tsx:209`, `LandingPage.tsx:152`) use the design-system motion language (`hover:-translate-y-px`).
- **AdminToday's narrative hero card** is exactly what the persona doc asked for: "A narrative front-page brief. Attendance is healthy, two periods need substitute coverage, and Term 1 invoicing is on pace." It reads, top to bottom, as a morning brief, not a dashboard.
- **ParentFees confirm dialog** uses Radix `<Dialog>` correctly — focus trap, restore, ESC dismiss, overlay click — without rolling its own modal. The "Scholastic never sees your card details" reassurance is exactly the tone the parent persona asked for.

---

## Suggestions (out of scope for this milestone)

- A `<TableCellNumeric>` helper to make `tabular-nums` impossible to forget (also raised in the foundation P2).
- Per-card "extract to PNG" affordance on AdminToday — the morning brief is what an admin actually screenshots into a WhatsApp group; lean into it.
- The teacher attendance keyboard hint strip (`Kbd ↑↓ navigate P/A/L/E mark ⌘Z undo ⌘S save`) is hidden on mobile (`hidden ... sm:inline-flex`). Mobile teachers won't know shortcuts exist; consider a `?` button on small screens that opens a sheet listing them.
- AdminToday's narrative is hardcoded ("Good morning, Dr. Mehta"). Even mocked, this should consume `useCurrentUser()` so persona-swap reflects in the greeting.

---

**Tested with (simulated):**
- Keyboard-only walkthrough of LandingPage, AdminToday, TeacherToday, TeacherAttendanceSession, ParentFees flow
- VoiceOver narration heuristics (heading nav, listbox semantics, dialog focus trap)
- Contrast computed from the HSL tokens in `globals.css:6-18` for the brand washes
- `prefers-reduced-motion: reduce` query against `globals.css:147-156`
- 1× and 2× zoom; mobile breakpoint at 375 px

**Next:** senior-frontend to address P0/P1.
