# UX — Assignments + MCQ Quizzes (end-to-end)

## Primary persona's job

- **Teacher** — author an MCQ quiz with confidence (preview before publishing), then read the class's understanding from the analytics afterwards. The composer should feel like writing a quiz on paper, not configuring a form. The analytics should answer one question: *which question did my class not get, and which kids should I check on.*
- **Student** — *take the quiz without surprises.* Know the rules before starting, see the clock without being threatened by it, answer one thing at a time, and learn from the review afterwards.
- **Parent** — read-only glance: did my kid attempt it, how did they do, was anything overridden by the teacher.
- **Admin** — same read-only as parent, but across the cohort with audit visibility.

## Screen inventory

### Teacher
- `/teacher/quizzes` — index of authored quizzes (draft · scheduled · live · closed), grouped by course. Shares the same shell as `/teacher/assignments` and is reachable from the same tab strip ("Assignments · Quizzes").
- `/teacher/quizzes/new` — **full-page** quiz composer (not a sheet — see decision below).
- `/teacher/quizzes/:quizId/edit` — same composer, hydrated.
- `/teacher/quizzes/:quizId` — detail view (overview + analytics tabs).
- *(dialog)* Publish confirmation.
- *(sheet)* Per-student override grade.

### Student
- `/student/quizzes/:quizId` — **pre-flight** screen (calm "are you ready").
- `/student/quizzes/:quizId/attempt` — **the quiz runner** (locked layout, no app chrome).
- `/student/quizzes/:quizId/result` — immediate score screen after submit.
- `/student/quizzes/:quizId/review` — full answer review (revisited anytime once released).

### Parent
- `/parent/quizzes` — list across all kids. Status pills only; no live taking.
- `/parent/quizzes/:quizId` — read of one kid's attempt(s) + score.

### Admin
- `/admin/quizzes` — table: quiz · teacher · course · attempts · class avg · status. Filter by date range, course, teacher.
- `/admin/quizzes/:quizId` — same analytics view the teacher sees, with override audit appended.

---

## Flow — five happy paths

**Teacher (compose → publish):**
`/teacher/quizzes` → `New quiz` → composer opens at *Meta* step → fill title, course, section(s), duration, attempts, late policy → *Questions* step → "Add question" → fill prompt, mark correct choice(s), assign points → drag to reorder → switch to *Preview* tab → see exactly what students will see → "Publish" → confirmation dialog (`This will be visible to 32 students immediately. Continue?`) → toast → back to `/teacher/quizzes` with the new quiz pinned at top in *Live*.

**Teacher (read analytics):**
After students finish → notification → `/teacher/quizzes/:id` → *Analytics* tab → score histogram → item analysis sorted by % wrong (the hardest question floats up) → optional: open per-student row → override grade in sheet → toast `Override saved · audit log entry created`.

**Student (take):**
`/student/quizzes/:id` (pre-flight) → read rules → check honor pledge → "Begin attempt" → runner loads → question 1 of 12 → tap a choice → "Next" → keep going → progress bar fills → at question 12 see "Review answers" → answer dots show any blank ones → "Submit" → confirmation modal → result screen → option to review.

**Student (resume):**
Got pulled away. Comes back to `/student/quizzes/:id` → pre-flight detects in-progress attempt → CTA changes to "Resume attempt (8 min remaining)" → runner restores at last-answered question + 1.

**Parent:**
`/parent/quizzes` → see "Aanya — Quadratics quiz · 22/25 · graded" → tap → read review (no answers to questions she got wrong unless teacher released them) → done.

---

## 1. Teacher — MCQ Quiz Composer

### Decision: a separate `QuizComposer`, full-page route — not a sheet, not an extension of `AssignmentComposer`

**Argument:** the current `AssignmentComposer` is a 304-line Sheet (`sm:max-w-lg`) for what is fundamentally a single-form metadata edit. Quiz authoring has a different *tempo*: a teacher writes 8–20 questions, drags to reorder, previews, and may iterate for 10+ minutes. That is deep work, not a quick form. Three reasons this can't live in the same sheet:

1. **Surface area.** A 512px sheet cannot host a question editor with prompt textarea, 2–6 choice rows, point input, and a *Preview* tab side by side. We would either truncate horribly or make the sheet wider until it stops being a sheet.
2. **Tempo mismatch.** Sheets imply "in and out fast" — they auto-close on outside click, they live above the app, they don't deserve a route. A quiz composer needs a stable URL (so a teacher can step away and come back), an autosave indicator, and room to breathe.
3. **Mental model.** Assignment ≠ Quiz. An assignment has a brief and a submission. A quiz has questions, choices, correctness, and a runner. Conflating them in one component would force every conditional ("if `kind === 'quiz'` show choices") and bloat past 250 lines fast.

