# Exam Season Console

**Pillar:** Assess (cross-cutting with Run for scheduling + Communicate for results)
**Primary persona(s):** Exam Coordinator / Admin (primary author), Teacher (invigilator + author of papers), Student (taker, results consumer), Parent (results consumer)
**Status:** proposed

## Problem
Exam fortnight is the single highest-stakes window of the school year and most LMSes treat it as just "more assignments." A real school's exam season has its own logistics: scheduling 7 papers across 8 days without back-to-back hard subjects, generating seating plans that separate siblings and place accommodated students correctly, building an invigilation roster that doesn't put a teacher in their own class, tracking chain-of-custody on physical papers, capturing malpractice incidents structurally, and finally releasing results to parents and students in a way that is *calm* rather than a 10pm grade firehose. Today this is a single coordinator with an Excel sheet and a printer, an admin doing CBSE column-shape exports by hand, and a student doomscrolling their grade dropped from 82 to 68 with no context. Success looks like: one console that owns the exam window end-to-end, from "publish the schedule" to "release the results day," with parent / student calm-mode toggled on for the duration.

## Key user stories
- As an Exam Coordinator, I want to build an exam schedule by dragging subjects onto days, with the system flagging conflicts (back-to-back hard subjects, exam on the day before a long weekend, paper-setter unavailable), so that I lock a clean schedule in an afternoon, not a week.
- As an Exam Coordinator, I want the seating plan to generate automatically per hall with constraints (alternate subjects between adjacent seats, separate siblings, accommodated students seated per their plan, special-needs front row), so that I can review and tweak rather than build from scratch.
- As an Exam Coordinator, I want to assign invigilators across sessions with load balancing and conflict checking (no teacher invigilating their own students, no teacher invigilating two halls at the same time), so that the duty roster is fair and legal.
- As an Exam Coordinator, I want a chain-of-custody log for each paper bundle (received sealed, opened in hall, used, surplus, completed scripts) with a signature at each handoff, so that I can produce a clean record if a paper goes missing.
- As an Exam Coordinator, I want to log a malpractice incident structurally (seat number, time, invigilator witness, evidence) and have it route to the head, so that an appeal weeks later has a real record.
- As a Teacher, I want to see my invigilation duties and my paper-grading load on one calendar, with the schedule of exams I'm not invigilating that affect my classes (i.e. "Class 10 is in exam, so my 10C English period is cancelled"), so that I plan my own week.
- As a Student, I want to see my personal exam schedule, my seat number per paper, what's allowed in the hall, and a calm "next 14 days" plan that gets quieter not louder as the date approaches, so that I'm prepared without being overwhelmed.
- As a Parent, I want to see my child's schedule, know which evenings are pre-exam crunch, and on results day receive results in a calm digest with class-context, not a raw mark push, so that the family conversation is constructive.
- As an Admin, I want to release results in waves (teacher → moderator → admin → parent → student) with a hold on parent visibility until staff have signed off, so that we don't release a wrong mark.
- As an Admin, I want a one-click CBSE / ICSE / IB export of marks in the exact column shape each board requires, so that affiliation filing isn't a copy-paste afternoon.

## Core flows (happy path)

**Flow A — Coordinator builds the exam window**
1. Coordinator opens "Exam Season" → "New exam window" → picks dates (e.g., 18–28 Mar), grades in scope, and the exam type (mid-term, pre-board, final).
2. Drag subjects onto days in a grid view (grade × day). System surfaces conflict chips: "Math + Physics same day for Grade 11" (heavy), "Exam day = day before Holi" (long weekend), "Paper setter on leave 19 Mar."
3. Lock schedule → triggers schedule publication to teachers, students, parents; school-year calendar gets the dates as locked entries.
4. Open "Seating" → pick an exam day → system generates per-hall seating with constraints; coordinator can drag-tweak; locks per session.
5. Open "Invigilation" → system proposes a roster with load balance; coordinator approves or swaps; teacher calendars update.
6. Coordinator publishes the parent / student exam pack (schedule + hall + seat + rules) one week before start.

**Flow B — Day-of exam (mobile, coordinator + invigilator)**
1. Coordinator opens "Today's exams" → sees session list with halls, paper bundles, invigilators, accommodation seats.
2. Bundle handoff: coordinator scans / confirms each bundle out to the invigilator → invigilator scans receipt on their phone → chain of custody updated.
3. Invigilator opens their hall view: seating chart with student photos, accommodation flags (extra time, scribe, breaks), absentee marking, malpractice incident button.
4. Mid-exam: invigilator marks an absentee → student record gets "absent from exam" with reason field; the coordinator dashboard sees the count live.
5. Mid-exam incident: invigilator taps "Report incident" → structured form (seat, time, what happened, witness, photo of evidence) → routes to head; student is not auto-disqualified, just logged.
6. End: invigilator collects scripts, marks count vs. expected, signs bundle back to coordinator.

