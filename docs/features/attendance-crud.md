# Attendance — CRUD spec (all four personas)

**Pillar:** Attend
**Primary persona(s):** Teacher (author), Student / Parent (consumer), Admin (oversight + audit)
**Status:** designed (existing UI shipped for take-attendance + viewers; this spec extends the surface area)
**Companion screens already built:**
- `src/features/teacher/TeacherAttendance.tsx` — list of today's classes
- `src/features/teacher/TeacherAttendanceSession.tsx` — take-attendance (P/A/L/E keyboard, undo, save, offline, sticky save bar)
- `src/features/student/StudentAttendance.tsx` — monthly calendar
- `src/features/parent/ParentAttendance.tsx` — monthly calendar
- `src/features/admin/AdminAttendance.tsx` — trend / by-section / at-risk tabs

---

## 0. North star

Attendance is the single screen every teacher touches every period, every day. If it costs more than **10 seconds for a class of 28**, the rest of the product loses trust. The spec below is opinionated about that constraint: the **fast path is one tap**, the **exception path is two**, and every other shape (notes, reasons, parent explanations, bulk events, late upgrades, corrections) hangs off those two paths without slowing them down.

Three principles run through the whole spec:

1. **Exception-first.** Default everyone present; mark only what's not. No teacher should ever tap 28 green buttons in a row.
2. **Tell-once, propagate-everywhere.** A homeroom absence flows to every subject teacher that day automatically. A parent's "Aarav has fever" note becomes the reason on every period it touches. A field-trip event marks the whole class excused across all periods at once.
3. **Privacy by default, reveal by purpose.** Reasons are sensitive (medical, family, mental health). Teachers see the *fact* of absence and a coarse category; the *narrative reason* is admin/counselor-visible unless the parent shares it explicitly.

---

## 1. Data model (just enough to make the CRUD concrete)

```
AttendanceRecord {
  id
  classSessionId           // the period this belongs to
  studentId
  status                   // present | absent | late | excused | left_early | unmarked
  minutesLate?             // when status = late
  leftAt?                  // when status = left_early
  reasonCode?              // sick | family | medical | traffic | school_event | religious
                           // | bereavement | mental_health | unexplained
  reasonNote?              // free text, ≤ 280 chars, visibility-gated
  reasonVisibility         // teacher | homeroom_only | admin_only  (default admin_only for medical/mental_health)
  source                   // teacher_mark | substitute_mark | parent_explanation
                           //   | bulk_event | carry_over | admin_correction | system_default
  carriedFromPeriodId?     // when this record was auto-inherited
  attachments[]            // doctor's note image, leave letter, etc. (parent-uploaded)
  markedBy                 // userId (teacher, sub, admin, parent, system)
  markedAt                 // timestamp
  history[]                // append-only audit trail (see §4)
  state                    // draft | submitted | locked | flagged_for_review
  softDeletedAt?           // see §5
}

ClassSession { id, sectionId, subjectId, teacherId, substituteTeacherId?, start, end, room, eventOverride? }
SchoolDayEvent { id, scope, sectionIds[], date, reasonCode, autoStatus, createdBy }   // §3.5 bulk
ExplanationRequest { id, studentId, date, sentBy: admin|teacher|system, sentAt, claimedBy?, resolvedAt? }
```

A `ClassSession` is the unit of CRUD. The list `(sessionId, studentId)` is the unique key for an `AttendanceRecord`. A record is never *missing*; it is either `unmarked` (no decision yet) or one of the five terminal states. This matters: the admin dashboard can always distinguish "teacher hasn't taken attendance yet" from "teacher took it and Aarav was present."

---

## 2. CREATE — the teacher taking attendance

### 2.1 Fast path (the one we optimize for)

The teacher walks into Room 204 at 10:09 for a 10:10 period. They open the app. The "Now" session is already at the top, pre-selected. They tap one button:

> **Mark all present** — every unmarked student becomes `present`, source `teacher_mark`.

If everyone really is present, that is the whole interaction. Two taps from app-open to saved: open Now session, tap "Mark all present", auto-save fires after 800ms idle. The sticky save bar (already built) confirms.

