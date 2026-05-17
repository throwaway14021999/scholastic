# Behavior & Restorative Log

**Pillar:** Communicate (cross-cutting with Run for discipline workflows)
**Primary persona(s):** Teacher (primary author), Admin (primary actor on escalations), Student (subject + restorative participant), Parent (consumer)
**Status:** proposed

## Problem
Schools today track behavior on paper slips, in a teacher's personal notebook, and over WhatsApp — so by the time a Class 9 student is caught with a vape pen for the third time, nobody can produce the first two incidents in less than an hour. Teachers want a 3-second way to log a positive or negative moment; admins want to see a student's pattern across teachers and decide a proportionate action; parents want to hear the good notes, not only the bad ones; and the school wants a restorative practice trail — what was discussed, what was repaired — not just a punitive ledger. Success looks like: a homeroom teacher captures a note in under 5 seconds, the form teacher sees a weekly digest, the admin sees the pattern when it matters, and a discipline decision auto-notifies the right four people with an audit trail.

## Key user stories
- As a Teacher, I want to log a behavior note (positive, neutral, or concern) on a student in under 5 seconds from my phone, so that the moment doesn't get lost between periods.
- As a Teacher, I want to see *other* teachers' recent notes on a student before I teach them, so that I can adjust if Aarav had a tough morning in Math.
- As an Admin, I want to see a student's full referral history and pattern (count by category, recent escalation) on one screen, so that I can decide a fair action when a parent is sitting across from me.
- As an Admin, I want to log a disciplinary action (warning, detention, suspension, restorative conference) and have it auto-notify parents, all subject teachers, transport, and the canteen in one workflow, so that I don't send four WhatsApp messages.
- As an Admin, I want to record a *restorative* outcome (what was repaired, who participated, what the student committed to) alongside any punitive action, so that the school's institutional memory captures the narrative, not just the verdict.
- As a Parent, I want to see positive notes my child receives, and be notified of concerns before they become a phone call, so that I'm a partner not a surprise audience.
- As a Student (Grade 9+), I want to see notes about me and add my own reflection on incidents I'm part of, so that I have voice in the record.

## Core flows (happy path)

**Flow A — Teacher logs a quick note (mobile, 5 sec)**
1. Teacher opens any class roster (or student profile) and taps "Note" on a student row.
2. A modal opens with three large tone chips: Positive / Neutral / Concern, plus a tag picker (Effort, Kindness, Disruption, Late, Phone, Uniform, Other) and a 0–280 char text field with voice-to-text.
3. Teacher taps tone, taps 1–2 tags, optionally dictates one sentence, taps Save.
4. Note appears in the student timeline; if it's a Concern with severity ≥ "repeated," the form teacher and admin get a quiet badge (not a push notification).

**Flow B — Admin reviews a pattern and takes action**
1. Admin opens the student profile from search or the morning brief's "open referrals" pane.
2. Pattern panel shows: counts per tone over last 30/90 days, sparkline, most recent 10 notes with teacher and class context, any prior actions taken.
3. Admin clicks "Take action" → picks from {Warning, Detention, Parent meeting, Suspension, Restorative conference, Counsellor referral}, attaches notes/evidence, selects effective dates.
4. The action workflow auto-generates notifications: parents (in-app + email + SMS), all subject teachers (to prep make-up work), homeroom teacher, transport coordinator (if suspension/early dismissal), canteen (pre-paid meal hold).
5. After the action, admin (or counsellor) records the *restorative outcome*: who participated in the conversation, what was acknowledged, what the student committed to, follow-up date.

**Flow C — Parent / Student receives a note**
1. Parent sees the positive note in their Today card or a weekly digest (concerns appear immediately; positives batch into the calm digest unless the teacher checks "share now").
2. For concerns, parent can tap "Acknowledge" or "Reply to teacher" inline.
3. Student (Grade 9+) sees their own log with the option to add a one-paragraph reflection on any Concern note.

## Edge cases & failure modes
- Two teachers log the same incident within 10 minutes → the system surfaces a "looks like the same incident — link?" suggestion to the second teacher rather than duplicating.
- Teacher logs a Concern they later realize was unfair → soft-delete with a visible "redacted by author" stub; admin can still see for audit; parent's view updates.
- Note contains a safeguarding signal (e.g., self-harm, abuse, severe bullying) → flagged keyword automatically routes a copy to the counsellor / DSL queue and *hides* it from the standard student profile view; only safeguarding leads see the full content.
- Student is in two homerooms (rare, but happens in mid-year transfers) → notes are visible to both form teachers; one is marked primary for digests.
- Parent of a Grade 11/12 student opts out of seeing low-severity notes → teacher still logs them; parent sees only Concerns + Positives flagged "share with parent."
- Co-parents with different notification preferences → both get the same data but each can mute Positives or set quiet hours independently.
- Offline / poor connectivity → notes are stored locally, sync when network returns; teacher sees a "3 notes pending sync" badge.
- An action notifies people but the parent's phone is off → SMS fallback fires after 30 minutes if in-app + email both show unread.

