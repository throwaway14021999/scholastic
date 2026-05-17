# UX — Attendance (full CRUD across personas)

## Primary persona's job

- **Teacher (mobile, corridor):** mark this room's attendance in under 30 seconds without breaking eye contact with the class.
- **Student:** answer "am I on track, and which days did I miss" in one glance, then drill in if curious.
- **Parent:** answer "is my kid attending, and if not, can I explain it" without learning a new mental model per child.
- **Admin / office staff:** answer "who is missing right now, where, and is anything trending wrong" — and act on it without leaving the page.

## Screen inventory

Teacher
- `/teacher/attendance` — index, list of today's sessions, with status pills (Done · Pending · In progress)
- `/teacher/attendance/:sessionId` — the take-attendance surface (the one we're redesigning); same route on every breakpoint, layout adapts
- *(sheet)* Per-student note + reason picker — opens from a row
- *(sheet)* Bulk operations — "Copy from previous period", "School-event mode"

Student
- `/student/attendance` — landing: Today panel + Week strip + Patterns + Month calendar + YTD trend
- *(sheet)* Day drilldown — sessions for a tapped day

Parent
- `/parent/attendance` — landing: kid filter, Today, Week, Month per kid (or merged), Patterns
- *(sheet)* "Explain absence" composer — submits a pending note

Admin
- `/admin/attendance` — wide dashboard, date-range picker, four tabs: Live · Trend · Sections · At-risk
- *(sheet)* Section drilldown — student list with status for the selected day/range
- *(dialog)* Export CSV — picks columns + date range, hits download

## Flow — the four happy paths

**Teacher (mobile corridor flow):**
Sign in → `/teacher/attendance` → tap session → take-attendance loads with roster (live region: "32 students, 0 marked") → tap "Mark all present" (sticky bulk bar) → counts strip flips to 32/32 sage → tap one row, status cycles to Late → tap and hold (or long-press) → reason sheet opens → choose "bus delay" → save → toast "Saved · 32 marked" → bottom bar shows "Saved 10:42" with a sage dot.

**Student:**
Sign in → `/student/attendance` → Today panel front-and-center → scroll → patterns card calls out "Late 3 Mondays in a row" → tap a calendar day → sheet shows which sessions, who marked, any note.

**Parent (multi-kid):**
Sign in → `/parent/attendance` → kid switcher already selected to the kid with the most recent absence → "Explain absence" CTA on the unexplained day → composer sheet → submit → pill on the day flips from rose to amber ("Pending teacher review").

**Admin:**
Sign in → `/admin/attendance` → "Live" tab is default and shows currently-absent by section in a sticky strip → tap a section → drilldown sheet with the names → click a name → student profile.

---

## 1. Teacher — take-attendance redesign

### Decision: exception-first, with the per-row buttons preserved on desk/tablet

We pick **exception-first as the default mobile mode**, falling back to the current per-row 4-button layout on `md` and up. Here is why.

**Current per-row 4-button approach (mobile):** four buttons of ~32x32px in a `gap-1.5` row inside a list cell that's already 56–64px tall. With a 360–390px viewport, the row collapses to icons-only, the buttons sit at ~32px wide which is below the 44x44 touch target after the gap. A teacher with a phone in one hand has to aim. For a 32-student class that's 32 deliberate hits with miss-and-undo penalties, and the dominant action — "mark present" — is no faster than the rare action.

**Exception-first:** one big primary CTA ("Mark all 32 present") at the top of the roster fills the entire roster with sage in one tap. Every row then becomes a single tappable target the teacher only touches when the student is *not* present. Tap cycles `present → late → absent → excused → present` (state machine, visible in the row). Long-press opens the reason sheet. This is closer to how teachers actually do it on paper: scan for empty desks, mark them.

On `md` (tablet at a desk) and `lg` (admin desktop) we keep the 4-button row, because the dominant constraint flips: visibility of every status at a glance > tap economy.

### Layout per breakpoint

**`<sm` (phone, corridor) — exception-first**
- **Frame:** full-page, sticky save bar at bottom, sticky bulk bar at top under the title.
- **Header (collapses to 1 row on scroll):** subject, section, time. No back chevron — uses the topbar's hamburger.
- **Bulk bar (sticky, just under header):** primary "Mark all present" filled teal button, full width. Below it a single row of secondary chips: `Copy previous` · `Event mode` · `Undo`. The bulk bar collapses into a single floating action ("All present 32") after first scroll past 96px to give the roster more room.
- **Counts strip:** 2x2 grid (Total · Present · Late · Absent · Unmarked goes to a small "+N" pill). Each tile is short — 56px high.
- **Roster:** each row is a single 56px tappable target. Layout: `[roll 24] [avatar 32] [name + accommodations] [status pill]`. Tap = cycle. Long-press (300ms) = open reason sheet. The status pill is `sage/amber/rose/muted` Badge + icon + label.
- **Search:** collapses behind a magnifier icon in the bulk bar; expands inline.
- **Save bar (sticky, fixed bottom, existing):** new contents — see "Sticky save bar" below.

**`sm` (large phone, landscape) — exception-first still, with the 4-button row revealed**
- Row layout widens to `[roll] [avatar] [name] [P · L · A · E]` because there's horizontal room for 4 buttons at 36px each.
- The single-tap-to-cycle behaviour stays as a fallback when the user taps the row outside any button (the pill region).

**`md` (tablet at a desk) — per-row 4-button (current)**
- **Frame:** full-page, no sticky save bar — header save button is always visible.
- Roster row matches today's layout (the buttons each carry a P/L/A/E label).
- Bulk bar lives in the header `actions` slot as a 3-button group + a "More" dropdown for "Copy previous", "Event mode".

**`lg` / `xl` (admin desktop)**
- **Frame:** split — left pane is the roster (3/4), right pane is a context panel (1/4) that shows the active student's recent attendance, current note, and any reason. This is useful when an office admin is entering attendance for a teacher who is out; they don't know the kids, so the context panel earns its space.
- Keyboard model becomes primary (see below).

### Per-student note + reason picker

- **Trigger (mobile):** long-press row, or tap the chevron at the row's right edge once the status is set to anything other than `present`.
- **Trigger (tablet/desktop):** tap the inline "·" icon in the row's status group; on `lg+` the panel shows up in the right-side context pane instead of a sheet.
- **Surface:**
  - `<md`: `<Sheet side="bottom">` with title "Why is {name} absent/late/excused?", a `<Select>` of reasons (Illness · Bus · Family · Religious · School activity · Medical appointment · Other), a textarea note (160 char limit), and a `<Switch>` for "Share with parent" (default on). Save / Cancel footer.
  - `md+`: `<Popover>` anchored to the row, same fields. Slightly denser.
- **Save:** writes locally, the sheet closes, the row gets a tiny note glyph next to the status pill. The reason renders as a muted eyebrow inside the row at `md+`.

### Bulk operations bar

Surfaces, top of the roster, in this order of weight:

1. **Mark all present** — primary teal. Only fills unmarked students. Already exists; we promote it from a tertiary "All present" chip to the primary CTA because on mobile this should be the user's first action.
2. **Copy from previous period** — opens a `<Dialog>` with a list of this section's last 3 sessions; picking one copies its marks (with a yellow "review" badge on every row so the teacher knows nothing is auto-trusted). One-tap undo.
3. **School-event mode** — opens a `<Sheet>` to declare "the whole section is on a field trip / assembly / exam". Sets everyone to `excused` with a system-generated reason ("School event — Sports day"). Used when there's no class to actually take.
4. **Undo** — keeps existing behavior, last-action stack.

On `<sm` these collapse to a single overflow `<DropdownMenu>` "More" button (kebab) next to the big "Mark all present" CTA; on `sm+` they appear inline as chips.

### Sticky save bar (mobile)

Replaces today's "X of Y marked · Save" content with three states, communicated by icon + text + dot color:

- **Idle, unmarked exist:** `[hourglass] 28 of 32 marked` + `Save` (button is amber outline to nudge: "you have unmarked").
- **Idle, all marked, unsaved:** `[circle] 32/32 marked` + `Save` (button is teal filled).
- **Saving:** `[spinner] Saving…` + disabled `Save`.
- **Saved (online):** `[sage dot] Saved 10:42` + `Save changes` (ghost; pulses if dirty).
- **Saved (offline-queued):** `[amber dot] Queued · will sync` + tap shows `<Popover>` with queue count.
- **Sync conflict:** `[rose dot] Sync conflict — open` + tap opens a `<Dialog>` with "yours vs theirs".

Bar is `role="region" aria-label="Attendance save bar"` and the status dot has an off-screen text label. Reading: "Saved at 10:42. 32 marked, no unsaved changes."

### Visual treatment for saved / syncing / offline-queued

- **Saved:** sage dot, "Saved HH:mm" — quiet. Stays for the session.
- **Syncing:** subtle 2px progress strip across the very top of the page (`Progress` primitive at `value=indeterminate`), `aria-busy="true"` on the save bar.
- **Offline-queued:** amber dot in save bar; a thin amber strip across the bottom of every roster row that hasn't synced yet so individual marks are auditable; the topbar gets an "Offline" badge (already exists in code as `WifiOff`).
- **Sync conflict (rare):** rose dot + dialog. Default action is "Keep mine" because the teacher just typed; "Keep theirs" requires explicit click.

### Keyboard model (desktop / tablet w/ keyboard)

Already mostly there. We add:
- `Space` on the active row toggles the cycle (mirrors mobile tap).
- `N` opens the reason sheet for the active row.
- `B` toggles the bulk bar focus (jumps focus to "Mark all present").
- `/` focuses the search input.
- `?` opens a small `<Dialog>` with all shortcuts (reuses `Kbd`).
- All existing: `↑↓` `j`/`k` navigate; `P`/`A`/`L`/`E` mark; `⌘Z` undo; `⌘S` save. **Document them in the `?` dialog, not just the inline hint.**

### Accessibility

- **Landmarks:** the page is `<main>`; the bulk bar is `role="toolbar" aria-label="Bulk attendance actions"`; the roster is `role="listbox"` with `aria-activedescendant` (already there); the save bar is `role="region" aria-label="Attendance save bar"`.
- **Live regions:**
  - Polite live region for "Marked late: Asha Patel. 31 of 32 marked." (already there) — keep.
  - Polite live region for sync state: "Saved at 10:42." / "Queued offline." / "Sync conflict — please review."
- **Focus management:** opening the reason sheet moves focus to the reason `<Select>`; closing returns focus to the row that opened it. Opening the bulk dialog moves focus to its primary action.
- **Color is never the only signal:** every status carries icon + word. The "unmarked" amber nudge in the save bar also says "unmarked".
- **Tap targets:** the row itself is 56px tall (`min-h-[56px]`) — that's the primary target on mobile. The 4-button row on tablet/desktop stays at 36px per button (within 44px touch target via padding on touch devices).
- **Screen reader announcement** when "Mark all present" runs: "Marked 32 students present. Tap any row to change." (polite live region.)

### States

- **Empty roster:** `<EmptyState>` icon=Users, title "No students in this section yet", action "Open roster".
- **Loading:** existing skeleton.
- **Error save:** toast (rose), inline "Retry" in the save bar, never silent.
- **Already-taken session (locked after end-of-day):** banner "This session was locked. Changes require admin." with a `Request unlock` action; rows go read-only.

---

## 2. Student — attendance read view

### Frame

Single full-page route with stacked sections. On `<sm` everything stacks; on `md` we go to a 2-column grid for Today + Week, with Patterns and Calendar full-width below. The composition reads top-down like a magazine spread (matches the editorial-scholarly aesthetic).

### Sections (top to bottom)

**1. Today panel** (`<Card>`, full width)
- Headline: "Today, Mon 18 May" (font-display, text-2xl).
- Subhead: "4 of 5 sessions marked — Maths still pending."
- A horizontal list of today's sessions as compact pills: `[Maths · 09:00 · pending]` `[English · 10:00 · present]` `[Science · 11:00 · late]` etc., each pill clickable to open the day drilldown sheet scoped to that session.
- If everything is `present`, panel collapses to a single sage line "All good today" — the calm-interface principle.

**2. This week strip** (`<Card>` or inline section)
- 5 columns Mon–Fri at `<sm`; 7 at `sm+` (weekends rendered as off-tone).
- Each day is a small tile (24px tall on mobile, 32px on `sm+`): big numeral + a sage/amber/rose/muted bar at the bottom. The bar's width represents proportion-present-today across that day's sessions.
- Tap a day = open Day drilldown sheet.

**3. Patterns card** (`<Card>`, optional — only renders if any pattern fires)
- Title "What we noticed" (no alarmist language).
- Each pattern is a one-line row: icon + sentence + secondary "See days" link.
  - "You've been late 3 Mondays in a row" → opens Day drilldown sheet with the Mondays listed.
  - "You've missed Maths twice in two weeks" → opens with those days filtered.
  - "On-track: 95% present this term" — sage variant, used as positive reinforcement when no negative patterns fire.
- Each row is icon + text + badge. Color is paired with text always.

**4. Month calendar** (existing, kept)
- Tap a day = Day drilldown sheet (today this is read-only).
- On `<sm` we shrink the cell labels (existing code does this already).

**5. Year-to-date trend** (`<Card>`)
- A small line chart (`LineChart` from recharts, same style as Admin's trend) showing weekly attendance rate from school-year start. Y-axis 70–100%.
- One inline sentence below the chart: "Average this year: 94% — your goal is 95%."

### Day drilldown sheet

`<Sheet side="bottom">` on `<md`, `<Dialog>` on `md+`. Contents:
- "Mon, 12 May" + overall status pill.
- A vertical list of that day's sessions: subject, time, teacher who marked, status, note (if any).
- If a status is `absent` or `late`, a small CTA "Ask a parent to explain" — deeplinks to Parent attendance (or a contact-your-parent hint if the student session can't trigger it).
- Close = back to page; focus returns to the calendar day that opened it.

### Density

Spacious. Students are not power users of this page. Generous padding, large numerals (`font-display tabular-nums`), one screen, no nested tabs.

### Keyboard model

- Calendar grid: `↑↓←→` move focus across days. `Enter`/`Space` opens drilldown.
- Pattern rows: `Tab` to focus, `Enter` to expand.
- Day drilldown sheet: `Esc` closes, focus returns to opener.

### Accessibility

- Heading order: `h1` page title → `h2` Today → `h2` This week → `h2` Patterns → `h2` This month → `h2` Year so far. No `h3` skips.
- Each calendar day has `aria-label="Monday May 12, present"`.
- Pattern card uses `role="region" aria-label="Attendance patterns"`. New patterns appearing on data refresh announce in a polite live region.
- The trend chart has a hidden table fallback (`<table>` mirroring the data, `sr-only`).

### States

- **Empty (new student):** `<EmptyState>` "Attendance starts tomorrow" + small calendar preview.
- **No patterns:** Patterns card hides entirely — no "no patterns" placeholder, that's noise.
- **Future month nav:** disabled, with `aria-disabled="true"`.

---

## 3. Parent — attendance

### Frame

Same shape as Student but with **two extra primitives**:

1. **Kid filter** — a `<Select>` at the page top (above PageHeading actions). Options: each child + "Merged view". On `lg+` we render as `<Tabs>` so all kids' badges are visible at once. The selection is sticky per-user in localStorage.
2. **"Explain absence" composer** — every rose or amber day in the calendar (or in the Week strip) has a small text "Explain" affordance. Clicking opens a sheet to submit a note.

### Merged view (multi-kid)

When the filter is "Merged":
- Today panel shows one row per child with their summary: avatar, name, "3/4 marked — Maths pending" or "All present".
- Week strip stacks per-child as small horizontal strips (each labeled with the kid's first name + avatar).
- Calendar disappears (too dense to merge); instead a "Per-child calendar" tabbed `<Tabs>` shows each kid's month.

### "Explain absence" composer

- **Trigger:** "Explain" link on a flagged day in any view.
- **Surface (mobile):** `<Sheet side="bottom">` titled "Explain {Kid}'s absence on Mon 12 May".
- **Surface (md+):** `<Dialog>`.
- **Fields:**
  - Sessions affected (read-only summary list — checkboxes per session if the absence is partial, so parent can scope the explanation to "missed Maths only").
  - Reason `<Select>` (same list as teacher's reason picker — keeps a shared vocabulary).
  - Note textarea (240 char).
  - Optional file: `<input type="file">` (e.g., doctor's note). Visual is a single `Choose file` button + filename echo.
  - `<Switch>` "Mark as recurring (e.g., physiotherapy every Friday)" → opens a tiny date range and weekday picker if on.
- **Submit:**
  - The day's pill changes from `rose` to `amber` + label "Pending teacher review".
  - Toast: "Note submitted to {teacher names}. They'll mark it Excused if approved."
  - Live region announces same.
- **Teacher side (referenced, not new screen):** the teacher's attendance index shows a small amber dot on any session with pending parent notes; tapping the row reveals the note inline and they can mark `excused` from there.

### Keyboard / a11y

- Kid filter: standard `<Select>` keyboarding (already covered by primitive).
- Composer dialog/sheet: focus first field on open; trap focus; `Esc` cancels with confirm-if-dirty.
- File input has visible filename + remove button (not a colored chip).
- The "Pending teacher review" badge has both color (amber) and the word "Pending".

### States

- **No children attached:** `<EmptyState>` "No children linked yet" + CTA "Contact the school office".
- **Pending note submitted:** day shows amber + "Pending"; on teacher approval, day flips to muted + "Excused" with the parent's reason underneath.
- **Note rejected:** stays as the original absent status; a small inline note appears with the teacher's response.

---

## 4. Admin — attendance dashboard

### Frame

Full-page with a **persistent toolbar** above the tabs. Wider than student/parent — density is OK here.

### Toolbar (always visible, above tabs)

- **Date-range picker** — left. A single `<Button>` opens a `<Popover>` with two months side-by-side (on `md+`) or stacked (on `<md`). Preset chips: Today · This week · This term · This year · Custom. Default: Today.
- **Section filter** — multi-select `<Popover>` with `<Checkbox>` list. Default: "All sections".
- **Compare to** (optional) — `<Select>` of comparison ranges (vs. last week / last term / same week last year). Renders a delta column where applicable.
- **Export** — primary `<Button>` "Export" opens a `<Dialog>` (columns + range + format) and triggers download.

On `<md` the toolbar collapses to a single row: a chip showing the active range, a chip showing section filter, and a kebab for Export.

### Tabs

The current implementation has 3 tabs (Trend, Sections, At-risk). We add a fourth and reorder:

1. **Live (default)** — currently absent right now, by section.
2. **Trend** — line chart, existing.
3. **Sections** — bar chart + table, existing + drilldown.
4. **At-risk** — counselor list, existing.

### Tab 1 — Live

- **Header strip:** "12 students currently absent across 4 sections" + small "as of HH:mm:ss · auto-refresh every 60s" eyebrow. A polite live region announces changes ("2 more students marked absent in 10-B").
- **Layout:** a `<Card>` per section with at least one absentee, in a `grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3` layout. Each card:
  - Header: section name + count badge ("3 absent").
  - Body: avatar stack (first 5) + "+N more" pill. Click → drilldown sheet.
  - Footer: small line "next session 11:00 — Maths".
- **Drilldown sheet:** `<Sheet side="right">` on `lg+`, bottom on `<lg`. A `<Table>` listing students with status, last seen, parent contact button, and a "Mark excused" inline action (with reason — opens nested popover) for admin overrides.
- **Empty state:** sage `<Card>` "Everyone is here. Tea break." (font-display italic eyebrow). Calm, not corporate.

### Tab 2 — Trend (existing, lightly enhanced)

- Add a y-axis comparison line (dashed) when "Compare to" is set.
- Add a hover tooltip line showing absolute counts, not just rate.
- Hidden table fallback for SR users (mirror the data).

### Tab 3 — Sections (existing + drilldown)

- Bar chart by section (existing).
- Add a `<Table>` below the chart: Section · Rate · Absent · Late · Trend (sparkline) · Action. Clicking a row opens the **section drilldown sheet** with a per-student table for the selected date range:
  - Columns: Roll · Name · Sessions in range · Present · Late · Absent · Excused · Rate · Action (Open profile).
  - The table uses the `Table` primitive, with `tabular-nums` on the numeric columns, sticky header on `lg+`, virtual scroll only if section >100 students.

### Tab 4 — At-risk (existing)

Keep current implementation. Two enhancements:
- A "Contacted on" column with date + counselor initials (admin can mark a row "contacted today" via inline action).
- The list now respects the global date-range picker.

### Export

- `<Dialog>` titled "Export attendance".
- Fields:
  - Range (defaults to current toolbar range).
  - Sections (multi-checkbox, defaults to current toolbar filter).
  - Columns to include (checkboxes: Roll · Name · Date · Session · Status · Reason · Note · Marked by).
  - Format `<Select>`: CSV / XLSX.
- Action: "Download". Toast confirms.

### Density, keyboard, a11y

- **Density:** denser than student/parent — table rows at 36px, chart cards compact, avatar stacks tight.
- **Keyboard:** `R` opens range picker; `S` focuses section filter; `E` opens export; `1`/`2`/`3`/`4` switch tabs. Tabs respond to ←→ when focused (built-in).
- **A11y:** Live region on Live tab; chart tooltips also rendered as a `sr-only` table; every action has an icon + word; sticky table header has correct `<th scope="col">`.

### States

- **No data in range:** `<EmptyState>` "No attendance recorded in this range" + "Pick a different range" button.
- **Loading:** skeletons for stat tiles + a chart skeleton (matches `h-[260px]` chart area).
- **Refresh in-flight (Live):** spinner in the auto-refresh eyebrow.

---

## Interaction patterns (cross-cutting)

- **Optimistic updates everywhere.** Teacher mark applied instantly; admin "Mark excused" applied instantly. Rollback on save error with a toast + the row's previous status restored.
- **Undo is global** for the teacher screen and persisted on a per-session history stack (already exists). 30 actions deep. After save it clears.
- **Realtime.** Admin "Live" tab polls every 60s via a setInterval + visible eyebrow timer; on Saved/Queue states the teacher screen broadcasts to admin via the same channel (out of scope for this doc, but the UI must tolerate stale-by-up-to-60s).
- **Selection model.** Teacher's roster is single-row "active descendant" only — there is no multi-select. (Multi-select is intentionally avoided; bulk actions go via the bulk bar and apply to "all unmarked" or "all", never an ad-hoc selection.)
- **No dead-ends.** Every empty/error state has a forward action.

## Accessibility (page-level, non-negotiable)

- [x] Heading order: page `h1` → section `h2`s → card `h3`s only where used.
- [x] Skip-to-content link in shell (already exists).
- [x] Keyboard reachable for: mark cycle, reason picker, bulk actions, save, undo, tab switching, range picker, kid filter, export.
- [x] Focus visible (default ring tokens — never remove).
- [x] Live regions: teacher mark feedback (polite), save state (polite), admin live tab updates (polite). Never `assertive`.
- [x] Form fields labeled — reason picker, note, file input, range picker inputs.
- [x] Status communicated by icon + text + color, never color alone.
- [x] Contrast: rely on existing tokens; verify `rose-deep on rose/15` ≥ 4.5:1 (already validated in foundation review).

## Edge cases

- **Zero data:** every section has an `<EmptyState>` with a forward action.
- **Massive class (40+ students):** roster virtualizes at `>50` rows (not before — preserves search-by-scroll UX for typical classes).
- **Slow network:** save bar shows progress strip and "Saving…"; never blocks input — marks keep going into local state.
- **Stale data (teacher reopens a session a day later):** the page shows a banner "Reopened — this session was last edited yesterday at 14:02. Continue editing?" with "Continue" / "View only".
- **Offline:** simulated today; in real life IndexedDB queue. Save bar shows queue state; the page is usable.
- **Permission boundaries:**
  - *Substitute teacher:* same UI as primary teacher, but the header eyebrow reads "Substituting for {teacher}", and notes auto-attribute to "Sub: {name}".
  - *Co-teacher:* same write access, but the audit shows both names.
  - *Parent of multiple kids:* kid filter required; merged view is opt-in.
  - *Admin entering for an absent teacher:* unlocks the lock banner; an audit line is added.
- **Locked sessions (past end-of-day):** read-only with a "Request unlock" affordance.

## Open questions for visual-designer / tech-lead

1. **Cycle order on mobile tap.** Is `present → late → absent → excused → present` correct, or should we skip `excused` from the cycle and require the reason sheet to set it (because excused without reason is weird)?
2. **Mark-all-present default.** Should we prompt before applying it on a class >50 students, or never?
3. **Long-press timing.** 300ms is standard; tablets sometimes need 500ms. Confirm with visual-designer / accessibility tests.
4. **Patterns engine.** Where do "late 3 Mondays in a row" patterns get computed — client side or server? Tech-lead call.
5. **Real-time channel.** Polling vs websockets for Admin Live tab — out of scope here, but UX assumes ≤60s staleness.
6. **Parent-submitted notes routing.** Does it auto-notify the teacher, or only show in the teacher's attendance index? Product call.

---

Next: visual-designer for visuals, or tech-lead for data model.
