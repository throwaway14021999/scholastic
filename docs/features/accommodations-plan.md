# Accommodations Plan (IEP / 504 / SEN)

**Pillar:** Learn (cross-cutting with Assess for exam accommodations)
**Primary persona(s):** Teacher (primary consumer, daily actor), Admin / Counsellor / Special Educator (primary author), Parent (consumer + signatory), Student (consumer, Grade 9+)
**Status:** proposed

## Problem
A school with 1,180 students has roughly 60–120 students with formal accommodations (ADHD, dyslexia, autism, anxiety, vision, hearing, motor, EAL, medical). Today those plans live as PDFs on the counsellor's drive that teachers open once at the start of term and never again — so the kid with extra-time accommodation gets the same 30-minute quiz as everyone else, parents repeat their child's needs at every PTM, and the admin has no idea whether Friday's exam was accommodated correctly. Success looks like: every teacher who interacts with the student sees the accommodations *in context* (when building a quiz, when planning seating, when prepping a PTM), parents have a single read-only view of what's in place, and the school can prove to inspectors / accreditors that the plan was honored on a specific date.

## Key user stories
- As a Counsellor / Special Educator, I want to create and update an accommodations plan for a student — covering assessment accommodations, classroom accommodations, environmental needs, and goals — so that the plan is one canonical source instead of a PDF I email to teachers.
- As a Teacher, I want the student's accommodations to appear contextually when I'm doing the thing that requires them (creating a quiz, building a seating plan, writing report-card comments, prepping a field trip), so that I don't forget them under load.
- As a Teacher, I want to record a quick observation against an IEP goal ("read 60 wpm today, up from 50") in under 10 seconds, so that the quarterly review packet writes itself.
- As an Exam Coordinator, I want the seating planner and timing system to auto-honor accommodations (extra time, separate room, scribe, breaks), so that I don't manually maintain a parallel spreadsheet.
- As a Parent, I want a calm read-only view of my child's current accommodations, what's been honored recently, and the next review date, so that I stop re-explaining the plan every year to every new teacher.
- As a Parent, I want to e-sign the accommodations plan at the start and at each review, so that consent is on record.
- As a Student (Grade 9+), I want to know what accommodations are in place for me and ask for them quietly when I need them, so that I have agency without making a scene in class.
- As an Admin, I want to see at a glance how many students have active plans, how many are overdue for review, and produce a compliance export for board inspections, so that an RTE / CBSE visit isn't a panic event.

## Core flows (happy path)

**Flow A — Counsellor creates / reviews a plan**
1. Counsellor opens the student profile, taps "Accommodations Plan."
2. Plan editor has sections: Profile (diagnosis category, date identified, source documents), Accommodations (multi-select from a library: extra time 25/50%, separate room, scribe, reader, large print, frequent breaks, preferential seating, fidget tool, reduced workload, alt format, etc.), Classroom strategies (free text), Goals (SMART goals with target, baseline, current value), Review cycle (every term / 6 months / annually), Stakeholders (counsellor, form teacher, parent, optional student).
3. Saves a draft; clicks "Send for sign-off" → parent receives an in-app + email request to e-sign.
4. After parent signs, plan goes live; current teachers get a "New accommodations active" badge on the student row in their roster.

**Flow B — Teacher uses the plan in context**
1. Teacher building a quiz selects students or a section → if any student has an "extra time" accommodation, the quiz creator shows a card: "3 students have extra time. Generate a 45-min version automatically?" → one tap accepts.
2. Teacher building a seating plan sees coded markers on the seating grid for "front row," "near door," "low-stimulation corner" preferences.
3. Teacher writing report-card comments sees the student's IEP goals in a sidebar with current values, and can pull a sentence from the goal log into the comment.
4. Teacher logging a behavior note on a student with anxiety / ADHD sees the relevant classroom strategies above the note field as a gentle reminder.

**Flow C — Quick goal log (mobile, 10 sec)**
1. Teacher opens student profile, taps "Log goal progress."
2. Picks an active goal (e.g., "read 60 wpm by end of term, currently 50"), enters today's value (or a qualitative observation), one tap saves.
3. Goal page shows the trend; counsellor and parent see the latest value in their views.

**Flow D — Parent view + e-sign**
1. Parent opens their child's profile → "Accommodations" tab.
2. Reads a calm summary: active accommodations with plain-language descriptions, goals with progress, last review date, next review due, list of teachers who currently see the plan.
3. At review time, parent gets a notification → reads the proposed updated plan → e-signs or adds a comment / question; comment routes back to counsellor.

