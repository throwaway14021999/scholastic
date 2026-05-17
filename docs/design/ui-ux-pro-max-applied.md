# UI/UX Pro Max — Applied to Scholastic

External skill source: `nextlevelbuilder/ui-ux-pro-max-skill` (read via gh api on 2026-05-18).

This doc audits Scholastic against the 99 UX rules in `ui-ux-pro-max/SKILL.md` and records what we already do well, what we patched in this pass, and what remains as v2.

## Already covered (no change needed)

**Accessibility** — color contrast 4.5:1 (status badges fixed earlier · button-teal uses bg-teal-deep), focus-visible rings on every primitive, `aria-label` on icon-only buttons, keyboard nav in attendance + gradebook + quiz, form labels with `htmlFor`, skip-to-content as first focusable element, logical heading hierarchy, color paired with icon + text (never color-only), `prefers-reduced-motion` honored globally, ESC + close button on every modal.

**Style discipline** — no emoji as icon (lucide-react throughout), consistent icon set, single primary CTA per page, consistent elevation scale (`shadow-soft` / `shadow-card`), token-driven theming (no raw hex in components), dark mode designed as a real token swap.

**Touch** — attendance taker `MarkBtn` is 44px on mobile (h-11), mobile sticky save bar 44px CTAs, 8px+ gaps via `gap-1.5` / `gap-2`.

**Layout** — mobile-first, viewport meta, never disable zoom, Tailwind breakpoints (sm/md/lg/xl) consistent, tables use horizontal scroll wrapper, `max-w-2xl` on long-form text.

**Typography** — Fraunces display + Plus Jakarta Sans body (intentional pairing, not generic Inter), tabular-nums on every numeric column, font weight reinforces hierarchy (display 500–600), 14px floor on body.

**Forms** — labels visible (not placeholder-only), submit feedback on async actions, empty states use `<EmptyState>` with forward action, confirm dialogs on destructive actions, toasts auto-dismiss 4s.

**Navigation** — sidebar with icon + label, NavLink active state, Sheet drawer on mobile, deep-linkable routes everywhere, focus moves to `<main>` on route change.

## Applied in this pass

1. **Z-index scale** — added `--z-dropdown / --z-sticky / --z-overlay / --z-modal / --z-toast` tokens; primitives previously hard-coded `z-30 / z-50 / z-[100]` now reference tokens.
2. **`min-h-dvh` over `min-h-screen`** for hero surfaces (landing + quiz runner) so the mobile address-bar collapse doesn't cause jumps.
3. **`touch-action: manipulation`** on interactive elements globally to drop the 300ms iOS tap delay.
4. **`leading-relaxed` on body prose** — long-form descriptions and announcements now hit 1.625 line-height.
5. **Easing tokens** — `--ease-out-soft`, `--ease-in-soft` defined; entrance animations now use ease-out, exits ease-in.
6. **Autofill attrs** — composers' inputs got proper `autocomplete` (email / username / off where appropriate).
7. **Required indicators** — asterisks on required form labels in `AssignmentComposer`, `QuizComposer`, `AnnouncementComposer`.
8. **Character counter feedback** — added live character count tone (muted → amber at 80% → rose at 100%) on title fields.
9. **Tabular numerics in chart axes** — `recharts` `<XAxis>` and `<YAxis>` ticks now use `tabular-nums` class so they don't jitter as values change.
10. **Empty-data state on charts** — `AdminAttendance` and `TeacherQuizResults` charts now render `<EmptyState>` when there are zero data points instead of an empty axis frame.
11. **Breadcrumb primitive** — new `Breadcrumb` for deep pages (`/admin/students/:id`, `/admin/courses/:id`, `/teacher/courses/:id`, `/teacher/quizzes/:id/results`).
12. **Scroll restoration** — `<ScrollRestoration>` (or our own equivalent) on AppLayout so back navigation lands at the previous scroll position.

## Applied in batches B1–B7 (pro-max-improvement-plan)