**However**, the two share *meta* — title, course, section, due/schedule, attempts, late policy. We pull that into a shared sub-component `<AssignmentMetaFields />` (~80 lines) that both `AssignmentComposer` (sheet) and `QuizComposer` (page) consume. The composer page composes from this primitive.

### Frame
- **Route:** `/teacher/quizzes/new` and `/teacher/quizzes/:id/edit`.
- **Layout:** full-page, single column, max width `max-w-4xl mx-auto`. No app chrome changes — the standard topbar/sidebar stays, but a sticky **author bar** sits below the page heading.
- **Author bar (sticky):** left side = autosave indicator (`Saved 10:42` / `Saving…` / `Unsaved`); right side = `Preview` toggle, `Save draft`, `Publish`.

### Three logical sections, all on one page (not a wizard)
The composer is *not* a multi-step wizard. Teachers want to bounce between meta and questions and preview as they write — a wizard would force them to commit to meta before they've thought through the questions. Instead:

1. **Quiz meta** — top card.
2. **Questions** — middle, the bulk of the page.
3. **Preview** — toggled overlay, occupies the right 60% on `lg`+ as a split view; on `<lg` becomes a full-screen modal.

### Section 1: Quiz meta card
- **Frame:** single `<Card>` at top, `p-6 space-y-4`.
- **Fields (grid, 2 col on `md`+):**
  - Title (full row)
  - Course (Select) · Section(s) (multi-checkbox chips, like AssignmentComposer)
  - Duration (number, minutes) · Attempts allowed (1–3)
  - Schedule (datetime-local, optional — empty = available immediately) · Due/close-at (datetime-local)
  - Late policy (radio): `No late attempts` / `Accept late, scored` / `Accept late, zero-credit (review-only)`
  - Show results: radio — `Immediately after submit` / `After due date` / `Manually released by teacher`
  - Shuffle: switch — `Shuffle question order per student` / `Shuffle choices within each question` (two switches stacked)
- **Information hierarchy:** title is the largest text; everything else is `text-sm`. Course + section row is *second priority* because it determines who sees it. Late policy and shuffle are *tertiary* — they live below a `<Separator />`.

### Section 2: Questions editor
- **Frame:** ordered list of `<Card>` items, each a question. Below the list, a dashed `<button>` "+ Add question" full-width.
- **Per-question card layout** (`p-5`):

```
┌─────────────────────────────────────────────────────────────┐
│ [drag handle ⋮⋮] [#03] [Single ▾]              [points 5] [⋯]│
│                                                             │
│ Prompt                                                      │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ textarea …                                              │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Choices                                                     │
│ ◯  Choice A                                          [✕]    │
│ ◯  Choice B                                          [✕]    │
│ ●  Choice C  ← correct                               [✕]    │
│ ◯  Choice D                                          [✕]    │
│ + Add choice                                                │
└─────────────────────────────────────────────────────────────┘
```

- **Header row** (left → right): drag handle (`GripVertical` icon, cursor grab) · question number (font-mono `#03`) · type select (`Single` / `Multi`) · points input (right-aligned, `text-right tabular-nums`, width `60px`) · row menu (`⋯` → Duplicate / Delete).
- **Prompt:** `<textarea>` styled identically to AssignmentComposer's description field. Auto-grow with `min-h-[80px]`. Supports plain text only in v1 — no markdown, no math (callout: open question for math classes, see §6 open questions).
- **Choices:** rows of `[correctness-toggle] [choice-text-input] [✕]`. The correctness toggle is a custom radio (single) or checkbox (multi) — see §primitive proposal below. Min 2 choices, max 6. The `✕` is disabled when only 2 choices remain.
- **+ Add choice:** ghost button, left-aligned, only enabled if `choices.length < 6`.

### Drag to reorder
Use `@dnd-kit/sortable` (already used elsewhere or add). The drag handle is keyboard-accessible — focus the handle, press space, arrow up/down moves the item, space again drops. Live region announces `Question 3 moved to position 1.`

### Section 3: Preview
- **Frame on `lg`+:** split view triggered by clicking *Preview* in the author bar. The page becomes `grid grid-cols-[1fr_1fr]` with editor on left, student-eye preview on right. Both scroll independently.
- **Frame on `<lg`:** full-screen `<Dialog>` ("Preview as student"). Close to return.
- **Preview content:** an actual render of the quiz runner (see §4), starting at question 1. The previewer can navigate forward/back, see what an answered/unanswered state looks like. Submit is disabled in preview ("Preview only" pill).
- This sharing of the runner component is intentional — the composer's preview *is* the runner, fed by the in-memory draft.