**This is the modal interaction.** 80%+ of periods on a normal day are "everyone showed up" — we will not make the teacher work harder than that for the common case.

### 2.2 Exception path (one tap per exception)

When most students are present but two are not, the teacher uses the existing P/A/L/E keyboard or tap pattern, but the *opening default* is the "Mark all present" pre-fill:

1. App opens to Now session, all students show as `tentatively-present` (a faint sage tint, unsaved).
2. Teacher taps the two students who are absent and chooses Absent (or A on keyboard).
3. The remaining 26 stay `tentatively-present`. Save commits them as `present`.

This shaves the current flow from "tap 26 students to mark them present" down to "tap 2 students to mark them absent". The roster screen already supports this; we add the tentative-present default in §6 acceptance criteria.

### 2.3 Late-arrival upgrade (the 12-minute walk-in)

A student walks in 12 minutes late. The teacher already marked them absent. The teacher needs to upgrade the record without rebuilding the whole class.

**Designed interaction** — a "Late arrivals" affordance that lives on the session screen even after save:

- Single search-or-roll-number field. Teacher types "Aarav" or "17", picks a result.
- One-tap **Mark late** opens a small popover with a pre-filled `minutesLate` (auto-computed from `now() - session.start`, editable as 5 / 10 / 15 / "type a number") and an optional reason chip row (Traffic · Doctor · Bus late · Other).
- Save = patch the existing record (absent → late), `minutesLate = 12`, `reasonCode` if picked, `source = teacher_mark`, append to `history`.

This must be reachable for the entire period and 30 minutes after — i.e., until the session locks (§4.3). After lock, late-arrival upgrades become an "edit past attendance" flow (§4) but with the same one-popover shape.

### 2.4 Left-early flow (the dismissed-at-14:30 case)

Mirror of late arrival. A student leaves before the bell.

- From the roster row, "More" → **Left early** → popover with `leftAt` (default `now()`) and a 280-char note (e.g., "left 14:30 with parent permission, dentist").
- Status becomes `left_early` (not `absent`). The marking counts the student as *present for the start*, *absent for the tail*. Useful for compliance reports that care about partial-day attendance.

### 2.5 Notes per student

The note field is part of every record, not a separate object. It supports:

