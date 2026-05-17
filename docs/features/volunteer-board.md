# Volunteer Board — Parents Helping the School

**Pillar:** Communicate (primary — calls for help), Run (secondary — event ops), Attend (tertiary — field-trip chaperones)
**Primary persona(s):** Teacher / Operations Staff (poster of asks), Parent (responder), School Admin (oversight + acknowledgment)
**Status:** proposed

## Problem
Schools constantly need parents — to chaperone a field trip, sort the library shelves, run a stall at the fete, mentor a careers session, drive equipment for a sports meet, supervise a science fair. Today these asks go out as a "Dear Parents" WhatsApp message at 9pm, a parent volunteers in the group chat, three more parents reply "+1 me too," nobody is sure who actually said yes, and on the day, the school is short two people. The parent persona doc names "volunteer signups for events" (parent.md:112) and "volunteer board — sign up for chaperoning a trip in one tap" (parent.md:157). The teacher persona doesn't even mention volunteers — because today, asking parents for help is so painful teachers avoid it. Success looks like: a class teacher posts "I need 3 parents to chaperone the Friday museum trip" in 30 seconds; 3 parents tap "I'll help" in their own time; the system stops accepting after slot 3 and confirms the on-the-day plan.

## Key user stories
- As a **teacher**, I want to post a one-screen "I need N parents for X on Date Y" and have the system close the signup when full, so I stop running a manual WhatsApp queue.
- As a **parent**, I want to see a quiet list of asks that I can actually help with (filtered to my kid's section by default), so I can give back without being spammed.
- As a **parent**, I want a one-tap "I'll help" with my role and time confirmed, so signing up doesn't feel like applying for a job.
- As a **school admin**, I want a record of volunteer hours per family per year, so I can quietly recognize the families who hold the school up.
- As an **operations coordinator** (librarian, transport, exam controller), I want to post recurring volunteer asks (e.g., "two parents to help at the library every Tuesday afternoon"), so I get a regular rotation instead of always recruiting from scratch.

## Core flows (happy path)

**Flow A — Teacher posts an ask (1 screen, ≤ 45 seconds):**
1. Teacher taps "New volunteer ask."
2. Form fields: title (e.g., "Chaperone — Class 4B museum trip"), what's needed in one sentence, date + time window, location, number of slots, audience (this section / this grade / school-wide), any prerequisites (own transport / first-aid certified / no specific requirements).
3. Save. The ask appears on the parent board, scoped to the right audience.

**Flow B — Parent sees + signs up (1 screen):**
1. Parent's "Volunteer" tab shows a list of open asks, default-filtered to their child's section, sorted by date.
2. Each ask is a calm card with title, date, slots remaining, one-line description, and a single "I can help" button.
3. Tap → confirm modal with the date and a single "Confirm" button. No essay, no questionnaire.
4. Parent is added to the volunteer list. They get a quiet confirmation in their weekly digest (not a real-time push). The teacher sees the count tick up.

**Flow C — On the day (teacher's view):**
1. Morning of the event, teacher sees a confirmed list with names, contact numbers, arrival time, role.
2. Each parent gets a same-day morning reminder (8am local, never earlier) with the location and a contact.
3. After the event, the teacher taps "Mark hours" — sets the actual hours each parent contributed (defaults to the slot duration; teacher can adjust if a parent stayed late or had to leave early).
4. Volunteer credit flows to the parent's family profile.

**Flow D — Recurring asks (operations staff):**
1. Librarian sets up "Library helper — Tuesdays 2–3pm" with 2 slots, repeats for 8 weeks.
2. System generates 8 weekly asks; parents sign up per week (we deliberately don't allow committing to all 8 in one click — life is unpredictable).
3. Parents who help 4+ weeks in a term get a quiet recognition (see "Notes for design" — recognition is named and specific, never a badge).

**Flow E — Family year-end acknowledgment (admin):**
1. Admin opens "Volunteer summary — 2025–26" near year-end.
2. Sees a list of families ranked by hours contributed (private to admin).
3. Admin sends a personally-written thank-you to top contributors (the form pre-fills with the family's name + total hours + a list of specific events; admin edits + signs). Never an auto-mailmerge.

## Edge cases & failure modes
- **Over-subscription.** When the Nth+1 parent tries to sign up, the ask is closed and they see "All slots filled — thank you for offering." They can opt to be on a waitlist; if a slot opens, they get one notification (not a race).
- **Last-minute drop-out.** Parent can tap "I can't make it" up to 24h before; the slot reopens. Within 24h, the system still allows withdrawal but pings the teacher with a one-line "X had to drop out — 1 slot reopened" so they can scramble.
- **No-show.** Teacher can mark "didn't attend." This does not appear as a public mark of shame — it's private. A pattern of 3+ no-shows in a year flags to the admin to have a private conversation, never to auto-block.
- **Parent who never volunteers.** Zero penalty. Zero nudge. We do not guilt parents into helping. Some families don't have the time, money for transport, or English fluency for chaperoning — and that's fine.
- **Background-check-required ask** (e.g., overnight trip, working with vulnerable students). Ask carries a flag; signup requires admin sign-off after verifying the parent's check is current. The parent doesn't see a rejection — they see "pending school confirmation."
- **Co-parent signups.** Either guardian can sign up; the system shows both names against the slot if both want to attend (e.g., chaperoning together). For accounting, hours credit the family, not the individual parent.
- **Parent volunteers across multiple children's classes.** Hours roll up to the family. No double-counting if one event covers two kids.
- **The ask is canceled** (weather, illness). Teacher cancels with one tap → all signed-up parents get a single calm notification with the reason. Hours are not credited (it didn't happen).
- **Sensitive ask** (e.g., supporting a bereaved family, a kid going to hospital). These should not be public volunteer asks — there is a separate private support channel via the counsellor. The volunteer board is for *operational* needs.
- **Parent of a fee-defaulter family.** Treat the same as anyone else. Volunteering is not contingent on fee status, and we explicitly do not surface fee status to teachers in the volunteer flow.

## Acceptance criteria (build checklist)
- [ ] Teacher can post an ask in ≤ 45 seconds on a phone (measured).
- [ ] Ask supports: title, description, date+time, location, slots, audience scope (section / grade / school), prerequisites flag, optional background-check requirement.
- [ ] Parent board defaults to the right audience for the parent (their child's section first, then grade, then school-wide); never shows asks they're ineligible for.
- [ ] Sign-up is a single tap → confirm modal. No multi-step form.
- [ ] Slot count enforced server-side; over-subscription gracefully degrades to waitlist.
- [ ] Same-day reminder sent at 8am local (parent's preferred time zone respected); no earlier.
- [ ] Hours credited to family profile; year-end roll-up visible to admin only.
- [ ] Withdrawal up to 24h before is free; later withdrawal pings the teacher.
- [ ] Cancellation by teacher sends one notification per signed-up parent with the cancel reason.
- [ ] Background-check-required asks gate signup behind admin verification.
- [ ] Privacy: no public list of "top volunteers." No leaderboard. No badges on a parent's public profile.
- [ ] Year-end admin thank-you tool pre-fills with family name + hours + events but requires admin to type/edit the message and sign before send.
- [ ] All volunteer activity is exportable to the family's record (a PDF "ways we helped this year" appears in the Yearbook archive, if the family opts in).
- [ ] Quiet hours respected for all volunteer notifications (no pings 9pm–7am).
- [ ] Recurring asks generate per-week slots; no "commit for the whole term" mass-signup.

## Out of scope (v1)
- A skills marketplace (parents listing professional skills the school can tap into). Worth exploring later but invites complexity around verification and fairness.
- Volunteer applications with essays, references, or interviews.
- Public-facing "wall of volunteers" or "parent of the year" awards. Hard no.
- Hours-based rewards (fee discount for hours volunteered). Volunteering should never become a transaction.
- Background-check workflow itself (uploading documents, running verification). v1 only flags the requirement; the check happens off-platform and admin marks it complete.
- Volunteer matching by interest/skill ("this parent is a doctor, surface health-related asks"). Too easy to go wrong; opt-in only in v2.
- Photos of volunteers at events. Privacy nightmare; revisit later.
- Volunteer hours integrated into students' community-service requirement (some schools have this; treat as v2 because audit + verification are subtle).
- Auto-recurring annual asks ("you helped at sports day last year — sign up again?"). Feels manipulative; ask afresh each year.
- Volunteer chat / discussion forums per event.
- Vendor / external volunteer management (e.g., a yoga studio offering a free class). Out of scope; that's a partnerships flow.
- Streaks, "you've helped 4 weeks in a row!" prompts. Same anti-pattern stance as the rest of this feature set.
- Inter-family comparison ("the Sharma family has volunteered 12 hours, the Iyer family 4 hours"). Hours are private to admin only.

## Open questions
- Do we let parents post asks (e.g., "I'm organizing a parent-led STEM club — need 3 more parents")? (Lean: no in v1 — every ask should come from a school role. v2 may add a "parent initiative" lane with admin moderation.)
- Should there be a per-event "what was needed vs what we got" reflection from the teacher, for institutional memory? (Lean: optional 1-line, surfaces in admin's year-end roll-up.)
- How do we surface a thank-you from the teacher to the volunteers post-event without it feeling rote? (Lean: a free-text 2-sentence note per parent, optional, sent as part of the next weekly digest. Stylistically similar to kudos but distinct.)
- Do we expose volunteer-hours to colleges as part of a student's transcript when their parent volunteered for school events? (Lean: no — the hours belong to the parent, not the student. Mixing them is a misrepresentation.)
- For multi-school families (the parent has children in multiple grades), do we deduplicate the volunteer board to avoid showing the same school-wide ask twice? (Lean: yes; one card per ask, audience filter is union of all their children's contexts.)

## Notes for design
- **Tone:** "here's a way to help if you'd like to" — never "we need you, sign up now." Persona docs flag attention-grab patterns and guilt-driven engagement as off-limits (parent.md:74, the deliberate ClassDojo-style calm).
- **The parent board** is a quiet list, not a marketplace. No urgency colors (no red "URGENT — 1 slot left!"). A "1 slot left" badge can exist, but in calm neutral tone.
- **No badges, no totals on the parent's public-facing chrome.** A parent should never feel they're being scored.
- **Year-end admin thank-you:** the persona doc's "editorial monthly report" voice (admin.md:256) applies here. A printed thank-you should feel like a head-of-school note, not a mailmerge.
- **Recognition lane:** if a family has contributed significantly (admin's discretion), the admin's hand-written thank-you can mention specific events. This is the *only* recognition surface — there is no badge on the parent profile, no public list.
- **Density on the teacher's "post an ask" screen:** one screen, ~6 fields, with smart defaults (date defaults to two weeks out, audience defaults to "this section," location defaults to the school address). Most asks should be posted in under 45 seconds.
- **Accessibility:** signup is operable with a single switch; the slot count is announced when focus enters the card; "I can help" button has a clear, descriptive accessible label including the date.
- **Multilingual:** asks are written in the teacher's language and translated to the parent's preferred language with a small translate button. Date/time displays follow parent's locale (12h vs 24h).
- **Low-bandwidth:** board renders fully without thumbnail images; each ask is a text card by default.
- **Mobile-first:** parents are on phones (parent.md:5 — "phone version doesn't show grade reports" — we will not repeat that mistake).

Next: ux-designer for the teacher's "post an ask" screen and the parent board layout.