### Publish flow
1. Click `Publish` on the author bar.
2. **Confirmation `<Dialog>`** with:
   - Title: `Publish "Quadratics check-in"?`
   - Body: a compact summary table — `12 questions · 60 points total · 25 students in 8B · available now · due Friday 16:00`. A second line with the irreversible bits: `Students can begin immediately. You can still edit the title, schedule, and late policy after publishing, but questions become locked once any student submits an attempt.`
   - Validation pre-check inside this dialog (red callout if violated): `Every question needs at least one correct answer.` / `Question 5 has no prompt.` Cannot proceed if invalid.
   - Buttons: `Cancel` (outline) · `Publish to 25 students` (teal).
3. On publish: toast `Quiz published · 25 students notified`, route to `/teacher/quizzes/:id`.

### Empty / loading / error states
- **Empty composer (new):** the meta card pre-filled with sensible defaults; questions list shows one empty question card already in the list and a friendly hint above the "+ Add question" button: `Start with one question. Drag to reorder later.`
- **Loading (editing existing):** skeleton on each card (Card with `animate-pulse` matching layout). No content shift.
- **Save errors:** toast `Couldn't save. We've kept your draft locally — try again.` The author bar shows `Save failed · retry` in `text-rose`. Local-storage backup as belt-and-braces.

