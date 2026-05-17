# Pro Max Improvement Plan

Roadmap for raising every surface in Scholastic to the UI/UX Pro Max bar. References:
- `nextlevelbuilder/ui-ux-pro-max-skill` (skill content cached at `docs/design/ui-ux-pro-max-applied.md`)
- `frontend-design` (Anthropic) — editorial-scholarly direction
- Canvas-design-system "Concrete Poetry" + "Analog Meditation" philosophies
- Our own design-system skill (`.claude/skills/design-system/SKILL.md`)

## Phase 0 — Foundations (done)

✅ Z-index token scale · easing tokens · `touch-action: manipulation` · `line-height: 1.55` body / 1.6 prose · `min-h-dvh` swap · `<Breadcrumb>` primitive applied to 3 deep pages · `ScrollRestoration` in `AppLayout` · `<RequiredMark>` on critical composers · titled character counters with tone change.

## Phase 1 — Landing redesign (next-gen)

**Why first** — the landing is the only page non-users see. Highest single-page impact.

Inputs:
- Concrete Poetry: monumental headline + tiny labels, brutalist spatial divisions
- Analog Meditation: paper grain, breathing room, whispered typography
- Bento grid for feature reveal (10–12 cards, mixed sizes)
- Persona preview that updates as you focus a persona card
- Scroll-staggered entrance animations (40–60ms cascade)

Sections (final composition):
1. Header (slim — brand + nav + sign-in)
2. Hero — eyebrow + monumental serif headline + tagline + dual CTA + stat pills
3. Animated persona switcher with **live preview mock** of that persona's Today screen on the right
4. Bento grid: 12 features in 6-column layout with mixed-size cards (1×1, 2×1, 1×2, 2×2)
5. "A typical day at Linden Heights" — horizontal timeline showing 7am → 6pm with which persona does what
6. Manifesto (refined — typeset like an essay)
7. Final CTA with "switch persona" recap
8. Footer

Technical:
- Use IntersectionObserver-driven `data-revealed` attribute + CSS animation for stagger
- Persona preview is hand-built mini-component (not iframe of the actual page) — small, controlled, fast
- All animations respect `prefers-reduced-motion`

## Phase 2 — Today dashboards (5 personas)

Apply consistently to AdminToday · TeacherToday · StudentToday · ParentToday · StaffToday:

1. **Hero card** — narrative-first treatment with `wash-teal` (already done for admin); apply same to others
2. **Stat grid** — uniform 4-up on lg+, 2-up on sm; never break to 1-up except on very small viewports
3. **"Today" rhythm** — every dashboard ends with a single forward action (e.g. "Open coverage console")
4. **Scroll-stagger** entrance animation on cards (50ms cascade)
5. **Spring physics** hover on KPI cards (subtle `transform: translateY(-1px)` with `ease-spring`)

## Phase 3 — Detail pages (Breadcrumb + hierarchy)

Apply Breadcrumb to remaining detail pages:
- ✅ AdminStudentDetail, AdminCourseDetail, TeacherCourseEditor (done)
- ⏳ TeacherAssignmentDetail
- ⏳ TeacherQuizResults
- ⏳ StudentQuizPreflight / Review
- ⏳ ParentMessageThread

Standardize header rhythm: Breadcrumb → optional eyebrow → display title → description → actions row.

## Phase 4 — List + table pages

Pages: AdminStudents · AdminStaff · AdminFamilies · TeacherAssignments · TeacherQuizzes · StudentQuizzes · StaffLibrary · AdminCourses

Improvements:
- **Sortable headers** with `aria-sort` on Admin Students + Staff + Families (UX Pro Max §10 `sortable-table`)
- **Sticky-row** highlight on hover
- **Bulk-select** affordance reserved (not built yet, design pattern)
- **Empty states** — every list has `<EmptyState>` with forward action
- **Mobile collapse** — tables that overflow horizontally get card-style rendering on `<sm`
- **Skeleton** while data loads (not all lists have this)

## Phase 5 — Composers (forms)

Pages: AnnouncementComposer · AssignmentComposer · QuizComposer · LibraryIssueDialog · FeeCollectSheet · SubmitAssignmentDialog · GiveKudoDialog · ExplainAbsenceSheet · GradebookNewEntrySheet · CreateCourseDialog

Apply:
- ✅ Required field indicators (done for 3 major composers)
- ⏳ All other composers get `<RequiredMark>` on required fields
- ⏳ Inline validation feedback (blur-only, not keystroke; UX Pro Max §8 `inline-validation`)
- ⏳ Error summary at top for multi-field errors (`role="alert"` + anchor links)
- ⏳ `autoComplete` attrs on email/phone/name fields
- ⏳ Field grouping with `<fieldset>` where logically related (e.g. "Schedule" group in AnnouncementComposer)
- ⏳ `aria-describedby` linking inputs to helper text + character counters

## Phase 6 — Charts + empty states

Pages: AdminToday, AdminReports, AdminAttendance, AdminQuizzes, StudentAttendance, StudentGrades, TeacherQuizResults

- ⏳ Empty data state on every chart (`<EmptyState>` when no data points)
- ⏳ `tabular-nums` on every chart axis tick (recharts `XAxis tick`)
- ⏳ Color-blind pattern fallback for pie slices (cross-hatch / dots) — only on pie charts where applicable
- ⏳ Loading skeletons replacing empty axis frame during fetch
- ⏳ `aria-label` summary on each chart container ("Attendance trend — 92% last 14 days")
- ⏳ Direct labels on small datasets (≤5 points) — reduce tooltip dependency
- ⏳ Keyboard-reachable points (tab through, Enter opens tooltip)

## Phase 7 — Auxiliary

- Settings → consistent toggle row pattern + grouped sections
- NotFound → keep, maybe add humour back to it
- Toaster → verify `aria-live="polite"` is actually emitted by Radix
- Topbar → mobile search button currently a no-op; either wire a basic command palette or hide

## Execution order (batches)

| Batch | Pages | Why |
|---|---|---|
| **B1** | Landing redesign | Highest single-screen visual impact |
| **B2** | 5 Today dashboards | Most-visited; sets the "feel" of every persona |
| **B3** | Detail pages + Breadcrumb on remaining 5 | Consistency across deep pages |
| **B4** | Composers — required marks + inline validation on remaining 7 | Forms feel solid |
| **B5** | List pages — sortable, skeletons, mobile cards | Heavy admin/teacher usage |
| **B6** | Charts — empty states, a11y summaries | Lift data visualization quality |
| **B7** | Auxiliary polish | Final pass |

Each batch should leave the build clean and lint-passing.

## Definition of done per page

For any page touched:
- [ ] Mobile (`<sm`) tested mentally — no horizontal scroll, tap targets ≥ 44px
- [ ] Tablet (`md`) tested — 2-up grids work
- [ ] Desktop (`lg+`) tested — content max-width sane
- [ ] Loading state present
- [ ] Empty state present where applicable
- [ ] Error state surfaced (toast or inline)
- [ ] Keyboard reachable for primary actions
- [ ] Focus visible (no `outline:none` without ring)
- [ ] No emoji as UI affordance (lucide only)
- [ ] Numeric columns use `tabular-nums`
- [ ] `prefers-reduced-motion` respected
- [ ] Heading order logical (h1 → h2 → h3, no skips)

## v2 deferred

- Virtualize lists at 50+ items
- Route-level code splitting (`React.lazy`)
- Sortable tables with `aria-sort`
- Spring physics on hero card hovers (token in place, application pending)
- High-contrast `@media (prefers-contrast: more)` variants
- A11y review pass + lighthouse audit