**Flow C — Results day (release waves)**
1. Subject teacher enters marks (or imports from OMR / paper photo) → state: "Drafted."
2. HOD moderates a sample → state: "Moderated."
3. Admin reviews flagged outliers (e.g., section average drop > 10 pts vs prior term) → state: "Admin approved."
4. Coordinator schedules release: parents at 4pm, students at 4:15pm (lets parents see first), result PDFs available for download.
5. Parent / student see results in *calm mode*: per subject mark, class distribution band (you / median / top quartile), one teacher comment, trend across the past 3 windows. No leaderboard.

**Flow D — Calm mode for student / parent during exam window**
1. Once the exam window is published and we're within 21 days, student "Today" screen shifts to exam-prep mode: shows next exam, syllabus tracker, suggested daily revision blocks, quiet hours enforced.
2. Parent "Today" card simplifies: shows what's next, when to pick up, no grade pushes for *other* coursework during the window (batched into a post-exam digest).
3. As exams complete, the prep panel quietly retires each one.

## Edge cases & failure modes
- A teacher invigilator is unwell on exam morning → coordinator's roster surfaces the gap with one-click "find qualified free teacher in the next 30 min" (reuses substitute logic).
- Mid-exam fire drill / outage → coordinator triggers an "exam pause" event → all student / parent screens get a calm notice → invigilator collects scripts → time-clock pauses → on resume, accommodated extra-time recalculates.
- Student arrives 20 minutes late → invigilator marks late; if school policy allows, extra time still applies from original start (configurable per school).
- Accommodated student needs a scribe but the assigned scribe doesn't show → coordinator dashboard flags critical-unmet-accommodation → must resolve before allowing exam to start (clear blocker).
- Result mark entered incorrectly and already released → admin can "recall" a result; parent / student view shows "this mark is under review" until corrected; audit log captures the original, the corrected, the actor, the reason.
- Sibling students appear in adjacent seats due to alphabetical default → seating engine flags and re-shuffles.
- Paper leak suspected → admin can lock the entire window, mark a specific paper "cancelled," and trigger re-schedule flow.
- Exam date clash with a religious holiday some students observe → flagged at schedule build; coordinator can offer alternate sitting.
- Student boycotts an exam (rare but real) → marked absent with reason; not auto-disqualified from the term.
- Mass absence (illness outbreak, transport strike) → coordinator can issue a "session deferred" for a whole hall; students get a re-schedule notice; parents informed.
- Result release is partial (Math marks ready, Bio isn't) → coordinator can release per-subject; consolidated report card waits.
- Parent disputes a mark → in-app re-evaluation request workflow → routes to teacher → moderator → final decision logged.

## Acceptance criteria (build checklist)
- [ ] Coordinator can create an exam window with date range, grades in scope, exam type, and lock state.
- [ ] Schedule builder is a drag-and-drop grid (day × grade) with subject chips; conflict detection runs live and surfaces named conflicts (back-to-back hard subjects per a configurable hard-subject list; weekend adjacency; setter unavailable; clash with another locked calendar event).
- [ ] Locking the schedule publishes dates to: school-year calendar, every affected teacher's calendar, student / parent exam pack.
- [ ] Seating plan generator takes hall geometry (rows × cols, blocked seats), student list per session, and constraints (alternate subject between adjacent seats; separate siblings; honor accommodations from the plan: front row, separate room, near-door, scribe pair). Editable grid; lockable per session.
- [ ] Invigilator roster supports load balancing across teachers, conflict checking (no own-class, no double-booked, respects each teacher's other duties), and one-click swap.
- [ ] Paper bundle chain-of-custody: bundle ID, sealed at depot, signed out to coordinator, signed out to invigilator, opened in hall, surplus count, scripts count, signed back. Each handoff timestamped and attributed.
- [ ] Malpractice incident form: structured fields (seat, time, what happened, witness teacher, photo, severity), routes to head with notification; appears on student's record (private to admin + counsellor) with appeal workflow.
- [ ] Invigilator phone view for hall: seating chart with photos, accommodation flags, absentee marking, incident button, pause / resume timer (for fire drills).
- [ ] Marks entry supports: manual per-student per-question, bulk import (CSV), OMR scan, paper-photo (camera) with AI-suggested mark for teacher confirmation.
- [ ] Result-release workflow with states: Drafted → Moderated (HOD sample review) → Admin approved → Released. Scheduled release time; parent and student release can be offset.
- [ ] Outlier flagging on results: section average drop / spike vs prior window beyond threshold; per-student dramatic shift; surfaced for admin to ack before approval.
- [ ] Student / parent calm-mode auto-activates during the exam window (configurable T-21 days default): simplified dashboard, no non-essential grade pushes, quiet hours enforced.
- [ ] Result view for student / parent shows: mark, class distribution band, rubric breakdown if rubric-based, teacher comment, 3-window trend.
- [ ] Result recall workflow: admin can pull a released result back to "under review" with audit trail; parent / student see a calm "under review" pill, not the corrected mark until re-released.
- [ ] Re-evaluation request from parent / student: structured form, routes to teacher → moderator → resolution; outcome logged.
- [ ] CBSE / ICSE / IB / state-board export presets: one-click export of marks in each board's required column shape; preview before download.
- [ ] Admin compliance view: chain-of-custody complete %, accommodations honored %, malpractice incident count, results outstanding to release.

## Out of scope (v1)
- Paper setting / question bank authoring (assume papers come in finished).
- Online / digital exam delivery (we ship the *logistics* of in-person exams; on-screen test delivery is v2).
- Proctoring (camera-based remote invigilation).
- OMR scanning of bubble sheets — design contract is "we accept an OMR-vendor CSV import," not "we read OMR sheets ourselves."
- Auto-grading of subjective papers via AI.
- Multi-school exam coordination (single school per window in v1).
- Question-level analytics ("which questions were the hardest?") — surface marks only in v1.
- Predicted-grade modeling for board exams.
- College-board (SAT / ACT / IELTS) integration.
- Re-evaluation cost / fee handling (rolled into general fees workflow later).
- Custom rubric design within the exam window — uses rubrics already in the gradebook.
- Hall booking conflict resolution with other school events (calendar will warn; manual resolution).
- Special-needs equipment booking (BP machine, large-print sheets) — track in compliance view only.
- Parent-side calendar export of exam schedule (general calendar feature handles this).
- Student-facing leaderboards / class ranks.
- Live mark-entry collaboration between teachers.
- Auto-translation of result comments.
- Past-paper drill integration (separate student-side practice feature owns this; we surface a link).
- Cohort analysis across years on the same window.
- Anonymous exam ID for blind marking.

## Open questions
- Default release ordering: parents-first then students, or simultaneous? (Recommend parents-first with a 15-min lead, configurable.)
- How aggressive should the outlier flagging be? (Likely two thresholds: warn at 1σ shift, block at 2σ pending admin override.)
- Should accommodation honoring be auditable down to "Aarav started his Math paper at 10:02 and ended at 11:32 = 90 min + 30 min extra = honored"? Probably yes for accreditation export.
- Where does the malpractice record live long-term (student profile, behavior log, or its own table)? Suggest its own table with cross-references.
- Should students below Grade 6 even see a "calm exam-season planner," or is the whole window mediated by parents? Recommend parent-mediated below Grade 6, student-direct from Grade 6+.

## Notes for design
- **Density:** Coordinator console is desktop-first, dense, table-heavy — this is professional logistics work. Invigilator phone view is roomy, large touch targets, glanceable. Student / parent results view is editorial: lots of white space, calm typography, no leaderboards.
- **Hierarchy:** Exam schedule grid uses subject color to differentiate; conflict chips appear next to affected cells, not in a separate panel. Seating plan uses photos when zoomed in, names when zoomed out. Results page leads with the mark, then immediately with context (band, trend), then the comment — the goal is for the eye to land on context before anxiety builds.
- **Urgency cues:** Calm amber for unmet accommodations, conflict warnings, recalled results. Never use red — exam season is anxious enough. Chain-of-custody completion uses a quiet "all signed" seal rather than a green check.
- **Accessibility-critical:** Accommodation flags are icon + label, never color-only. Read-aloud on result comments. The "calm mode" student dashboard must respect reduced-motion. Invigilator phone view must work in landscape (it'll often be on a clipboard).
- **Three screens primary:** (1) Coordinator console (schedule + seating + invigilation tabs), (2) Invigilator hall view (phone), (3) Student / parent results view (phone + desktop). The "calm mode" overlay reskins existing Student / Parent Today screens during the window — not a new screen.
- **Editorial moment:** Results day is the product's most-shared moment. The PDF result card should be Fraunces-typeset, paper-warm, the kind of thing a parent prints and pins on the fridge — even when the mark is mediocre.

Next: ux-designer for the schedule grid and invigilator phone view; tech-lead for the chain-of-custody data model and board-export pipeline.