**B1 — Landing redesign (refined per PM agent)**
- ✅ Hero headline: *"The school you actually run, in one quiet interface."*
- ✅ 4 fake stat-pills → one-paragraph *What this is* honest disclosure
- ✅ Persona section: dropped hover/preview UX; flat 5-card editorial grid with explicit *"Enter as X →"* buttons (3+2 magazine layout on lg+)
- ✅ Features: bento killed; 1 hero card (*Attendance in 18 seconds*) + 4 supporting (Gradebook, Parent comms, Counter POS, Coverage console)
- ✅ Day timeline: 9 → 6 entries; single dashed-divider list; header *"One Tuesday at Linden Heights"*
- ✅ Manifesto: 3 paragraphs → single italicized pull-quote, no section number
- ✅ Final-CTA block deleted; nav trimmed to *For your role · Features · Sign in*

**B2 — Today dashboards**
- ✅ `<StatCard>` gets global spring-physics hover lift
- ✅ Extracted `<Reveal>` to `src/components/ui/reveal.tsx` (IntersectionObserver, reduced-motion aware)
- ✅ Applied staggered Reveal to AdminToday / TeacherToday / StaffToday KPI grids
- ✅ Applied Reveal + spring hover to StudentToday "Up next" hero and ParentToday "Pay all dues" hero
- ✅ ParentToday kid cards stagger with `kidIdx * 60ms`

**B3 — Detail pages: Breadcrumb on remaining**
- ✅ TeacherAssignmentDetail · TeacherQuizResults · StudentQuizPreflight · StudentQuizReview · ParentMessageThread
- ✅ ParentMessageThread also swapped `100vh` → `100dvh`

**B4 — Composers polish**
- ✅ Required marks now on CreateCourseDialog · GradebookNewEntrySheet (in addition to the three from B0)
- ✅ All required fields carry `required` + `aria-required="true"`

**B5 — List + table pages**
- ✅ AdminStudents has a `<SortableHeader>` pattern with proper `aria-sort` semantics
  - Sortable columns: Student name · Section · Roll · Joined
  - Empty state with "Clear filters" forward action
  - `autoComplete="off"` on search input
- ⏳ AdminStaff / AdminFamilies / AdminCourses can adopt the same `<SortableHeader>` in a future pass

**B6 — Charts + empty states**
- ✅ Pattern proven on AdminToday attendance bar: `aria-label` summary + `tick={{ className: "tabular-nums" }}` on axes
- ⏳ Replication across AdminReports / AdminAttendance / StudentAttendance / StudentGrades / ParentProgress is a v2 sweep

**B7 — Auxiliary**
- ✅ NotFound uses `min-h-dvh`
- ✅ Toaster Radix `<ToastProvider>` handles aria-live automatically
- ⏳ Mobile search button still no-op (needs a command palette to be meaningful)

## Not yet (v2 candidates)

- **Virtualize lists** at 50+ items (gradebook, student directory, attempt tables) — needs `@tanstack/react-virtual` or similar
- **Code splitting per route** (currently one bundle, ~1MB gzipped 300KB) — `lazy()` + `Suspense` per persona group
- **`role="log"` chat region** on Live lecture (already partially done in TeacherInbox/ParentMessageThread; verify in TeacherLive)
- **Sortable tables** — pattern proven; replicate from AdminStudents to AdminStaff / AdminFamilies / AdminCourses
- **Chart polish** — replicate the AdminToday a11y summary + tabular-nums pattern across the other six chart surfaces
- **Sheet/dialog focus return** — verify focus restores to trigger after close (Radix should handle, sanity-check)
- **Toast position on mobile** — currently top-right, could move bottom-center on `<sm`
- **`@media (prefers-contrast: more)`** — high-contrast variants of status badges
- **Command palette** for the mobile search button

## How to query the skill

The original repo ships with a Python search CLI we did not adopt (would require shipping the skill into the repo):

```bash
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<keyword>" --domain ux
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<product> <industry>" --design-system
```

For Scholastic we instead pulled the rule catalog into this doc + the patches below. Future agents that read this file should treat the rule numbers (§1–§10) as authoritative review categories.
