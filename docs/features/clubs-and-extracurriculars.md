# Clubs & Extracurriculars

**Pillar:** Run (primary), Attend (secondary — co-curricular attendance), Communicate (announcements scoped to a club)
**Primary persona(s):** Operations Staff / Activity coordinator (author), Student (joiner), Teacher / Coach (club lead), Parent (consent + visibility), School Admin (oversight)
**Status:** proposed

## Problem
Clubs are where a school stops being a building of classrooms and starts being a place a kid belongs. Today they live in a different universe from the SIS: signup is a paper form on a Wednesday at lunch, attendance is a notebook the coach keeps in her bag, and the parent finds out their child quit Robotics two months after the fact. Every persona doc names this gap — the student's "profile beyond grades: clubs, sports, projects" (student.md:189), the parent's "what was learned, what's next week" (parent.md:191), the admin's "no memory of soft history" (admin.md:120). Success looks like: a kid sees their three clubs on their Today screen, the coach takes attendance in 10 seconds, and the activity shows up on the year-end transcript without anyone re-typing.

## Key user stories
- As a **student**, I want to browse active clubs and join the ones that fit my schedule, so I can build a school life beyond classes.
- As a **club lead** (teacher or staff), I want to publish a season — meeting cadence, capacity, age range, materials needed — so families know what they're signing up for.
- As a **parent**, I want to consent to a club (cost, time, off-campus risk) in one tap and then see meetings on the same calendar as homework, so I stop discovering activities retroactively.
- As a **club lead**, I want to take attendance for a meeting in under 15 seconds, so the rhythm of the club is light, not bureaucratic.
- As a **student**, I want my club participation to be a curated entry on my profile (with the lead's sign-off), so it shows up in transcripts and college apps without me chasing.
- As a **school admin**, I want to see which clubs are under-enrolled, which have a waitlist, and which never met after week 3, so I can rebalance the co-curricular calendar each term.

## Core flows (happy path)

**Flow A — Club lead opens a season (1 screen):**
1. Coach taps "Open a season" on the club's page.
2. Fills: cadence (e.g., Tue + Thu 3:45–4:45), term dates, capacity, age/grade range, cost (if any), materials, off-campus flag (yes triggers parent e-consent).
3. Publishes. The club appears in the student-side discovery list.

**Flow B — Student joins (1 screen):**
1. Student opens "Clubs" tab, sees a grid of seasons open for joining, filtered to grade-eligible by default.
2. Taps Robotics Club → preview card shows lead, meeting times, materials, capacity remaining, current member count, "what we did last season" (one sentence written by the lead).
3. Taps "Request to join." Status moves to *Pending parent consent* if under 18 or *Pending lead approval* if the club has audition/selection.
4. Parent gets one notification: title is "Diya wants to join Robotics Club — Tue + Thu 3:45–4:45, no cost, on-campus." Two buttons: *Approve* / *Discuss with Diya*.
5. On approval, meetings appear on the student's Today screen and on the parent's weekly digest.

**Flow C — Attendance at a meeting (1 screen on coach's phone):**
1. Coach opens the club page on the day of a meeting; today's session is pinned at top.
2. Roster appears with photos; default state is "all present." Coach taps the few who didn't come.
3. Optional 1-line "we did X today" — if entered, it becomes the season's micro-log. If skipped, nothing is logged, no nag.

**Flow D — End-of-season sign-off:**
1. At season end, the lead sees a list of members with attendance % and a *Recognize* field per student (free-text, max 200 chars).
2. Lead writes a short specific line per student who earned one (lead's discretion — not every student gets one, and that's fine). Skipping is the default.
3. Recognized entries flow to the student's profile and Yearbook / Growth Journal artifact for the year. The student's transcript shows membership + attendance %. Recognition lines are optional, visible, never anonymized.

## Edge cases & failure modes
- **Student joins, never shows up.** After 3 missed consecutive meetings, the lead gets a quiet prompt: "Move Aarav to *inactive*?" Not auto-removed. Student can rejoin without re-applying for the same season.
- **Club lead never publishes a season but the club exists historically.** The club's profile is read-only "on hiatus" — does not show in discovery, but past members keep the membership on their record.
- **Parent withholds consent.** Student sees a clear "Awaiting your guardian's go-ahead" state with a one-tap *nudge guardian* (rate-limited to once per 24h). Never silently shows the club as joined.
- **Capacity reached mid-flow.** Student is offered the waitlist with their position. Auto-promoted from waitlist when a slot opens; parent reconsents only if the original consent was older than 30 days.
- **Off-campus club** (e.g., volunteering at a shelter) requires a separate e-consent template with the address, transport plan, supervising adult, and emergency contact.
- **Club lead leaves the school.** Admin gets a "Robotics needs a new lead by date X or the season closes" prompt. The data does not vanish; the club page shows "between leads" and members are notified.
- **Two clubs at the same time slot.** When a student joins a second, the app surfaces the conflict explicitly with the student's existing club name and date — student chooses, never silently double-books.
- **Cost-bearing club for a fee-defaulter family.** Admin can flag clubs that require fee clearance; if so, joining requires a green from finance, and the message to the parent is private and not stigmatizing ("we'll pause this signup until the term fee is settled — please reach the office").

## Acceptance criteria (build checklist)
- [ ] Student can browse open seasons filtered by their eligible grade range; closed/full clubs are visible but clearly labeled.
- [ ] Lead can publish a season with cadence, term dates, capacity, age range, cost, materials, on/off-campus flag — in a single form.
- [ ] Parent receives one TL;DR notification per join request (title carries the actionable summary; matches the parent persona's "Date · Ask · Money · Location" pattern).
- [ ] Attendance for a meeting can be taken in ≤ 15 seconds for a 20-person club (measured: default-all-present, tap exceptions).
- [ ] Each season generates a *participation record* per student with: club name, role (member / lead / vice-lead), attendance %, season dates, optional recognition line.
- [ ] Participation records flow to the student profile and are included in transcript exports.
- [ ] Admin dashboard shows, per term: total clubs, total seats, total members, % seats filled, clubs with attendance < 50% (a calm "needs your attention" list — no red shaming).
- [ ] Conflict detection: if a student attempts to join two clubs in the same timeslot, the conflict is shown by name before they can confirm.
- [ ] Quiet hours respected for all club notifications (no pings 9pm–7am except attendance-day reminders sent at 7:15am).
- [ ] Waitlist auto-promotion works with re-consent gate when consent is older than 30 days.

## Out of scope (v1)
- Public-facing club showcase pages (e.g., a website-visible "our clubs").
- Inter-school club leagues, tournament brackets, or championship records.
- Photo/video upload from meetings (sits in the Yearbook feature, see `yearbook-growth-journal.md`).
- Skill-based leveling, badges, or progression ladders within a club (deliberate omission — see "Notes for design").
- Auto-suggesting clubs to students based on interests (we have neither the data nor the right; let students choose).
- Payments for paid clubs (handled by the fee module; clubs link out, not in).
- Recurring multi-year membership rollover. v1 treats every season as fresh; multi-year continuity is a v2 concern once profiles are mature.
- External vendor-run clubs (Chess Academy etc.) — supported only as a flag, not a billing/scheduling pipeline.
- Streaks, attendance leaderboards, or "most active student" rankings. Hard no.
- Bulk-import clubs from a spreadsheet — leads create them by hand in v1.

## Open questions
- Should the *Recognize* field be visible to the parent immediately, or only as part of the year-end Yearbook artifact? (Lean: in the artifact, to make it feel earned rather than transactional.)
- For audition-based clubs (drama, choir), do we want a structured selection step (slot booking + decision) in v1 or treat it as off-platform with a manual "Approve / Decline" toggle? (Lean: manual toggle in v1.)
- How do we treat sports teams that have inter-house or inter-school fixtures? Same model with an added "fixture" object, or a separate Sports module? (Lean: same model in v1; fixtures are just meetings with a different label.)
- Does the *Lead* role have admin powers (add/remove members, edit roster) or is that the operations coordinator's job? (Lean: lead can mark inactive; only ops coord can remove or add unilaterally.)
- Should there be a per-club budget line item visible to the lead? (Lean: no in v1; finance owns budgets.)

## Notes for design
- **Tone:** warm, calm, never marketing-y. A club card should look like a library shelf-talker, not a Linkedin post.
- **No gamification.** No streaks, no attendance leaderboards, no "Aarav has 100% attendance for 8 weeks — celebrate!" pings. Persona docs explicitly flag streak-shaming and Strava-style guilt as anti-patterns (student.md:192, "Streaks — gentle, removable, not gamified into anxiety"). Recognition is *earned and specific* (a sentence from the lead), not algorithmic.
- **Density:** the student-side discovery grid is a *quiet shelf* — 2-up on mobile, ample padding, photo + lead name + cadence in 14pt body, never a CTA-heavy card.
- **Hierarchy on the meeting attendance screen:** roster is the screen; the "did we meet, did we cover X?" line is a single optional input *below* the fold. The lead is not interrogated.
- **Urgency cues:** only the parent's consent prompt carries any urgency (and even that uses neutral copy). Capacity-near-full is a calm "3 spots left," not a red counter.
- **Accessibility:** attendance roster must be operable with switch control (one-tap toggle per row); photos have alt text from the student record; meeting time strings use the parent's locale (12h/24h).
- **Multilingual:** club name, description, and recognition line are translatable; the *lead's voice* recognition lines should be preserved in their authored language with a translate-on-tap affordance, not auto-translated by default (a recognition in Hindi means more to the family than a flat English machine translation).
- **Low-bandwidth:** discovery grid should render fully without club thumbnails. Photo lazy-loads.
- **Privacy:** under-13 students cannot join a club without parent consent on the record (hard gate). Off-campus clubs require explicit re-consent each season.

Next: ux-designer for the three core flows (lead-publishes-season, student-joins, lead-takes-attendance) and the season-end recognition surface.