- A short free-text note (≤280 chars).
- A reason code chip (selectable in the same popover).
- Optional attachment (parent-uploaded doctor's note, in the parent flow §3.4).

**Note visibility defaults:** notes added by a *teacher* are visible to that teacher, the homeroom teacher, and admin. Notes added by a *parent* are visible to admin + homeroom only, **not** to subject teachers, unless the parent ticks "share with all teachers" or the reason is operational (e.g., "traffic"). See §7 privacy.

### 2.6 Reason codes (closed list, with "other" escape)

Closed list keeps the analytics tractable and the chip row scannable:

- `sick` — illness
- `medical` — doctor / dentist / therapy appointment
- `family` — family event, bereavement falls under here unless we add `bereavement` separately
- `traffic` — bus / transport delay
- `school_event` — sports meet, field trip, choir, debate
- `religious` — observance
- `mental_health` — counselor-visible only
- `unexplained` — system default when no reason supplied within 48h

A free-text note can attach to any reason code and is the place for the actually-useful detail ("dentist at 11, will return for period 5").

### 2.7 Carry-over from previous period (homeroom → subject)

When the homeroom teacher marks Aarav absent in period 1, every subsequent period for Aarav that day pre-fills as `absent` with `source = carry_over`, `carriedFromPeriodId = period1.id`, and visually marked with a faint chain icon in the subject teacher's roster.

The subject teacher can override (e.g., Aarav showed up at lunch) — the chain icon goes away, `source` becomes `teacher_mark`, the history records the override. If the homeroom teacher *changes* their mark later (Aarav is actually here), carry-overs **do not auto-rewrite** subject-teacher marks; we ping the subject teachers with a polite "Homeroom updated Aarav to present — review your period 3 mark?" rather than silently mutate.

This is the single highest-leverage CRUD optimization in the whole system. Most teacher-time on attendance is currently spent re-entering the homeroom decision into every subsequent period.

### 2.8 Bulk "whole-class event" (field trip = everyone excused)

A field-trip authoring flow lives on the admin and homeroom-teacher surfaces (`/admin/calendar/event/new` or `/teacher/sections/:id/event`). It creates a `SchoolDayEvent`:

- Scope: section(s) or roster of students
- Date / time range (whole-day or specific periods)
- Reason code (`school_event`)
- `autoStatus`: `excused` (default for trips) or `present` (default for in-school events where the student is technically in attendance)

On save, the event fans out into the affected `AttendanceRecord`s with `source = bulk_event` and a banner on every affected session: **"24 students on Field Trip — Pune Heritage Walk. Marks pre-filled excused. You can override per student."** Teachers can still mark someone absent (the kid who didn't show up for the trip bus).

### 2.9 Substitute teacher CRUD

When a teacher is out and `substituteTeacherId` is set on a session:

- The sub gets the same Take-Attendance screen with a magenta "Substitute coverage" banner.
- Marks land with `source = substitute_mark` and `markedBy = subUserId`.
- The returning teacher sees a diff on the session list ("3 marks made by Mr. Patel — review") and can countersign or override. Sub marks are valid immediately; review is courtesy, not gating.

If no sub is assigned and the session is unclaimed past its start time, the session enters `unmarked` state and shows in admin's morning brief as an **open gap** with a "claim and mark" button for any teacher.

### 2.10 Sub-period attendance (the rare but real case)

Most periods are atomic. Some (90-minute double periods, exam blocks) need mid-period attendance because students leave for a counselor visit or arrive from a delayed bus.

- A session can be split into segments via "Split session" in the more-menu. Default off; rare opt-in.
- Each segment is its own row with the same CRUD surface.
- The aggregate status on the parent's view is computed: `present` if all segments present, `partial` if some excused / left_early, `absent` if no segments present.

**Out of scope v1** if it complicates the fast path. Default behavior is one-status-per-session.

### 2.11 Multi-period absences ("sick all day")

A parent calls at 7am: "Aarav has a fever, he won't be in." Admin or the parent themselves (via §3.4) opens **Whole-day absence**:

- Picks date or range of dates, reason code, optional note + attachment.
- System fans out to every session that day for that student: status `absent`, `reasonCode = sick`, `source = parent_explanation` (or `admin_correction` if entered by admin).
- Subject teachers still see Aarav with the chain icon; they don't need to do anything.
- If the parent submits this *before* the school day starts, no teacher ever has to mark Aarav at all.

### 2.12 Offline-first creation

Already implemented in the existing UI. Reiterating the contract because it interacts with everything else:

- Marks made offline are queued locally with a temporary client ID.
- On reconnect, queued marks merge into the canonical store. Conflicts (same record edited by two devices) prefer the *later* `markedAt` and append both to history.
- Offline marks count for the local count tiles immediately. The sticky save bar shows "queued · 3" instead of "saved" so the teacher knows.

---

## 3. READ — viewing attendance by persona

### 3.1 Student (consumer)

**Today** — surfaced on the student's home dashboard, *not* on the attendance screen. A single line: "You're present in 4 of 4 periods so far." If late or absent, a softer phrasing: "You were marked late for period 2 — 8 min, traffic." Click → drills into that session's record.

**This week / This month** — the existing calendar view (`StudentAttendance.tsx`). Add per-day drilldown popover: tap a day → list of periods, status badge per period, reason if visible to the student, teacher name. Students should be able to see *their own* reasons fully (we don't gate a student from their own medical record).

**Patterns** — a quiet "your attendance trend" sparkline at the top of the month calendar, with one line of editorial copy:

- "92% this term — steady"
- "78% this term — three weeks of unexplained absences. Talk to your homeroom teacher?" (only shown if the student is at-risk in §3.4's terms)

**No public ranking.** A student never sees how their attendance compares to classmates. The student's only comparison is themselves over time.

### 3.2 Parent (consumer)

**Today card on parent home** — per-child slice. "Aarav · present so far · 4/4 periods." If absent: "Aarav · absent today · reason unexplained · [Explain](#)". The "Explain" link opens the parent explanation flow (§3.4).

**Week + month** — the existing `ParentAttendance.tsx` calendar. Filterable per child via the same per-child chip filter the parent uses everywhere.

**Per-session drilldown** — tap a day → list of periods with status + reason + teacher. If a teacher has flagged the day with a note ("seemed unwell after lunch"), the parent sees that note (homeroom-flagged notes are parent-visible by design — the whole point is to be told).

**Patterns** — the parent sees the same per-child rolling trend the admin sees for their kid, plus an *editorial* call-out when meaningful: "Diya has been late 4 times in 10 days, all after 8:15am. Bus delay?" rather than a raw red number.

**Tone discipline.** Real-time absence pushes are reserved for absences and *unexpected* lates. Daily attendance summaries land in the Friday-evening calm digest (per `parent.md`'s top 5 features), not as a push per period.

### 3.3 Teacher (consumer of their own students' history)

A teacher viewing the *roster* of a section gets a per-student attendance column with the rate this term + a small spark. Clicking opens the student's session-by-session record for that subject only.

Subject teachers cannot see the student's attendance in *other* subjects unless they are the homeroom teacher. Homeroom teachers see the full-day picture for their section.

### 3.4 Admin (oversight)

The admin's `AdminAttendance.tsx` covers real-time, historical, and section drilldown via the three tabs. We extend each:

**Real-time (the "Today" pulse, on the admin morning brief, not this screen):**
- Headline: "92.4% present right now · 14 unmarked sessions · 4 unexplained absences"
- A list of **unmarked sessions** (period started >15 min ago, no marks saved) with quick "ping teacher" or "claim and cover" actions.
- A list of **unexplained absences today** — students absent without a reason after 11am — admin can send `ExplanationRequest`s in bulk (§3.4 below).

**Historical (the Trend tab):**
- 14-day school-wide rate (already built).
- Add filters: by grade, by section, by reason code (so the admin can see "how much of last month's dip was illness?").
- Editorial caption underneath the chart, generated from the data: "Attendance dipped 4 pts the week of Oct 14 — driven by a Grade 6 viral fever wave (38 students out, all `sick`)."

**By-section drilldown (the Sections tab):**
- The bar chart we have, plus a click into a section → list of students with their rate + reason-code histogram (sick vs unexplained vs school_event).
- Highlights *unexplained* as the only color-coded warning. Sick + school_event are presence-of-life, not red flags.

**At-risk list (the existing Counselor's Quiet List):**
- Already explicitly framed as a heads-up, not a punishment. Keep that framing.
- Add a one-click **"Send explanation request"** that fires an `ExplanationRequest` to the parent: "We noticed Aarav has had 4 absences in 10 days. Is everything OK? — [Add a note]"
- Add a one-click **"Quiet flag to counselor"** that creates a counselor task without notifying the family.

### 3.5 Per-session drilldown (universal)

Any persona that can see a session record gets the same canonical session detail:
- Section / subject / teacher / date+time / room
- Roster with every student's status, reason code (visibility-gated), note (visibility-gated)
- History tape: who marked, when, what changed
- Linked event banner if part of a `SchoolDayEvent`

Admin gets edit affordances; teacher gets edit affordances for their own past sessions within the unlock window; student/parent are read-only.

---

## 4. UPDATE — editing past attendance

### 4.1 What can be edited, by whom, when

| Editor | Within current period | After period ends, same day | Next 7 days | After 7 days |
|---|---|---|---|---|
| Teacher (own session) | full edit | full edit | edit with reason-for-edit | request admin correction |
| Substitute (their own marks) | full edit | until end of day | request admin correction | request admin correction |
| Homeroom teacher (own section, any subject) | view-only | view-only | request admin correction | request admin correction |
| Admin | full edit | full edit | full edit | full edit |
| Parent | — | submit *explanation* (does not flip status by itself) | submit explanation | submit explanation |
| Student | — | — | — | — |

The "lock at 7 days" rule mirrors how most schools' compliance reports close weekly. Admin can always edit, but every admin edit produces a row in `sensitive-actions-audit-log.md`'s ledger (cross-reference: that audit log already exists in `docs/features/`).

### 4.2 Every edit appends to history

The `history[]` on each record is append-only. Each entry:
```
{ at, by, fromStatus, toStatus, fromReason, toReason, justification?, source }
```

The session detail screen shows the history as a tape under the roster:

> 10:14 · *Ms. Menon* marked Aarav **absent**
> 11:02 · *Mr. Patel (sub)* changed Aarav to **late** (12 min) — "walked in at 10:22"
> 14:30 · *Priya (parent)* explained reason: **traffic** — "bus delay on Karve Rd"

This tape is the audit trail. Every persona who can see the session can see the tape (with the same reason-visibility gates).

### 4.3 Locking semantics

- A session **locks soft** at the end of the school day for teachers other than admin.
- It **locks hard** after 7 days; only admin can edit, and the edit requires a one-line justification that lands in the sensitive-actions audit log.
- A locked record still accepts **parent explanations** (which add reason/note without changing status) and **admin corrections** (which can change status).

### 4.4 Parent "explain absence" flow

The single most-anticipated update path. Two entry points:

1. **Pre-absence** (parent knows ahead): from parent home → "Won't be in" → pick child(ren), date(s), reason, note, optional attachment → submits. This creates `AttendanceRecord`s with `source = parent_explanation`, status `absent`, `reasonCode` set, *before any teacher marks anything*. Teachers see Aarav as already explained when they open the session.

2. **Post-absence** (school marked Aarav absent, parent wants to explain): from the parent's today card or from a system-sent `ExplanationRequest` → tap "Explain" on the absent day → pick reason, note, attachment → submits. This patches the existing record's `reasonCode`, `reasonNote`, `attachments`. Status does *not* change automatically. If the parent's reason is `medical` or `family`, the visibility flips to `homeroom_only` (sensitive). If it's `traffic`, visibility goes to `teacher` (operational, useful to all).

3. **Auto-status promotion rules.** When a parent explanation lands on a record currently marked `absent` with `reasonCode = unexplained`, the status auto-flips to `excused` if the reason is one of `medical`, `bereavement`, `school_event`, `religious`. Otherwise (`sick`, `family`, `traffic`, `mental_health`) it stays `absent` but with the reason attached — these reasons explain absence but don't legally count as excused under most board rules.

4. **Disputed cases.** If the parent explanation contradicts the teacher's mark ("he was present in period 3, you've marked him absent"), the parent picks "Dispute this mark" — that flags the record as `flagged_for_review` and creates an admin task. Admin sees who was right and decides.

### 4.5 Co-parent and caregiver

Either parent can submit an explanation. Both see the resolution. The history shows which parent submitted. A caregiver (grandparent, pickup adult) has read-only access to attendance and **cannot** submit explanations — parents only.

---

## 5. DELETE — when records can be removed

### 5.1 Default: soft-delete, never hard

A record can be soft-deleted only by admin. It sets `softDeletedAt` + `softDeletedBy` and removes the record from analytics, exports, and the parent/student views. The record stays in the database for audit + recovery.

### 5.2 When is soft-delete appropriate

- A session was created in error (wrong date, wrong section, duplicate).
- A student was double-counted because they transferred mid-term and the old section was kept.
- A test session created by an admin during onboarding.

### 5.3 What soft-delete is *not* for

- Correcting a wrong mark — use UPDATE, which preserves history.
- Removing an embarrassing absence — never, this is a compliance record.
- "Cleaning up" — never. A clean dataset is one with history, not one with deletions.

### 5.4 Hard delete

Hard-delete is reserved for two cases and both are admin-only via a separate "Data retention" tool, not the attendance screen:

1. Privacy compliance (a student requests data deletion after leaving the school, per local data law).
2. End-of-retention sweep (records older than the school's retention policy, typically 7 years).

Hard-delete creates a tombstone row in the sensitive-actions audit log naming the record ID, deleter, justification, and timestamp.

### 5.5 Session deletion (vs. record deletion)

If a session itself is deleted (cancelled class, scheduling error), the cascade is: soft-delete the session, and all its `AttendanceRecord`s soft-delete with it. The parent/student view shows the day as "no class that period" rather than as absences.

---

## 6. Key user stories

- As a **teacher**, I want to open the current period and tap "all present" in two taps, so I'm done with a 28-kid class in under 10 seconds when it's a normal day.
- As a **teacher**, I want absent students from homeroom to pre-fill in my subject roster, so I'm not re-entering the same decision four times.
- As a **teacher**, I want to upgrade an absent student to late after they walk in, without rebuilding the rest of the class.
- As a **teacher**, I want notes I write to be visible to the right people only — not blasted to the parent automatically.
- As a **substitute teacher**, I want to take attendance even without setup, with my marks clearly attributed to me.
- As a **homeroom teacher**, I want to mark a field trip once and have it apply to every period for those students.
- As a **student**, I want to see my own attendance, including reasons, without seeing anyone else's.
- As a **parent**, I want to explain an absence in three taps from a notification, with an optional doctor's note attached.
- As a **parent**, I want pre-empt an absence the night before, so the teacher doesn't have to mark my kid at all.
- As a **parent**, I want to dispute a wrong mark and have an admin actually resolve it.
- As an **admin**, I want to see this morning's unmarked sessions and unexplained absences in one glance, with one-tap nudges.
- As an **admin**, I want every edit and deletion to leave a tamper-evident history.
- As a **counselor**, I want to see attendance patterns for flagged students without notifying the family.

---

## 7. Privacy: who sees the reason

The most-asked-about question in this feature, answered explicitly.

| Reason code | Subject teacher sees | Homeroom teacher sees | Admin sees | Parent sees | Student sees |
|---|---|---|---|---|---|
| `sick` (no detail) | reason code only | reason code + note | full | full | full |
| `medical` | "excused — out for appointment" | reason + note | full | full | full |
| `family` | "excused" | reason + note | full | full | full |
| `bereavement` | "excused" | reason + note | full | full | full |
| `traffic` | full | full | full | full | full |
| `school_event` | event name | full | full | full | full |
| `religious` | "excused" | reason | full | full | full |
| `mental_health` | absent (no reason shown) | absent (no reason shown) | full | full | full (their own) |
| `unexplained` | full | full | full | full | full |

**Operating principle:** the *teacher* needs to know *whether to expect catch-up work*, not the medical detail. The subject teacher seeing "excused — out for appointment" is enough to plan the next lesson. The homeroom teacher and counselor get more because they're the pastoral safety net. Mental-health reasons are the strictest gate — only admin and the parent (and the student themselves) see the code, because a 5C English teacher does not need to know a kid is in therapy to teach them English.

Notes follow the same gates as the reason code they sit under.

Attachments (doctor's notes etc.) are admin + homeroom only. A subject teacher never sees a doctor's note.

---

## 8. Acceptance criteria (build checklist)

### Create
- [ ] Now session is the default-selected card on the teacher's attendance list within `now() ∈ [start-5min, end+30min]`.
- [ ] "Mark all present" sets all unmarked students to `present`, source `teacher_mark`, in a single transaction.
- [ ] Tentative-present default: opening a session pre-tints all rows sage as `tentatively-present`; save commits the tentatives as `present` along with any explicit marks.
- [ ] P / A / L / E keyboard shortcuts work on the active row (already built).
- [ ] Late-arrival popover: search by name or roll, choose Late, edit `minutesLate`, pick optional reason chip.
- [ ] Left-early popover: time picker (default now), optional reason + note.
- [ ] Reason codes are a closed enum + "other" with required free-text.
- [ ] Notes are ≤280 chars, no markdown, no PII auto-redaction (parents and teachers write what they need).
- [ ] Carry-over: homeroom-period marks fan out to subsequent same-day sessions with `source = carry_over` and a visible chain icon.
- [ ] Subject teachers can override carry-overs; history records the override.
- [ ] Homeroom marking *after* a subject mark exists does **not** auto-overwrite — it pings the subject teacher.
- [ ] `SchoolDayEvent` authoring fans out to affected sessions with `source = bulk_event`, pre-fills `excused` or `present` per the event setting.
- [ ] Substitute marks render with a "Sub" tag and the sub's name on every history entry.
- [ ] Offline marks queue locally and merge on reconnect; conflicts prefer later timestamp, history records both.

### Read
- [ ] Student/Parent calendar shows status badge per day with the existing color+label pairing (sage/amber/rose/muted).
- [ ] Tap-into-day on student & parent shows session-by-session detail with reason (visibility-gated).
- [ ] Parent today card shows per-child status with one-tap "Explain" if absent.
- [ ] Student dashboard surfaces today's running attendance in non-anxious prose.
- [ ] Admin trend tab supports filters: grade, section, reason code, date range.
- [ ] Admin sections tab drills into per-section roster with reason-code histogram.
- [ ] At-risk list provides "Send explanation request" and "Quiet counselor flag" actions.
- [ ] All persona reads honor the §7 privacy matrix — no leak of medical/mental_health reasons to non-eligible viewers.

### Update
- [ ] Teacher can edit own session for current day; after that, edits require a "reason for edit" string.
- [ ] After 7 days, only admin can edit; every admin edit logs to the sensitive-actions ledger.
- [ ] `history[]` is append-only and rendered as a readable tape on the session detail.
- [ ] Parent explanation pre-empts (creates record with `source = parent_explanation` before any teacher mark) **and** post-empts (patches reason/note on existing record).
- [ ] Auto-status promotion rule applies: unexplained → excused on `medical | bereavement | school_event | religious`; stays absent for the rest with reason attached.
- [ ] Parent dispute creates a `flagged_for_review` task; admin can resolve either way; resolution recorded in history.
- [ ] Co-parents both can submit; either's submission stops further pings.

### Delete
- [ ] Soft-delete is admin-only, requires justification, hides the record from analytics + persona views, retains in DB.
- [ ] Hard-delete is gated behind a separate Data Retention tool, not reachable from the attendance UI.
- [ ] Session deletion cascades to record soft-delete.

### Cross-cutting
- [ ] Every status badge uses the design-system tone (sage/amber/rose/muted) with an icon — never color alone.
- [ ] All edits and deletes appear in the `sensitive-actions-audit-log.md`-defined ledger for actions that meet that bar.
- [ ] Mobile sticky save bar visible on viewports `< md` (already built).
- [ ] Keyboard shortcuts: P / A / L / E mark, J/K or arrows navigate, ⌘Z undo, ⌘S save (already built).
- [ ] Touch targets ≥ 44×44 on mobile (already built).
- [ ] Offline tolerance end-to-end (already built; verify for new paths: late upgrade, parent explanation queue).
- [ ] WCAG: every status conveyed by text label not just color; live region announces marks (already built).

---

## 9. Edge cases & failure modes

- **Two teachers mark the same session simultaneously.** Pick the later timestamp per record; both entries land in history. Flag the session as `flagged_for_review` if more than 3 conflicts occurred.
- **Student transferred mid-period to another section.** New section's teacher marks `present`; old section's record is soft-deleted by admin via the section-change workflow.
- **Student is on long medical leave.** Parent submits a date-range explanation with attachment. System fans out across all sessions in range. Admin can extend or close the range.
- **Boarding student "absent" because they're on a sanctioned overnight school trip.** Bulk-event handles this.
- **Power outage, no offline either (rare).** Teacher writes on paper. End of day, takes 30 seconds to re-enter — system accepts back-dated marks within the same day without flagging.
- **Wrong session opened.** Teacher saves marks for the wrong period. Undo within session; if past save, admin must move marks between sessions (rare; out of scope v1 — show error and ask teacher to retake correct session, mark wrong session for soft-delete).
- **Homeroom teacher is also the subject teacher for that section.** Carry-over still applies but is silent (same person, no chain icon needed).
- **Holiday / school closed.** No sessions exist for that day; calendars render the day as dashed-border "off". No CRUD.
- **Daylight savings, exam-block schedule changes.** Sessions are stored with absolute times; UI renders in school local time. No special CRUD impact.
- **Sub teacher has no app login.** Admin can mark on the sub's behalf with `markedBy = adminUserId` and `onBehalfOf = subName(string)`. Out of scope to give every sub a temp login in v1.

---

## 10. Out of scope (v1)

- Biometric / RFID / face-recognition auto-attendance. Manual + parent explanation is enough for the editorial-scholarly positioning, and the surveillance trade-off isn't ours to make in v1.
- Geo-fenced auto-mark (student's phone enters the classroom = present). Same reason.
- Period-by-period parent push notifications. Calm digest only; absence-only push as the exception.
- Sub-period attendance as a default (§2.10). Opt-in only.
- Voice-input attendance ("Aarav present, Priya absent…"). Future, after the typing flow is solid.
- Public class-vs-class attendance leaderboards. Anti-pattern.
- ML-driven absence prediction. Editorial captions on the admin dashboard are hand-curated thresholds, not models, in v1.
- Auto-translation of parent notes (parent.md has translation as a need; we'll inherit that from the comms inbox, not build it here).
- Attendance-tied disciplinary auto-actions (auto-suspension on N absences). Admin decides, with a heads-up.

---

## 11. Open questions

- Should `traffic` and `bus_late` be one reason code or two? Two helps the transport coordinator find systemic route issues; one is simpler. Default: one (`traffic`) with a note convention.
- Should the system surface a teacher to the admin if their *own* attendance-taking is consistently late or skipped? Useful, but creates a surveillance dynamic. Probably yes for skipped (compliance) but not for *late* (every teacher has bad mornings).
- What's the right cutoff for "tentative-present" to commit on save? If a teacher opens the session, walks away, and never saves, do we save the tentatives at session end? Default: no — but flag the session as unmarked.
- Are there boards (CBSE, IB) with formal "excused vs absent" rules we need to encode beyond the §4.4 auto-promotion list? The PM should confirm with admin counsel before lock.
- Should homeroom teachers see *all* attendance for their section in *every* subject, all-time? Or only same-day? Default: all-time read-only.

---

## 12. Notes for design

- **Density:** the take-attendance roster row is already dense (roll + avatar + name + 4 buttons in a single 44px row). Keep that density; don't add a fifth button. New affordances (late popover, left-early, note) live behind a single overflow menu per row.
- **Hierarchy:** the "Now session" deserves the most prominent visual weight on the teacher's attendance list — it's where they go 95% of the time.
- **Urgency cues:** unmarked sessions past 15 min into the period get an `amber` "Missing" badge (already built). Sessions still in their window get `teal` "Now". After save, `sage` "Saved". Never red — this isn't a failure state, it's a normal cadence.
- **Editorial copy:** captions and headers should follow the editorial-scholarly tone — "the counselor's quiet list," "a heads-up, not a punishment," "told once, clearly." Never "violation," "truancy," "delinquent."
- **Accessibility:** every status is icon + text + color. The roster `listbox` already announces marks via a polite live region. The late-arrival popover must trap focus and return focus to the search field on close.
- **Tone with parents:** every system-generated explanation request should open with a *non-accusatory* line. "We noticed Aarav has had a few absences — is everything OK?" not "Aarav has 4 unexcused absences."
- **Reduce-motion:** the chain icon for carry-over uses opacity, not animation; the unsaved tentative tint is static.
- **Color cues:** sage = present, amber = late, rose = absent, muted = excused / off. The teal accent is reserved for "Now" and CTAs, never for a status. (Per `design-system/SKILL.md`.)

---

## Next

Hand off to **ux-designer** for the late-arrival popover, the per-day drilldown on student/parent calendars, and the parent explanation flow as a sheet. Then **tech-lead** for the carry-over and bulk-event fanout architecture (transactional, idempotent, offline-tolerant). Then **qa-engineer** for the §7 privacy matrix and §4 audit-trail invariants.
