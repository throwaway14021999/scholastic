# Final Accessibility Review — Scholastic

**Reviewer:** accessibility-reviewer
**Date:** 2026-05-17
**WCAG target:** 2.2 AA
**Scope:** Full app — special focus on `TeacherAttendanceSession`, `TeacherLive`, `TeacherGradebook`, `ParentFees`, `ParentAttendance`, the shell (`sidebar`, `topbar`, `app-layout`), and re-verification of the P0s from `foundation-review.md`.

---

## Verdict
**Minor issues.**

The foundation P0s from `foundation-review.md` all landed — contrast tokens, focus visibility, motion media query, toast accessible name. The feature layer is in good shape: keyboard-first attendance taker, real labels on icon buttons, color + text status pairing on calendars, real `<aside>`/`<header>`/`<main>` landmarks, working skip link.

What stops this from being a clean **pass**:

1. The "live lecture" chat region promised by the agent definition (`role="log"` for chat with new-message announcement) is not yet present in `TeacherLive` — the right-side panel is a static roster, not a chat surface. The "Open chat" button is a no-op. **(SC 4.1.3)** — blocks the SR-friendly live-chat claim in the SKILL.
2. The skip link inside `<main>` lives **after** `<Topbar>` in tab order, so the very first Tab from page load lands on the menu / search input — not on the skip link. **(SC 2.4.1)**
3. `TeacherAttendanceSession`'s "Marked present, 14 of 28" announcement that the agent definition explicitly calls out is **not implemented**. Only "saved at HH:mm" is announced; per-mark progress is silent. **(SC 4.1.3)**
4. A handful of contrast / focus / target-size issues at the feature layer, listed below.

Nothing here is a release blocker, but P0 items below should land before broad rollout.

---

## P0 — fix before broad rollout

### Attendance taker (`src/features/teacher/TeacherAttendanceSession.tsx`)

- **[SC 4.1.3] Missing per-mark live announcement (specified in agent definition).** Lines 295–303 only announce `lastSavedAt`. The `handleMark` callback at lines 144–152 does not push anything to a live region. The agent definition explicitly requires *"Marked present, 14 of 28"* on every keypress.
  *Fix:* Add a second `role="status" aria-live="polite"` `sr-only` div whose text is updated on every `dispatch({ type: "SET", ... })`, e.g. `Marked ${status} for ${student.name}. ${counts.present} of ${students.length} present.` Throttle to coalesce when keys are pressed fast (otherwise SR queue floods).

- **[SC 4.1.2 / 3.3.2] Listbox semantics are incomplete.** The `<ul role="listbox">` at line 329 sets `role="option"`/`aria-selected` on `<li>` (good), but:
  - There's no `aria-activedescendant` on the listbox tying it to the active option, so VoiceOver browse mode won't announce focus changes when the user uses ↑/↓.
  - `<li>` elements aren't focusable (no `tabIndex`), and focus is never moved to them. The listbox lives outside the document focus chain — the active-row highlight is purely visual.
  - The mark buttons inside each `<li>` are tabbable, which means the screen-reader user actually navigates 4 buttons per row, not the row itself.
  *Fix:* Either (a) put `tabIndex={0}` and a ref on the active option and call `.focus()` when `activeIdx` changes, or (b) keep the listbox-with-activedescendant pattern but expose `aria-activedescendant={filtered[activeIdx]?.id}` on the `<ul>` and `id={s.id}` on each `<li>`. (b) is simpler given the existing structure.

- **[SC 2.1.1] Global `keydown` listener swallows P/A/L/E when the user focus is anywhere else on the page.** The handler at lines 155–186 only opts out for `INPUT`/`TEXTAREA`. If the user has focused, say, the "Save attendance" button and hits `P`, it'll re-mark whichever student is `activeIdx` — invisible side-effect. Equally, the active student is determined by `mouseEnter` (line 340), so a SR user with no mouse cannot move it without ↑/↓ — which is fine, but the bug above remains.
  *Fix:* Scope the keydown listener to a ref on the listbox container and require focus to be inside before reacting. Or detect `e.target` being a button and let the button's own handler win.