## Edge cases & failure modes
- Student transfers in with a plan from another school → counsellor uploads the prior plan as evidence; creates a new Scholastic plan referencing it; old plan stays as an attached document.
- Student is being assessed but not yet diagnosed → "Provisional / under assessment" status so the plan is not promised to the parent but informal classroom strategies can already be recorded.
- Plan expires (review overdue by 30+ days) → admin compliance dashboard flags; the plan remains active (don't drop accommodations because of paperwork), but a banner shows on the counsellor and form teacher views.
- Parent refuses to sign or disputes the plan → plan stays in "pending" state; school's interim accommodations still apply with a documented justification; escalates to head.
- Single parent / split household — only one parent has custodial sign-off rights → school admin sets which parent is the legal signatory per student; other parent has read-only access.
- Subject teacher needs to *not* know a sensitive diagnosis (e.g., mental health) → plan supports "private to counsellor + form teacher" sections vs "shared with all teachers" sections. Accommodations shared with teachers don't expose the diagnosis label unless explicitly granted.
- Exam coordinator sees a conflict (e.g., student needs separate room, but no separate rooms scheduled) → the exam seating engine surfaces an "unmet accommodation" warning; admin must resolve before publishing the seating plan.
- Mid-year change (e.g., student newly diagnosed in February) → plan can go live without waiting for the next review cycle; all current teachers see an inline change-log entry.
- Goal target is met early → counsellor can mark goal "achieved" and add a successor goal without rewriting the plan.
- Student transitions to a new section / form teacher → new teacher inherits the plan automatically; old teacher loses access after a 14-day overlap window.

## Acceptance criteria (build checklist)
- [ ] Counsellor can create a plan with sections: Profile, Accommodations (library multi-select + custom), Classroom strategies (free text), Goals (SMART with baseline + target + unit), Review cycle, Stakeholders.
- [ ] Plan supports document attachments (diagnosis report, prior school's plan) with size limit and PDF preview.
- [ ] Plan supports a "private to counsellor + form teacher" section invisible to subject teachers.
- [ ] Parent e-sign flow: in-app request, signature capture (typed or drawn), timestamp, audit trail. Refusal / question routes back to counsellor.
- [ ] Once active, the plan surfaces as a badge on the student's row in any teacher's class roster, attendance, gradebook, seating plan, quiz/assignment creator, and PTM prep view.
- [ ] Quiz / assignment creator detects accommodations on selected students and offers automatic variants: extra time multiplier, separate room flag, scribe slot, alt-format toggle.
- [ ] Seating plan editor renders accommodation markers (front row, near door, low-stim corner, separate room flag) on the seating grid.
- [ ] Report-card comment composer shows goals sidebar with current values; one-click insert into comment.
- [ ] Teacher can log goal progress in ≤ 3 taps; entry timestamped and attributed.
- [ ] Parent view (read-only): plain-language accommodations summary, goals with progress sparkline, last/next review dates, list of teachers with access. No diagnosis label unless toggled by counsellor.
- [ ] Student view (Grade 9+, opt-in by counsellor): same as parent view, plus an "I need my accommodation right now" quiet ping to the current-period teacher (delivered as a discreet badge, not a public alert).
- [ ] Admin compliance dashboard: count of active plans, plans overdue for review, plans pending parent signature, accommodations honored vs flagged-unmet on recent exams. Exportable as PDF for inspection.
- [ ] All plan edits versioned; every version viewable with diff; current active version always marked.
- [ ] When a student moves section, plan ownership transfers automatically with a 14-day overlap.

## Out of scope (v1)
- Full IEP authoring with statutory frameworks (US IDEA / UK SEN Code of Practice / India RPwD Act) — v1 captures the data, but doesn't reproduce statutory forms 1:1.
- Therapist / external specialist portal — external providers can be listed as contacts but don't have logins.
- Goal-progress AI suggestions based on the data captured.
- Automated translation of plan content into family's preferred language (manual translation only for v1).
- Sharing the plan electronically with the *next* school when a student transfers out (PDF export only).
- Conflict resolution workflow when teachers disagree with the plan.
- Insurance / funding claim generation off the back of accommodations.
- Plan templates shared across schools / districts.
- Voice-to-text for full plan narrative (only for goal logs).
- Time-series analytics on whether accommodated students are improving vs not.
- Co-authoring (multiple counsellors editing simultaneously) — single-editor lock with comment threads in v1.
- Bulk import of legacy IEP PDFs from prior systems (manual entry only).
- Calendar-aware automatic reminders to teachers ("Tomorrow's quiz — remember Aarav has extra time").
- Counsellor case notes screen (separate feature; here we capture *plan* data only).
- Student self-advocacy training content / nudges.

## Open questions
- Should subject teachers see the *diagnosis label* by default, or only the accommodations? Privacy says no; pedagogical context says sometimes yes. Suggest: per-school setting, default off.
- Where does the goal log live — inside the plan, or on the student timeline alongside behavior notes? Probably both, with the plan view as the editable system of record.
- Should we expose a "preview as parent" mode to the counsellor so they see exactly what the parent will see before sharing?
- How do we treat EAL learners — are they on a "language plan" that's a sibling of the accommodations plan, or do they share the same schema?
- Sign-off cadence: every term vs every year vs only on material change. Likely a per-school policy + per-plan override.

## Notes for design
- **Density:** The counsellor's editor is desktop-first (it's deliberate, considered work); the teacher's *consumption* of accommodations is phone-first and contextual (badges, inline prompts, never a separate trip to a "plans" screen).
- **Hierarchy:** Parent view leads with "what's in place for your child right now" in plain language; diagnostic / clinical detail is collapsed by default. Goals show as a small horizontal progress card with a sparkline, not a chart-heavy panel.
- **Urgency cues:** Use calm amber (not red) for "review overdue" and "unmet accommodation" warnings. Confidence cues (signed by parent, dated) carry editorial weight — small typographic seals rather than checkmark badges.
- **Accessibility-critical:** This is the feature for accommodated students; the feature itself must model accessibility. Dyslexia-friendly font option in the parent / student view. Read-aloud on plan content. Large touch targets in the goal log. Contrast WCAG AA minimum, AAA where feasible.
- **Three screens primary:** (1) Counsellor plan editor (desktop), (2) Parent / student read-only plan view (phone-first), (3) Admin compliance dashboard. Teacher contextual surfacing is overlays/badges within existing screens — not its own page.
- **Language:** Lean toward "supports" and "strategies" over "interventions" and "deficits." The product voice should make parents feel a school is *with* them, not *categorizing* their child.

Next: ux-designer for plan editor + parent read-only view; tech-lead for the contextual-surfacing API contract that teacher-side screens will hook into.