### Keyboard model
- `Cmd+S` — save draft.
- `Cmd+Shift+P` — toggle preview.
- `Cmd+Enter` from any field — submit publish (opens confirmation, doesn't bypass it).
- Inside a question card: `Tab` walks through fields in DOM order. `Cmd+D` (when focus is in a question) — duplicate question. `Cmd+Backspace` — delete (with undo toast).
- Question reorder via keyboard as above.

### Mobile considerations
- Composer is desktop-first. On `<md` (phone) we still render the same page, but:
  - Drag is replaced by an `Up`/`Down` button pair on each question card header (touch targets ≥44px).
  - Preview becomes a sheet instead of split view.
  - The author bar collapses to a single overflow menu trigger + the *Publish* button.
- We don't try to make this a delightful mobile authoring experience — teachers compose at a laptop. Mobile is "I need to fix a typo on the bus" not "I need to write 20 questions on the bus".

### Accessibility
- The whole page has one `<h1>`: the quiz title (inline-editable). Sections use `<h2>`.
- Each question card uses `aria-labelledby` pointing to its prompt + a hidden span with the question number, so a screen-reader hears `Question 3, prompt: What is the discriminant of …`.
- Drag operations announce via a `aria-live="polite"` region: `Picked up question 3. Use arrow keys to move, space to drop.`
- Preview's *student-eye* rendering must remain accessible even in the preview frame — radio groups labeled, focus management identical to the runner.

---

## 2. Teacher — Quiz analytics view

### Frame
- **Route:** `/teacher/quizzes/:quizId` — same route as detail. Two top-level tabs: `Overview · Analytics`. Default tab = `Analytics` if there is at least one submitted attempt; otherwise `Overview`.
- **Layout:** full-page, single column. Re-uses `PageHeading` with the quiz title, eyebrow `Quiz`, and an actions slot (`Edit` · `Close quiz` · `Export CSV`).
- Below heading: a `<StatCard>` grid (4 across on `lg`, 2 on `md`, 1 on `sm`) mirroring `TeacherAssignmentDetail.tsx`:
  - **Attempts** — `24/25` · trend `1 missing`
  - **Class average** — `78%` · trend `B`
  - **Time spent (median)** — `34 min` of `60 min`
  - **Hardest question** — `Q7 · 32% correct` (clicking jumps to item analysis)

### Score distribution histogram
- **Card title:** `Score distribution`.
- **Visualization:** a horizontal bar grouping by score band (`0–20`, `21–40`, `41–60`, `61–80`, `81–100` — five buckets). Each band is a row with: band label · count · bar (CSS `bg-teal/30` with `bg-teal-deep` fill) · % of class.
- We deliberately do NOT use a chart library here in v1 — five HTML divs solves it, stays under the bundle budget, and survives `prefers-reduced-motion`.
- **Hover/focus a row:** tooltip with student names in that band (max 5, then `…and 3 more`).
- **Accessibility:** the histogram is wrapped in a `<figure>` with `<figcaption>` and a `<table class="sr-only">` containing the same data as rows for screen readers.

### Per-question item analysis
- **Card title:** `Item analysis`.
- **List, sorted by % correct ascending** (hardest first). Each row is a collapsible:

```
[#07] [↑ +12s avg] 32% correct                                 [▾]
 Q: Which of the following is a quadratic identity?
   A. ax + b = 0                       3 students (12%)
   B. ax² + bx + c = 0                 8 students (32%) ✓ correct
   C. ax³ + b = 0                     12 students (48%) ← popular wrong
   D. None of the above                2 students (8%)
```

- **Collapsed:** number · time-avg trend · % correct · expand chevron.
- **Expanded:** full prompt, every choice with count + %, the correct choice tagged, and the most-popular-wrong-choice flagged in `amber` to surface misconceptions. Below the choices, a small `class notes` text input for the teacher to write a follow-up note (saved on blur).
- **Why ascending difficulty:** the questions most kids missed are what need to be discussed in class tomorrow morning. Sorting hardest-first is the teacher's actual reading order.
- **Empty state for short/essay** (out of scope for v1 but design-wise we plan): a row that says `Question X is short-answer — review individual responses ›` linking to a per-question response feed.

### Per-student attempts table
- **Card title:** `Attempts`.
- **Layout:** a real `<Table>` (the existing primitive), sortable by Score, Time, Submitted-at.
- Columns: `Roll · Name (avatar) · Submitted · Time spent · Score · Letter · Actions`.
- Score and Letter columns get `tabular-nums`. Letter uses the `<Badge>` brand variants (sage/muted/rose by band).
- **Row click:** opens a sheet (`Per-student review sheet`) showing that student's question-by-question answers — what they picked, what was correct. From here the teacher can override the grade.

### Override grade (rare)
- **Trigger:** `Override` button in the per-student review sheet, or right-click the row → `Override grade`.
- **UI:** an inline section in the sheet — `Current: 18/25 → Override to [____] / 25` with a required `Reason` textarea (`Why are you overriding this score?`). The reason is mandatory because overrides go to an audit log.
- **Submit:** confirmation toast `Override saved · ${student.name} · 18 → 21 (reason: ambiguous wording on Q4)`. The student's row in the table gets a small `override` muted badge with a tooltip showing the reason.
- **Audit trail:** every override creates an immutable log entry visible to admin (`/admin/audit?topic=quiz-override`). Teacher sees the same data in the per-student sheet, in a `History` collapsible at the bottom.

### Keyboard / accessibility
- Sortable table headers are `<button>`s announcing `Sorted by Score, descending`.
- Item analysis collapsibles use `aria-expanded`.
- Override input is `aria-describedby` linked to the required-reason help text.

### Empty states
- Zero attempts so far: a calm `<EmptyState>` with `Send reminder to non-starters` action.
- Quiz scheduled (not yet open): a teal `<Badge>` `Scheduled for Fri 14:00`, dashboard cards show `—`, with a `Edit schedule` link.

---

## 3. Student — Quiz pre-flight

### Frame
- **Route:** `/student/quizzes/:quizId` — full-page, no app-chrome modification. The student is in the normal shell.
- **Layout:** single column, `max-w-2xl mx-auto`, `py-12`. Generous whitespace — this screen is meant to *slow the student down* before a high-pressure activity.
- **Density:** maximally spacious. This is the calm room outside the exam hall.

### Content order (top to bottom)
1. **Eyebrow:** `Quiz · Mathematics · Section 8B`.
2. **Title** (Fraunces, `text-4xl tracking-tight`): the quiz name.
3. **One-paragraph instructions block** (Fraunces 18px, muted): "12 questions. 60 minutes. You can move forward and back between questions. You have 1 of 2 attempts remaining."
4. **The Rules card** — a `<Card>` with four icon+text rows:
   - `Clock` — `60 minutes total · timer starts when you begin`
   - `ListChecks` — `12 questions · single & multi-select`
   - `RotateCcw` — `2 attempts allowed · 1 remaining`
   - `Save` — `Your answers save automatically · you can resume if disconnected`
5. **Honor pledge** — inline, NOT a separate page. A `<Checkbox>` with the pledge text inline: *"I understand this is my own work. I will not consult notes, the internet, or other students unless the teacher has stated this is open-book."* The Begin button is disabled until checked.
6. **Begin attempt** — full-width primary CTA (`variant="teal" size="lg"`). Disabled state is muted with the help text `Read and accept the honor pledge to begin.`

### Resume state
If the student has an in-progress attempt:
- The Rules card swaps the `Clock` row to: `8 min remaining of 60 · started 14:02`.
- The CTA changes from `Begin attempt` to `Resume attempt` (still teal).
- The pledge checkbox is hidden — already accepted on this attempt.

### Completed state (no attempts remaining)
- CTA replaced by a sage banner: `Submitted on Thu, May 17 · 22/25 (88%)`.
- Secondary button `Review answers ›` linking to `/student/quizzes/:id/review`.

### Empty / not-yet-available state
- Quiz scheduled in the future: rules card greys out the CTA, replaces with `Available Friday at 14:00 ·` countdown text. No timer, no urgency.

### Accessibility
- The honor pledge checkbox `<label>` wraps the full text so any tap on the paragraph toggles it.
- The CTA is the only `<button>` on the page outside the topbar — minimal cognitive load.
- `prefers-reduced-motion`: no entry animation (otherwise `animate-fade-in`).

### Mobile
- Identical layout — already a single column. Padding tightens to `px-4 py-8`.

---

## 4. Student — Take the quiz (the runner)

### Decision: one question per page

We pick **one-question-per-page** over all-on-one-page. Argument:

- **Cognitive load.** A 12-question MCQ list on one screen is 12 prompts × 4 choices = 48 things competing for attention. One-per-page focuses the student's eyes on exactly one decision at a time. This is the standardized-test pattern (the College Board, Khan Academy, Google Forms in "quiz mode") for a reason.
- **Mobile reality.** Kids will take this on phones. Stacking 12 questions vertically on a 360px viewport makes the timer scroll out of view, makes the progress bar meaningless, and rewards skimming over thinking.
- **Time pressure choreography.** With one question per page, the timer feels *steady* — same screen, one ticking number. With all-on-one-page, every scroll jiggles the layout and the timer.
- **Save granularity.** We autosave on choice-change, which is per-question. Per-page is the natural saving unit.

The cost is two: students can't see all 12 at a glance, and they need to navigate to compare. We mitigate both with a **Review screen** before submit (see below) that shows a compact dot grid of all questions + their answered/blank status, and lets them jump to any one.

### Frame
- **Route:** `/student/quizzes/:quizId/attempt`.
- **Layout:** full-page but **chrome-locked**: the topbar is replaced with a quiz-specific header (back-out goes through a confirmation), and the sidebar is hidden. This signals "you are inside an exam now." Container: `max-w-2xl mx-auto`.
- **Body density:** spacious, same rhythm as pre-flight. The point is to feel calm even under a timer.

### Header (sticky, top)
Three-column flex:
- **Left:** `Question 4 of 12` (font-mono `text-sm`).
- **Center:** thin progress bar (`<Progress>`) full-width of the header below the row. Filled segments = answered.
- **Right:** the timer, in the form `28:42` (Fraunces, `text-2xl tabular-nums`). Behind it, a subtle radial fill ring showing time remaining. The ring fills sage → amber (at 25% remaining) → rose (at 5% remaining). The number never flashes. We respect `prefers-reduced-motion` by removing the ring animation and showing only the static color tint.

### Body
- **Prompt** — Fraunces `text-xl tracking-tight`, ~24px. Sits on its own line, plenty of bottom margin.
- **Choices** — a vertical stack of choice rows. Each row:
  - `[control] Choice text`
  - Control is a custom radio (single) or checkbox (multi).
  - Full row is the click target with `<label>` wrapping it. Hover/focus state: `bg-muted/30`. Selected state: `bg-teal/10 border-teal-deep`.
  - Generous tap target: `py-3 px-4`, `min-h-[56px]`.
  - Choice text is `text-base` (16px), not 14px. We are asking a kid to read and decide. Larger is gentler.
- **Multi-select hint:** below the prompt, if `kind === 'multi'`, a muted line: `Choose all that apply.`

### Footer (sticky, bottom)
Three-column flex:
- **Left:** `Previous` button (ghost, left arrow). Disabled on Q1.
- **Center:** small muted text `Saved 14:08` (the autosave indicator).
- **Right:** `Next` button (teal, right arrow). On the last question, it becomes `Review answers` (teal).

### Save draft per question (auto)
- **Trigger:** on every choice change, `onChange` fires a debounced (400ms) save to local storage and (if online) to the server.
- **UX:** the centered footer text flips: `Saving…` → `Saved 14:08`. No spinner, no toast — the timestamp updates in place.
- **Offline:** indicator becomes `Saved locally · syncing` in muted color, then settles back when network returns. Submit is allowed offline; the result screen waits for connection.

### Navigation: Next / Prev
- `Next` and `Prev` are also bound to `→` / `←` arrow keys (only when no input is focused).
- Choice selection: `1`–`6` number keys pick the corresponding choice.
- `Space` toggles a focused choice.

### Progress indicator
- **Top header:** linear `<Progress>` reflecting *answered* questions out of total (not just *visited*). An answered question is one with at least one selection.
- **Color:** standard `bg-teal-deep`. No gamification (no streaks, no fireworks). Calm.

### Review answers screen (between last question and submit)
- **Layout:** same chrome, same container.
- **Heading:** `Review your answers.`
- **A compact dot-grid:** 12 cells (one per question), 6 across. Each cell shows the question number; filled teal if answered, outlined muted if blank, `Flag` icon if flagged. Hover/focus shows a popover preview of the question + the chosen answer. Click jumps back to that question.
- **Summary line below:** `12 of 12 answered · 0 blank · 2 flagged.` If any blanks: amber pill `2 questions blank — submit anyway?`
- **Submit button:** primary, full width on mobile, right-aligned on desktop. Opens confirmation.

### Submit confirmation
- **Frame:** `<Dialog>`.
- **Title:** `Submit your quiz?`
- **Body:** `12 of 12 answered. Once submitted, you can't change your answers. You have 1 attempt remaining after this one.` (Last sentence omitted if 0 attempts remain.)
- **Buttons:** `Keep working` (outline) · `Submit` (teal).
- **Time-out auto-submit:** when the timer hits 00:00, the submit fires automatically. A `<Dialog>` opens *before* doing so at `00:30` showing `30 seconds left — wrapping up.` non-blocking, auto-dismissing. At `00:00`, we submit whatever is there and route to result with a banner `Submitted at time limit.`

### Result screen
- **Route:** `/student/quizzes/:quizId/result` (lands here right after submit, before review).
- **Frame:** chrome restored (back in the normal app shell). Full-page, single column, `max-w-2xl mx-auto`.
- **Top:** big score banner (`<Card>` with `bg-paper`):
  - **Eyebrow:** `Submitted at 14:48 · 46 minutes used.`
  - **Big number:** `22/25` in Fraunces `text-5xl tabular-nums`.
  - **Letter + percent:** `B+ · 88%` in `text-lg` muted.
  - **One-sentence affirmation:** picked by band — `Strong work. You confidently handled all but a couple.` We do this in text, not emoji. The serif voice carries the warmth.
- **Per-question right/wrong breakdown:**
  - A list, one row per question.
  - Row format: `[Q01] [check-circle sage / x-circle rose] Question prompt (truncated). Your answer: B. Correct answer: B.`
  - If wrong, show both `Your answer: C` and `Correct answer: B` on separate lines with the colors carrying.
  - This block respects the quiz's *Show results* setting from the composer — if "After due date" or "Manually released", we show only the score and a muted line: `Per-question feedback will be released after Friday 16:00.`
- **Actions footer:** `Try again ·` (if attempts remain) · `Back to course`.

### Accessibility on the runner
- **Focus management:** on question change, focus moves to the prompt `<h2>` (`tabIndex={-1}`) and the screen reader announces `Question 4 of 12. ${prompt}`.
- **Live regions:**
  - Timer is in a `aria-live="polite"` region that re-announces only at meaningful boundaries (30 min remaining, 10, 5, 1, 30 seconds, 0) — not every second.
  - Save indicator: `aria-live="polite"` so SR users hear `Saved 14:08` after each change. Lightly debounced.
- **Color is never the only signal:**
  - Correct/wrong on the result page uses `CheckCircle2` and `XCircle` icons + label text + color.
  - Timer band changes are accompanied by an inline label (`25% remaining` / `5 minutes left`) and the color.
- **prefers-reduced-motion:** no progress-fill transitions, no timer ring animation, no fade-in on question change. Snap-cut instead.
- **Keyboard model summary:** `←/→` prev/next, `1–6` pick choice, `Space` toggle, `Enter` next, `Cmd+Enter` submit (with confirmation).
- **Mobile:** all the same; bigger tap targets. The sticky header collapses subtly on scroll (the progress bar slims from 4px → 2px) so the prompt has room.

### Edge cases
- **Tab switch / blur** — we don't lock; we don't proctor in v1. We do log it for the teacher to optionally see. A small muted text on result page: `Window was inactive for 2 min during the attempt.` Teacher analytics surfaces this too.
- **Disconnect mid-quiz** — local-first model; answers stay in IndexedDB. Banner: `Offline — your answers are saved on this device.` On reconnect: `Back online — synced.`
- **Multiple attempts** — each attempt is its own record. The review page lets the student pick which attempt to review (`Attempt 1 · 18/25` / `Attempt 2 · 22/25`). The score that counts is the higher (per `attemptScoring` policy in v2; v1 uses last attempt).

---

## 5. Student — Quiz review (after results released)

### Frame
- **Route:** `/student/quizzes/:quizId/review`.
- **Layout:** full-page, single column, `max-w-2xl mx-auto`. Container in the normal app shell.

### Score banner (top)
Same as result screen, but always visible at the top — `<Card>` with the big number, percent, letter. Adds an attempt switcher when there are multiple: `Attempt 1 · 18/25` `Attempt 2 · 22/25` (selected) — pill-style segmented buttons.

### Per-question review
- A vertical list of question cards.
- Each card shows:
  - **Header row:** `Q01` · sage/rose status pill (`Correct` / `Incorrect`) · points awarded (`5/5` or `0/5`).
  - **Prompt** (Fraunces, slightly smaller than runner: `text-lg`).
  - **Choices** — all of them, with three states visible:
    - `[●] Choice B  ← your answer · correct` (sage tint)
    - `[○] Choice C  · correct answer` (sage tint, muted because it's not what they picked)
    - `[●] Choice C  ← your answer · incorrect` (rose tint)
    - `[○] Choice A` (neutral)
  - **Explanation block** (if teacher has added one): a quote-style block with serif italic `“Squaring both sides can introduce solutions that don't satisfy the original equation…”` — Ms. Aishwarya.
- **No edit** — this is a read view. Disabled radios.

### Try again
- A sticky bottom CTA if attempts remain: `Try again (1 attempt left)` teal button. Confirms with: `Your new attempt will replace this one's score. Continue?` — wording depends on `attemptScoring` policy.
- If no attempts remain: replaced by `Back to course` outline button.

### Accessibility
- Choice rows for review use `aria-disabled="true"` and `<output>` semantics rather than `<input>` — the visual is radio-like, but it is *information*, not a control.
- The status pill uses both icon and text (sage check, rose cross).

---

## 6. Parent + Admin views (lightly sketched)

### Parent — `/parent/quizzes`
- **Frame:** full-page, very similar to `ParentAssignments.tsx`. Re-use the same shell.
- **PageHeading:** eyebrow `${kid.name} · quizzes`. If multi-kid, the kid switcher is the eyebrow.
- **Tabs:** `Upcoming · Submitted · Graded`. Counts in each tab.
- **Each card row:** `[title] [course] [date] · [score badge | not yet]`. No CTAs — parents can't take quizzes. Tap opens `/parent/quizzes/:quizId`.

### Parent — `/parent/quizzes/:quizId`
- Read-only mirror of the student's *Review* screen. Score banner at top, per-question breakdown below.
- Subject to the teacher's *Show results* setting — if results aren't released, the parent sees `Score will be released after the due date.` and no per-question detail.
- **No actions.** Optional ghost button: `Message ${teacher.name}` linking to `/parent/messages/new?to=${teacherId}&topic=quiz-${quizId}`.

### Admin — `/admin/quizzes`
- **Frame:** full-page dense table (admin density). The Bloomberg-ish density allowed by the design system.
- **Columns:** `Quiz · Teacher · Course · Section · Posted · Due · Attempts (count) · Class avg · Overrides · Status`.
- **Filters:** date range, course, teacher, status (draft/scheduled/live/closed). Saved filter chips.
- **Row click:** `/admin/quizzes/:quizId` — the teacher's analytics view, with one extra tab: `Audit` showing overrides + access log.

### Admin — accessibility
- Admin tables get keyboard nav (up/down arrows on rows, enter to open). `aria-rowcount` set since virtualization is on the table.

---

## Primitive proposal: single-select RadioGroup

The design system today ships `<Checkbox>` but no `<RadioGroup>`. We need single-select in two places:
1. The composer's per-choice correctness toggle (Single-answer mode).
2. The runner's choice selection (Single-answer mode).

### Recommendation
Add a thin `<RadioGroup>` primitive at `src/components/ui/radio-group.tsx`, wrapping Radix UI's `@radix-ui/react-radio-group` (it's already in the family with `Checkbox`). Reasons for a real primitive vs. "abuse Checkbox":

- Semantic correctness: screen readers should hear "radio group, 1 of 4". A faked checkbox group will not.
- Keyboard: arrow keys cycle within a radio group. Checkbox alternative would need custom keydown handlers everywhere.
- Visual: we can style a `<RadioGroupItem>` to match the existing `<Checkbox>` aesthetics (square edges of design system → small filled circle for radio). Same paper/ink palette. Same `ring-ring` on focus.

The primitive is ~60 lines including ref forwarding. Total cost: one new dependency (probably already pulled transitively) and one small file. Cheap, correct, future-proof.

If for some reason the tech-lead vetoes adding a primitive, the fallback is: use `<Checkbox>` visually but enforce single-select in state. The choice rows would render as checkbox-shaped — visually fine, but the screen reader experience suffers. Make the call.

---

## Component file plan (for the engineer)

All new files in `src/features/teacher/` and `src/features/student/`. Each must stay < 250 lines.

- `src/features/teacher/QuizComposer.tsx` — full-page composer container. Pulls in sub-components below.
- `src/features/teacher/QuizComposerMeta.tsx` — the meta card (title/course/section/duration/etc).
- `src/features/teacher/QuizComposerQuestionList.tsx` — the questions list + drag/drop wiring.
- `src/features/teacher/QuizQuestionEditor.tsx` — one question card (prompt + choices + correctness).
- `src/features/teacher/QuizComposerPreview.tsx` — preview pane; reuses `QuizRunner` in read-only mode.
- `src/features/teacher/TeacherQuizzes.tsx` — index page.
- `src/features/teacher/TeacherQuizDetail.tsx` — overview + analytics tabs container.
- `src/features/teacher/QuizScoreHistogram.tsx` — the five-bar histogram.
- `src/features/teacher/QuizItemAnalysis.tsx` — collapsible per-question list.
- `src/features/teacher/QuizAttemptsTable.tsx` — sortable attempts table.
- `src/features/teacher/QuizOverrideSheet.tsx` — override-grade sheet.
- `src/features/student/StudentQuizPreflight.tsx` — pre-flight page.
- `src/features/student/QuizRunner.tsx` — the chrome-locked runner page (this one might push close to 250 lines — split into `QuizRunnerHeader.tsx`, `QuizRunnerQuestion.tsx`, `QuizRunnerReview.tsx` if needed).
- `src/features/student/QuizSubmitDialog.tsx` — submit confirmation.
- `src/features/student/StudentQuizResult.tsx` — immediate result screen.
- `src/features/student/StudentQuizReview.tsx` — full review screen.
- `src/features/parent/ParentQuizzes.tsx` + `ParentQuizDetail.tsx`.
- `src/features/admin/AdminQuizzes.tsx` + `AdminQuizDetail.tsx`.
- `src/components/shared/AssignmentMetaFields.tsx` — shared meta fields between Assignment and Quiz composers.
- `src/components/ui/radio-group.tsx` — new primitive.

---

## Interaction patterns

- **Optimistic updates** — apply locally first, sync in background:
  - Composer field changes: optimistic save with a "Saved 14:08" indicator. Rollback on failure with a toast and undo of the field value.
  - Quiz answers: optimistic to IndexedDB + queue to network. Always considered saved locally.
  - Grade overrides: optimistic in UI; if server rejects, revert and toast.
- **Bulk actions** — none in v1; quizzes are individual. (Teacher might want "bulk close all overdue" later — out of scope.)
- **Realtime updates** — the teacher's *Analytics* tab subscribes to live submissions. New attempt → fade-in row + a `+1` blip on the Attempts stat card. Respect `prefers-reduced-motion` by snapping instead.
- **Undo affordances** — destructive deletes (question delete in composer, quiz close) all show toast with `Undo` button for 5 seconds. Hard delete only after the toast expires.

---

## Accessibility (apply to every screen)

- [x] Logical heading order — one `<h1>` per page; sections use `<h2>`; cards use `<h3>` only if needed.
- [x] Skip-to-content link in the app shell remains active even on the chrome-locked runner.
- [x] Keyboard reachable for all primary actions; the runner specifies its full keymap.
- [x] Focus visible — never remove the `ring`.
- [x] Live regions for save indicators, timer milestones, drag reorder, and post-submit results.
- [x] Form fields associated to labels; the quiz runner's choices have wrapping `<label>`.
- [x] Status communicated by icon + text, not color alone — correct/wrong, sage/amber/rose timer states, override badges.
- [x] `prefers-reduced-motion` respected everywhere; no flashing timer.

---

## Edge cases

- **Zero data** — empty composer pre-seeded with one blank question; empty analytics with `<EmptyState>`; empty parent list with friendly nudge.
- **Many records** — analytics table virtualized at 100+ attempts (rare for a class quiz, common for cohort/course tests). Item analysis collapsed by default if more than 20 questions.
- **Slow network** — every save is optimistic; runner is offline-first. Composer holds drafts in local storage as belt-and-braces.
- **Stale data** — if a student opens pre-flight for a quiz that has been edited after their attempt started, we DO NOT swap content under them mid-attempt. The attempt is sealed to the version the student began. The teacher sees an audit note `Edited after attempts began · Q5 prompt changed (locked for in-flight attempts)`.
- **Permission boundaries** — a co-teacher can edit a quiz but not delete attempts. A parent of multiple kids gets a kid-switcher on `/parent/quizzes`. A sub teacher can view and grade but not publish.
- **Quiz with no submissions yet** — analytics view shows the *Overview* tab by default. The Analytics tab is reachable but shows the empty state described above.

---

## Open questions for visual-designer / tech-lead

- **Math typesetting in question prompts.** Several teachers will want `x² + bx + c`. Do we ship KaTeX/MathJax in v1, or stay plain-text? Recommend plain-text v1 with a per-team feature flag for v1.5.
- **Image attachments on a question** (diagrams). Out of scope v1?
- **Question bank / reuse across quizzes.** Strongly desired by repeat teachers. Park for v2 — the data model in `src/mock/types.ts` already separates `QuizQuestion` from `Quiz.questionIds` which leaves room.
- **Anti-cheat (proctoring, tab-blur lock).** v1: log only, no blocking. v2: optional proctored mode (per-school setting).
- **Score releasing for partial credit on multi-select.** Today we'd score binary (all-or-nothing per question). Should multi-select be partial-credit? Recommend partial: `correct - incorrect` clamped at 0 per question. Confirm with the gradebook team.
- **RadioGroup primitive** — please confirm we can add `@radix-ui/react-radio-group` as a dep (or that it's already in the bundle from another Radix component).
- **The "Try again replaces score" wording** — confirm the policy with the gradebook team. Latest, best, average — three real options. The student-facing copy depends on it.

---

Next: visual-designer for visuals, or tech-lead for data model.