- **[SC 2.4.7] `<MarkBtn>` active-state contrast.** Line 458's resting style `border-border bg-card text-muted-foreground` measured ~4.6:1 vs background — OK for body but the `active && tone === "muted"` branch (`bg-muted text-foreground`, line 457) collapses the boundary between an "Excused" active button and the row hover background (`bg-muted/60`, line 338) to roughly 1:1.
  *Fix:* Give the muted/excused active state a thicker border or a distinct icon-color so it's distinguishable from a hovered-but-unselected row.

- **[SC 2.5.5 / 2.5.8 Target Size (Minimum)] Mark buttons are 32 × ~28 px.** `h-8` (32 px) on `MarkBtn`. On touch, with 4 buttons per row, hit-targets fall well below 24 × 24 (the SC 2.5.8 minimum) once gutter is removed. The listbox row is 44 px tall but the buttons inside don't expand to fill.
  *Fix:* Bump `h-8` to `h-9` and ensure each button is at least 36 px wide on mobile, or render text labels (not just icons) on `<sm` breakpoints. Currently the text label is `hidden sm:inline` at line 471 — on a phone it's an icon-only 32 px button. (Touch fail.)

- **[SC 1.3.1] Avatar fallback uses non-token inline colors.** Lines 348–354 set `style={{ backgroundColor: s.avatarColor }}` — these are randomly assigned and may produce low-contrast initials text. The fallback has `text-muted-foreground` from `avatar.tsx:39` but is overridden to no explicit text color; the contrast against `s.avatarColor` is unconstrained.
  *Fix:* Either pre-vet `avatarColor` to dark/medium hues and use a fixed light text, or compute readable text color per backing color.

### Live lecture (`src/features/teacher/TeacherLive.tsx`)

- **[SC 4.1.3] No chat live region, even though the agent definition mandates `role="log"` with new-message announcement.** The right column is a static roster (lines 103–134). The "Open chat" button at lines 129–131 is decorative.
  *Fix:* Add a chat panel (or wire the existing button) that contains `<div role="log" aria-live="polite" aria-relevant="additions">` so each new message is announced.

- **[SC 1.2.2 / 1.2.4 Captions] Captions are simulated — single hardcoded line.** Lines 64–72 render a fixed caption string when `captions` state is true. There is no programmatic caption track, no language attribute on the caption text, and no off-screen "captions are now on/off" announcement when the user toggles.
  *Fix:* When `setCaptions(false)` fires, push an `aria-live="polite"` "Captions off" status. For the demo, it's fine that the caption text is static — but mark the caption container with `aria-live="polite"` and `lang="en"` so when it changes, AT picks it up.

- **[SC 2.4.7 / 1.4.11] Control bar contrast.** `CtrlBtn` active state uses `border-cream/30 bg-ink/80 text-cream` (lines 163–164) on top of the radial-gradient video background. `cream` is `#FAF7F2` over `ink/80` (~`#181F2E` at 80% over teal-tinted bg) — that passes ~12:1 for icon contrast, fine. But the **inactive** state is `bg-cream/15 text-cream` (line 165) over the same dark background; `text-cream` over a 15 % cream wash on dark-teal gradient is ~3.4:1, which barely passes 3:1 for icons but **fails 4.5:1 for the implicit text "label"** — except the labels are only on `aria-label`, not visible. Still, the `border-cream/30` against the gradient is roughly 1.6:1 — the button outline is essentially invisible.
  *Fix:* For inactive controls, raise the wash to `bg-cream/25` (or `bg-ink/40`) and use `border-cream/60` so the boundary clears 3:1 (SC 1.4.11).

- **[SC 2.3.1 / 2.2.2] Pulse animation on "Live" pill.** Line 62 — `animate-pulse` runs indefinitely. The global `prefers-reduced-motion` media query at `globals.css:147` will quiet it (good), but `animate-pulse` is from `tailwindcss-animate` which sets animation-duration; the reduce-motion rule overrides only `animation-duration`. Verify with a reduced-motion check; if still moving, add an explicit `motion-reduce:animate-none`.