## Acceptance criteria (build checklist)
- [ ] Teacher can log a note on a student from any class roster, any student profile, or a global "Note" quick action in ≤ 5 taps.
- [ ] Note form supports tone (Pos / Neutral / Concern), 1–3 tags from a configurable per-school list, free text up to 280 chars, voice-to-text input, optional photo attachment.
- [ ] Note saves offline and syncs without losing content; sync state visible.
- [ ] Student profile shows a chronological timeline of notes, filterable by tone and date range, with the logging teacher and class context on each row.
- [ ] Admin view shows pattern summary: tone counts (30d/90d/term), trend sparkline, most-recent 10 notes with deep-link to context.
- [ ] Admin can record an Action (type, effective dates, attached evidence, free-text justification) tied to one or more notes.
- [ ] Action triggers notification fan-out to: parents (in-app + email; SMS fallback after 30 min), all current subject + homeroom teachers, transport coordinator (if suspension or early dismissal), canteen (if dietary pre-pay), counsellor (if referred).
- [ ] Restorative outcome can be recorded separately: participants, agreement reached, follow-up date, optional student-signature acknowledgment.
- [ ] Parent timeline shows the note with tone, tag, teacher name, and a one-tap Acknowledge; weekly digest batches positives and any unacknowledged concerns from the past 7 days.
- [ ] Student (Grade 9+) can view their own log and add a reflection on any Concern note; reflection is visible to teachers and admin but not to parents unless student opts in.
- [ ] Safeguarding keyword list (configurable per school) auto-routes flagged notes to a private DSL queue and hides them from the standard student profile.
- [ ] Audit log captures every note creation, edit (with diff), action, and acknowledgment with user + timestamp; exportable as PDF for inspection.

## Out of scope (v1)
- AI-suggested action recommendations ("schools usually issue a warning for this pattern").
- Cross-school behavior history (transfers from other schools).
- Bullying / safeguarding case management beyond the routing flag — full DSL casework lands in v2.
- Student-to-student peer reporting / anonymous tips.
- Sentiment analysis of free-text notes.
- Integration with external counselling / therapy provider portals.
- Bulk-import of legacy paper referral history (manual entry only for v1).
- Configurable per-grade severity rubrics — v1 ships one default rubric per school.
- Restorative-circle scheduling (the restorative outcome can be *recorded* in v1; the meeting itself is scheduled outside the app).
- Parent-to-parent visibility (e.g., families involved in a shared incident).
- Reward points / house-points gamification on top of positive notes.
- Linking notes to specific gradebook items (e.g., "this concern affected today's quiz score").
- Predictive risk scoring.
- Counsellor case notes screen (counsellor sees flagged items in v1 but the case-note system itself is deferred).

## Open questions
- Default visibility of Neutral notes to parents — share or suppress until weekly digest? (Recommend: weekly digest only for Neutral, immediate for Concern, batched-but-positive-leaning for Positive.)
- Should subject teachers see *all* peer-logged notes on a student, or only Concerns + Positives (filtering out Neutrals)? Privacy vs context tension.
- Who owns the safeguarding keyword list — school admin or platform default with override?
- Should students below Grade 9 have any view of their own log? (Recommend: no, parent-mediated only.)
- What's the retention policy — purge after graduation +1 year, or keep for the school's institutional memory? (Likely a per-school setting.)

## Notes for design
- **Density:** Note-logging modal must feel one-thumb on a phone, large touch targets, no scroll for the common case. Tone chips should be tonally distinct (warm green / neutral grey / amber — never red; we don't shame).
- **Hierarchy:** Student profile timeline should foreground tone color, then tag, then teacher, then the note text. Time should be relative ("this period," "yesterday Math") not raw timestamps in the timeline.
- **Urgency cues:** Admin pattern view uses sparklines and small numeric deltas ("3 concerns this week, vs 1 last week"); a calm editorial frame, not alarming red dashboards. Safeguarding-routed notes get a distinctly different chrome (lock icon, muted purple).
- **Accessibility-critical:** Voice-to-text in 4+ languages (start with English, Hindi, Tamil, Marathi). Tone chips must have non-color cues (icon + label). Parent digest must be screen-reader friendly with semantic headings per child.
- **Restorative framing:** Throughout, language should favor "what happened / what was repaired / what's next" over "infraction / penalty." This is the editorial tone that distinguishes us from PowerSchool's discipline module.
- **Two screens primary:** (1) Student profile timeline + admin pattern view (combined), (2) Quick-note modal as an overlay anywhere a student row appears. Optional third: an Admin "open referrals" inbox that lists students with unaddressed Concern patterns.

Next: ux-designer for flows on the note modal + admin pattern panel.