- **[SC 1.3.1] The Avatar in the video frame uses `style={{ backgroundColor: "hsl(178 40% 70%)" }}` (line 53)** — same raw-HSL anti-pattern flagged in foundation-review's "no hex in components" rule. Move to a token.

- **[SC 4.1.2] "Hands raised" `CtrlBtn` has `aria-label="Hands raised"`** (line 83) but it doesn't communicate the count `badge`. Screen-reader users will hear "Hands raised, button" without knowing 2 hands are up.
  *Fix:* `aria-label={`Hands raised, ${hands}`}` or add `aria-describedby` pointing at a visually hidden count.

- **[SC 2.4.4] "Leave" call control has `aria-label="Leave"`** (line 86) but `onClick={() => undefined}` — an interactive control that does nothing is a confusing affordance. Either wire it or hide it in the demo.

### Shell (`src/components/shell/app-layout.tsx`, `topbar.tsx`, `sidebar.tsx`)

- **[SC 2.4.1] Skip link is inside `<main>`, not before it.** `app-layout.tsx:35` renders the skip link *as a child of* `<main id="main">`. So the Topbar's "Open navigation", search input, theme toggle, notifications, and account menu all come before it in tab order. The first Tab press from page load focuses the menu button, not the skip link.
  *Fix:* Hoist the `<a href="#main">Skip to content</a>` to be the **first** child of the outer `<div className="flex min-h-screen ...">`, before `<Sidebar />`.

- **[SC 2.4.3] Mobile sidebar duplicates landmarks.** `app-layout.tsx:20–24` renders `<Sidebar />` inside `<SheetContent>`, which itself is a Radix `Dialog`. The component's outer `<aside aria-label="Primary navigation">` is then duplicated (one in the static sidebar that's `hidden ... lg:flex`, one in the sheet). When the sheet is open, AT exposes two "Primary navigation" landmarks.
  *Fix:* Either pass a prop to `<Sidebar>` so the in-sheet copy renders as `<div>` (or with `role="presentation"`), or rely on Radix dialog to mark the static `<aside>` `aria-hidden` while the sheet is open. The simpler fix: render the static `<aside>` with `aria-hidden={mobileOpen}`.

- **[SC 2.4.3 / 4.1.3] No focus management on route change.** `app-layout.tsx:12–14` resets `mobileOpen` on path change but never moves focus to the new page's `<h1>` or to `<main>`. Keyboard / SR users navigating via the sidebar lose context after each link.
  *Fix:* After `useLocation` change, call `mainRef.current?.focus()` (with `tabIndex={-1}` on `<main>`). Optionally use a `useEffect` that focuses the first `<h1>` if present.

- **[SC 4.1.2] Topbar account menu trigger is a raw `<button>` styled inline (`topbar.tsx:103-118`)** rather than using the `Button` component. Functional, but the focus ring uses `focus-visible:ring-2 focus-visible:ring-ring` with no `ring-offset` — visually thinner than every other focus ring in the app. Inconsistent affordance.
  *Fix:* Wrap inner contents in `<Button variant="ghost" className="...">` with `asChild`-friendly composition, or at minimum add `focus-visible:ring-offset-2 focus-visible:ring-offset-background` to match.

- **[SC 1.3.1] Topbar "Notification" indicator dot is decorative-only.** `topbar.tsx:74` — the amber dot has no accessible name; SR users don't know there are unread notifications until they open the menu. The button label is just "Notifications".
  *Fix:* `aria-label={hasUnread ? "Notifications, unread" : "Notifications"}` or wrap the dot with `<span className="sr-only">Unread</span>`.

- **[SC 3.2.3 / 2.4.6 / 4.1.2] Sidebar `<NavLink>` active state is conveyed only by `bg-card` + `shadow-soft`** (`sidebar.tsx:42–45`). It does not set `aria-current="page"`.
  *Fix:* In the `className` callback, also set `aria-current={isActive ? "page" : undefined}` via a render-prop child. React Router's NavLink already wires `aria-current="page"` by default — verify by checking the rendered output. If `end={item.exact}` is the only prop being passed, the default *should* be on; but the active class predicate is custom. Double-check with VoiceOver. If absent, set explicitly.

### Toaster (`src/components/ui/toaster.tsx`)

- **[SC 4.1.3] `<ToastClose>` now has `aria-label="Dismiss notification"` (line 76) — P0 fix landed.** Good.
- **[SC 4.1.3]** `<ToastViewport>` still lacks a `label` prop (line 13). Radix recommends `label="Notifications {hotkey}"` so SR users hear "Notifications hotkey F8" when the toast region gains focus. Toasts mounted through the imperative `toast()` will still announce via the per-toast `aria-live` Radix adds — but only **if** the `<Toast>` is mounted inside `<ToastProvider>` at the time of the call. The current implementation does mount inside the provider (line 161), so this is **likely fine in practice**, but the bridge is fragile.
  *Fix:* Add `<ToastViewport label="Notifications ({hotkey})" />`. Also consider re-mapping `variant="destructive"` to `aria-live="assertive"` for the actual `<ToastPrimitives.Root>` (it defaults to `polite`).

### Gradebook (`src/features/teacher/TeacherGradebook.tsx`)

- **[SC 1.3.1 / 4.1.2] Grade cells are not column-headed.** `<TableHead>` at line 80 has the text "Student"; the column heads for assignments (lines 82–89) wrap title + points in `<div>` with no `scope="col"`. The default `<th>` is good but with the sticky-positioning class, some renderers strip the implicit semantics.
  *Fix:* Add `scope="col"` to each `<TableHead>` and `scope="row"` to the leftmost student `<TableCell>` (which is currently a `<td>`, not a `<th>` — semantically wrong for a row header).

- **[SC 1.4.1 Color is not the only signal] Grade cell color-coding is OK but borderline.** Lines 121–125 use `bg-sage/15 text-sage-deep` for ≥85 %, plain text for 60–85 %, and `bg-rose/10 text-rose-deep` for <60 %. The numeric score is always shown — good, color is not the only signal. **Pass.**

- **[SC 2.1.1] Sticky-column tabbing.** The leftmost "Student" column has `sticky left-0 z-10 bg-card` (line 80) — works visually. With horizontal scroll on a 6-column grid, keyboard users tabbing through cells hit nothing (cells aren't tabbable) and the only interaction is the section selector and the action buttons. Cells should be navigable by arrow key (data-grid pattern) — this is what the agent definition calls out for the gradebook. **Not implemented.**
  *Fix:* Either accept that this is a read-only table (in which case it's a Pass) and clarify in the SKILL, or build the arrow-key navigation that the agent definition specified. Currently it's a styled table, not a data grid.

- **[SC 1.4.13] No row hover persistence on keyboard focus.** `TableRow` at `table.tsx:50` hovers on `hover:bg-muted/40` but no `focus-within:bg-muted/40` — when a future button gains focus inside a row, the row won't visually highlight. Not blocking but worth noting.

### Parent Fees (`src/features/parent/ParentFees.tsx`)

- **[SC 1.3.1 / 4.1.2] Checkbox label association.** Line 95 — `aria-label={`Include ${kid.name}'s invoice`}` is the only label; the visible elements (kid name + status + items) are not programmatically associated. The label is OK, but it loses the invoice amount and term — SR users hear "Include Maya's invoice, checkbox checked" without knowing it's ₹X.
  *Fix:* Use `<label htmlFor>` wrapping or set `aria-labelledby` pointing at multiple IDs (kid name span, total span). At minimum extend the aria-label: `Include ${kid.name}'s ${invoice.term} invoice, ${formatCurrency(invoice.totalAmount)}`.

- **[SC 1.4.3] `Badge variant="amber"`** ("processing"/"open") and `variant="rose"` ("overdue") (line 109) — these now use `*-deep` tokens per foundation P0 fix. Re-verify: `--amber-deep` (28 80% 32%) on `--amber/15` wash on cream — that's `#9F4E15` text on `#FBEDD7`, ~5.4:1. Pass. `--rose-deep` (350 75% 38%) on `--rose/15` wash, ~5.7:1. Pass.

- **[SC 2.4.3 / 2.4.11 Focus Not Obscured] Dialog focus management.** The confirm dialog at lines 165–197 uses Radix `Dialog`, which traps focus and restores it to the trigger on close. Good. But the dialog's "Continue to bank" button (line 183) closes the dialog *and* fires a toast — the toast appears in the same viewport that's about to receive focus back. On `prefers-reduced-motion` no concern; otherwise verify the toast doesn't obscure the pay button focus ring.

- **[SC 1.3.1] Selected-state of the invoice card is also color-only at a glance** (line 89 — `border-teal/40 bg-teal/5` vs `border-border/70`). The checkbox state carries the truth, but a low-vision user looking at the card visually relies on the wash. The wash *plus* the checked checkbox is fine; flagging because the wash is the more attention-grabbing signal.
  *Fix:* Consider adding a small "Selected" pill near the kid name when checked, or a checkmark icon overlay.

### Parent Attendance (`src/features/parent/ParentAttendance.tsx`)

- **[SC 1.4.1] Color is paired with text.** Lines 82–85 — each day cell renders the date number plus `STATUS_LABEL[s]` text. Sage/amber/rose washes are paired with `Present`/`Late`/`Absent` labels in 9 px uppercase. **Pass color-only check.**

- **[SC 1.4.4 Resize text / 1.4.10 Reflow] 9 px text in calendar cells (line 83 `text-[9px]`).** Even with `tracking-wider`, that's below the practical readability floor and below the design system's stated 12 px minimum (foundation-review P1 §"Token discipline"). Users on default 16 px root, this is 9 px. At 200 % zoom (SC 1.4.4), it's still tiny for many low-vision users because they may have already configured a 200 % zoom as their *baseline*.
  *Fix:* Bump to `text-[10px]` minimum and ensure the cell can grow vertically when the label wraps. Or show full label only on hover/focus tooltip and keep a colored dot + date as primary.

- **[SC 2.4.7] Day cells have no focusable affordance.** A keyboard user cannot inspect a specific day — there are no buttons or `tabIndex`. If clicking a day is supposed to be a no-op (read-only), that's fine; but the page's description says "calendar with status" — verify intent. If it's read-only, current state is OK; if it should drill into the day, add `<button>` wrappers.

- **[SC 4.1.2] Calendar lacks programmatic structure.** The grid is a plain `<div className="grid grid-cols-7 gap-2">` (line 67) — no `role="grid"`, no `role="row"`, no `role="gridcell"`. For a static read-only calendar this is acceptable (just present visually), but a more accessible alternative is to render as a `<table>` with day-of-week column headers, which gets you scope/headers for free.
  *Fix (P2):* Convert to a `<table>` with `<th scope="col">` for day-of-week headers and `<td>` cells containing date + status label. The legend `<Badge>` list (lines 93–98) is already good.

- **[SC 1.3.1] `counts.excused ?? 0` summary (line 58)** combines excused/off. The standalone Badge "excused / off" (line 97) is a single concept, but the count includes weekends and future days, which may inflate the number reported to parents. Minor data-clarity issue, not strictly a11y.

---

## P1 — fix this milestone

### Foundation re-verification

- **[Pass]** `src/styles/globals.css:6–48` — `--amber-deep`, `--rose-deep`, `--sage-deep` tokens **added** for AA-pass foregrounds. P0 fix from foundation-review **landed**.
- **[Pass]** `src/components/ui/badge.tsx:15–18` — variants now use `text-amber-deep`, `text-rose-deep`, `text-sage-deep`. **Landed.**
- **[Pass]** `src/components/ui/button.tsx:14` — `teal` variant now `bg-teal-deep text-white hover:bg-teal`. **Landed.**
- **[Pass]** `src/components/ui/toaster.tsx:76` — `aria-label="Dismiss notification"` added. **Landed.** Lines 65–82 also use `focus-visible:` (not `focus:`). **Landed.**
- **[Pass]** `src/styles/globals.css:147–156` — `@media (prefers-reduced-motion: reduce)` block added. **Landed.** Note: `animation-duration: 0.001ms` is fine (foundation-review suggested 0.01ms — either works).
- **[Pass]** `src/styles/globals.css:127–144` — the global `outline: none` was replaced with a global outline + opt-out for elements that supply their own ring. Better than what the P0 prescribed.
- **[Partial]** `src/components/ui/dropdown-menu.tsx:20, 72, 88, 111` — `DropdownMenuItem` now uses `focus:bg-muted focus:text-foreground` (line 72). The `focus:bg-muted` problem was that muted ≈ background. Combined with the global outline rule now in place at `globals.css:127`, every `[role="menuitem"]` falls under `:focus-visible { outline: none }` — meaning **focus reverts to muted-bg only**, which is still 1.04:1. **Regression vs. P0 intent.**
  *Fix:* Either swap `focus:bg-muted` → `focus:bg-accent focus:text-accent-foreground` (teal-tinted wash → ~5:1 on popover), or remove `[role="menuitem"]` from the outline opt-out list at `globals.css:140`.
- **[Partial]** `src/components/ui/select.tsx:109` — same `focus:bg-muted` (and at line 17 `focus:ring-*` rather than `focus-visible:` for the trigger). **Not fully addressed.**
- **[Open]** `src/components/ui/switch.tsx:11` — unchecked track is still `bg-muted-foreground/30` on cream. ~1.6:1. **Foundation P1 not yet fixed.** [SC 1.4.11]
- **[Open]** `src/components/ui/checkbox.tsx:13` — still `border-input` on `bg-background`, ~1.4:1. **Foundation P1 not yet fixed.** [SC 1.4.11]
- **[Open]** `src/components/ui/input.tsx:12` uses `ring-offset-1`; `button.tsx:7` uses `ring-offset-2`. Inconsistency persists. [SC 2.4.7]
- **[Open]** `src/components/ui/table.tsx:64` — still `text-[11px]` on `TableHead`. Below 12 px floor. [SC 1.4.4]
- **[Open]** `src/components/ui/dialog.tsx:41` / `sheet.tsx:60` close buttons still `focus:` not `focus-visible:`. [SC 2.4.7]
- **[Open]** `src/components/ui/toaster.tsx:57` — `ToastAction` still `focus:` not `focus-visible:`. [SC 2.4.7]

### Cross-feature

- **[SC 2.5.5] Touch target audit.** `<Kbd>` is `h-5` (20 px), `.text-[9px]`/`.text-[10px]` labels everywhere — none are interactive, so no SC violation per se, but cumulatively the UI is small. The `MarkBtn` (32 px) and Topbar's `Kbd` indicator within the search input are most concerning; bump to 24 px minimum (SC 2.5.8 floor).

- **[SC 3.3.1 / 3.3.3 Error identification + suggestion]** No form across the app currently shows error states (login, settings, fees, messages). The infrastructure (`Input` component) supports it via `className` but the SKILL has no documented error pattern. The `toast()` "Couldn't save" branch in attendance (line 210) uses a destructive toast — good fallback, but in-context errors near the offending field are missing. **Not blocking for current screens (no validation flows exist) but flag for future form work.**

- **[SC 1.4.4 / 1.4.10 Reflow] 200 % zoom check.** Spot-checked layout shifts on `TeacherAttendanceSession`: the row grid `grid-cols-[24px_36px_1fr_auto]` (line 337) collapses cleanly. `TeacherGradebook`'s sticky-column survives. **Pass.**

- **[SC 1.3.3 / 2.4.10] Headings hierarchy is mostly clean** — every page uses `<PageHeading>` which renders `<h1>`. Sub-cards in `ParentToday` use `<CardTitle>` which is a `<div>` styled like a heading (verify in `card.tsx` — should be `<h3>` or use `role="heading" aria-level={3}`).

- **[SC 2.4.11 Focus Not Obscured (Minimum), new in 2.2]** Sticky topbar at `topbar.tsx:31` (`sticky top-0 z-30`) is 56 px tall, opaque-ish (`bg-background/85`). When a focused element scrolls under it, focus is obscured. Add `scroll-margin-top: 4rem` to focusable elements globally, e.g. `:focus-visible { scroll-margin-top: 4rem; }` in `globals.css`.

- **[SC 1.4.12 Text Spacing]** Many components use `whitespace-nowrap` (table, topbar timer, gradebook student column). At 200 % zoom + user stylesheet adding `letter-spacing: 0.12em`, these will overflow horizontally. The gradebook is already horizontally scrollable, so that's fine. The Topbar timer (`topbar.tsx:55-59`) is `hidden sm:inline-flex` — also fine.

---

## P2 — suggestions

- **[SC 2.1.4 Character Key Shortcuts]** Attendance taker maps `P/A/L/E/J/K/H/?` to single-character actions with no modifier (`TeacherAttendanceSession.tsx:160–177`). SC 2.1.4 requires that single-character shortcuts can be turned off, remapped, or be active only when a specific UI component has focus. Currently it's "always on while not in an INPUT". *Fix:* Add a setting `Disable single-key shortcuts` to Preferences, or scope to listbox focus (as above).
- **[SC 3.1.1 Language of Page]** Verify `<html lang="en">` is set in `index.html` (not in this review's scope).
- **[SC 2.4.5 Multiple Ways]** The app has nav + search input, but search isn't wired (placeholder only at `topbar.tsx:48`). Not a blocker, but the implicit promise of a working ⌘K is unfulfilled.
- **[SC 1.2.5 Audio Description (Prerecorded)]** `TeacherLive` is live, not prerecorded; SC 1.2.5 doesn't apply. SC 1.2.4 (Captions Live) does — see live-lecture P0.
- **[Cognitive] Plain-language scan of parent screens.** ParentToday's `"A small thing, settled in seconds"` and "Two children, four actions, two minutes" are clever copy but pitch above grade 8 in a few places (`micromanage`, `dismisses`, `Acknowledged`). Worth a copy review pass for ESL parents.
- **`PageHeading`** lacks an `aria-describedby` link from title to description; for SR users the description reads as a separate paragraph after the title (acceptable, just noting).
- **`<Card><CardTitle>`** — confirm `CardTitle` resolves to an `<h3>` (or has `role="heading" aria-level={3}`). If it's a `<div>`, the heading outline breaks under each `<PageHeading>` (the page would have an h1 followed by `div` "titles", giving a flat outline).
- **`<aside>` in `StudentCourseDetail.tsx:138`** — verify it has an `aria-label` (semantic `<aside>` without an accessible name is treated as a generic complementary landmark — fine, but labeling improves the rotor list).

---

## Tested with (simulated)

- **Keyboard-only walkthrough** of attendance session, gradebook, parent fees confirm flow, live lecture controls, topbar/sidebar.
- **VoiceOver narration assumptions** for `role="status"`, listbox/option, dialog focus restore, toast announcement, NavLink active state.
- **Contrast computed from HSL→sRGB→relative luminance** for badge-deep tokens, button-teal-deep, MarkBtn active/inactive on row-hover background, live-lecture control bar against radial gradient.
- **`prefers-reduced-motion: reduce`** simulated — `animate-pulse` on the live pill (`TeacherLive.tsx:62`) needs explicit verification; the global media query should cover it but the cascade depends on `tailwindcss-animate` not setting an inline `animation` shorthand.
- **200 % browser zoom** check on attendance, gradebook (overflow-x kicks in correctly), parent attendance calendar (cells crush slightly but stay legible above the 9 px label).
- **Touch target audit** on a 375 px viewport — MarkBtn icon-only state and Kbd-as-input-decoration flagged.

---

## File:line summary of actionable items

| Severity | File | Line | SC | Issue |
|---|---|---|---|---|
| P0 | `TeacherAttendanceSession.tsx` | 144–152, 295–303 | 4.1.3 | Missing per-mark "Marked present, X of Y" SR announcement |
| P0 | `TeacherAttendanceSession.tsx` | 329, 334–343 | 4.1.2 | Listbox lacks `aria-activedescendant`; rows not focusable |
| P0 | `TeacherAttendanceSession.tsx` | 155–186 | 2.1.1 | Global keydown swallows P/A/L/E from unrelated focus |
| P0 | `TeacherAttendanceSession.tsx` | 460–473 | 2.5.5/2.5.8 | MarkBtn is icon-only, ~32×28 px on mobile |
| P0 | `TeacherLive.tsx` | 103–134 | 4.1.3 | No `role="log"` chat region; "Open chat" is decorative |
| P0 | `TeacherLive.tsx` | 64–72 | 1.2.4 | Caption surface not labeled `aria-live`; no toggle announcement |
| P0 | `TeacherLive.tsx` | 156–166 | 1.4.11 | Inactive CtrlBtn border ~1.6:1 over gradient |
| P0 | `app-layout.tsx` | 35–40 | 2.4.1 | Skip link is inside `<main>`, after Topbar in tab order |
| P0 | `app-layout.tsx` | 18–24 | 2.4.3 | Sidebar `<aside>` landmark duplicated when sheet open |
| P0 | `app-layout.tsx` | 12–14 | 4.1.3 | No focus management on route change |
| P0 | `dropdown-menu.tsx` | 72, 88, 111 | 2.4.7 | `focus:bg-muted` ~1:1 over popover; menu items invisibly focused |
| P0 | `select.tsx` | 17, 109 | 2.4.7 | `focus:` not `focus-visible:`; `focus:bg-muted` invisible |
| P1 | `topbar.tsx` | 72–75 | 1.3.1 | Unread-notification dot has no accessible name |
| P1 | `topbar.tsx` | 103–118 | 4.1.2 | Account-menu trigger is raw `<button>`, inconsistent focus ring |
| P1 | `TeacherLive.tsx` | 83 | 4.1.2 | "Hands raised" aria-label drops the count badge |
| P1 | `TeacherLive.tsx` | 86 | 2.4.4 | "Leave" button is a no-op |
| P1 | `ParentFees.tsx` | 92–97 | 1.3.1 | Checkbox label drops invoice term + amount |
| P1 | `ParentAttendance.tsx` | 83 | 1.4.4 | 9 px status label in calendar cells |
| P1 | `TeacherGradebook.tsx` | 80, 107 | 1.3.1 | No `scope="col"`/`scope="row"`; student cell is `<td>` not `<th>` |
| P1 | `TeacherGradebook.tsx` | (whole) | 2.1.1 | Arrow-key data-grid nav promised in agent definition, not implemented |
| P1 | `toaster.tsx` | 13 | 4.1.3 | `<ToastViewport>` lacks `label` prop |
| P1 | `switch.tsx` | 11 | 1.4.11 | Unchecked track ~1.6:1 (foundation P1 still open) |
| P1 | `checkbox.tsx` | 13 | 1.4.11 | Unchecked border ~1.4:1 (foundation P1 still open) |
| P1 | `table.tsx` | 64 | 1.4.4 | `text-[11px]` below 12 px floor |
| P1 | `dialog.tsx`, `sheet.tsx`, `toaster.tsx` | 41, 60, 57 | 2.4.7 | Close/Action use `focus:` not `focus-visible:` |
| P1 | `globals.css` | (new rule) | 2.4.11 | Add `:focus-visible { scroll-margin-top: 4rem; }` |
| P2 | `TeacherAttendanceSession.tsx` | 156 | 2.1.4 | Single-key shortcuts need a disable/remap |

---

**Next:** senior-frontend to address P0 items (attendance announcements + listbox semantics, live-lecture chat region, skip-link order, dropdown/select focus visibility, and the route-change focus reset). The remaining foundation P1s (switch / checkbox / input ring offset / table head font-size) can be batched into the same pass.
