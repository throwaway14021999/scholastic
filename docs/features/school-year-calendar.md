# School-Year Calendar

**Pillar:** Attend (cross-cutting with Communicate)
**Primary persona(s):** Admin (primary author), Teacher / Parent / Student / Staff (consumers), Operations Staff (transport, exam, ops)
**Status:** proposed

## Problem
Every persona asks the same question — "what's actually happening this term?" — and the school answers it five different ways: a PDF circular for parents, a Google Sheet for teachers, a WhatsApp message for "important dates," a wall poster in the staffroom, and the principal's personal Google Calendar for affiliation deadlines. Dates drift across these copies. PTM week gets announced, the exam date moves, the field trip is rescheduled — and someone always misses it. Today, when a parent asks "when's the next half-term?", the receptionist has to walk to the principal's office; when a teacher schedules a unit test, they don't know it falls the morning after Holi; when the exam coordinator locks the exam window, nobody warns them the senior debate competition is the same week. Success looks like: one canonical school-year calendar, with permissioned authoring, conflict detection, per-persona filtered views, and one-way subscription to every parent / teacher / student's phone calendar.

## Key user stories
- As an Admin, I want to plan the entire academic year on one canvas — terms, holidays, half-terms, exam windows, PTM weeks, festival days, sports days, field trips, board-deadline reminders — so that I see structural conflicts before they happen.
- As an Admin, I want the calendar to flag conflicts ("you've scheduled a unit test the day after a long weekend"; "this field trip overlaps with the prelim exam window"; "PTM is the same evening as the senior debate"), so that I lock a calendar that survives contact with reality.
- As an Admin, I want to publish calendar entries to specific audiences (whole school, single grade, single section, staff-only, transport-only, prospective parents) with one click, so that "what's this week" isn't a copy-paste from the master to seven WhatsApp groups.
- As a Teacher, I want to see *my* calendar — my classes, my exam invigilations, my PTM slots, school holidays, school-wide events that affect my classes — and subscribe it to my phone, so that I plan my own week against one source of truth.
- As a Parent, I want to see *my children's* combined calendar — school holidays, PTM bookings, exam dates, field-trip permission deadlines, dress-up days — filterable per child, and exportable to my Google / Apple calendar, so that I stop screenshotting circulars.
- As a Student (Grade 6+), I want to see my own calendar — today's periods (with substitutions), tests this week, assignments due, school holidays, the next exam window — so that I'm not relearning "what's happening" every morning.
- As an Operations Staff member (transport, exam, ops), I want event-driven calendars (no school = no buses; field trip = special transport; exam day = no bell schedule) to drive my logistics, so that I don't separately maintain a copy of "no school days."
- As an Admin, I want to "what-if" reschedule a major event (the field trip moves to next Tuesday) and preview the cascade — what other events conflict, which parents will need re-permission, what transport changes — before committing.

## Core flows (happy path)

**Flow A — Admin builds the academic year**
1. Admin opens "Calendar" → "Annual planner" → starts with a template (CBSE / ICSE / IB / State + custom).
2. Drops terms, holidays, half-terms onto the year-at-a-glance grid (12 month strip).
3. Marks board / affiliation deadlines (CBSE pre-board upload, ICSE board exam date) — these are read-only entries that affect downstream planning.
4. Adds school-defined events: PTM weeks, sports day, founder's day, exam windows (linked to the Exam Season Console), club competitions, field trips, prospectus open house.
5. Conflict panel surfaces issues in plain language; admin resolves or accepts each.
6. Locks the calendar; publishes to all personas with audience filters per entry.

**Flow B — Mid-term change**
1. A field trip needs to move from 12 Mar to 19 Mar. Admin clicks the event → "Propose reschedule" → picks new date → preview pane shows: 4 events that now conflict (a Grade 7 unit test, a PTM evening, a religious holiday for 14% of families), parent re-consent needed for 28 students, transport re-routing for Bus 4 + Bus 7, refund consideration for canteen.
2. Admin reviews, adjusts the unit test date, accepts the rest, commits.
3. System auto-notifies affected audiences with the change, prompts re-consent on permission slips, queues transport tickets, updates everyone's calendar subscription.

**Flow C — Parent / teacher / student consumes**
1. Parent opens "Calendar" tab → sees a month / week / agenda view, defaulted to "this week," per-child filter chips at top.
2. Each event shows: date, time window, audience, ask (e.g., "pack a packed lunch," "₹150 due"), location.
3. Parent taps "Subscribe" → gets an .ics URL or a one-tap Google / Apple add. From here, the parent's own phone calendar gets school events natively.
4. Teacher / Student do the same with their persona-filtered feed.

**Flow D — Cross-feature consumption**
1. The Exam Season Console reads the calendar to flag "the day before Holi" conflicts during schedule building.
2. The Substitute Coverage screen reads the calendar to know which days are no-school.
3. The Permission Slips feature reads the field trip entry to auto-prefill the slip's date / location / cost.
4. The Parent / Student / Teacher / Admin "Today" screens read the calendar to populate today's events.

## Edge cases & failure modes
- A "holiday for 14% of families" (e.g., Eid, Christmas in a Hindu-majority school) — calendar supports per-faith / per-region holiday tagging so it can flag but not block; admin decides whether to declare a no-school day or allow optional absence.
- Two events on the same evening targeting overlapping audiences — conflict surfaces with named overlap ("Grade 11 parents will need to choose between PTM and debate prelims").
- A board-deadline date changes from the affiliation body — admin can mark an event as "externally sourced; subject to change" and the calendar surfaces a quiet "verify with CBSE portal" pill on it.
- A weather closure / emergency closure declared at 6am — admin can mark a day as "school closed" retroactively (or pre-emptively); cascade fires (transport halts, attendance defaults to non-counting, in-app notice goes out).
- Parent doesn't subscribe to the .ics feed — they still see in-app calendar; .ics is a power-user nicety, not a requirement.
- A teacher creates a class-level event that conflicts with a school-wide event — calendar prefers the higher-scope event for display priority on the consumer's view but doesn't auto-cancel the smaller one.
- Daylight saving / time-zone shifts — irrelevant for single-school single-tz v1; flagged for future multi-region tenants.
- Field trip dependent on permission slips: if < 80% of slips return by deadline, calendar event shows "permission count" indicator to admin; doesn't auto-cancel.
- Religious / cultural sensitivity — admin can mark a holiday "observed by some families" with a non-judgmental tag.
- Long event running across multiple days (e.g., sports week, study tour) — calendar supports multi-day events that don't visually fragment.
- Past events — calendar archives but remains searchable; "this week last year" pulls prior cohort context.

## Acceptance criteria (build checklist)
- [ ] Calendar supports event types: Term boundary, Holiday (school-wide), Optional holiday (community-specific), PTM week, Exam window, Field trip, Sports / arts day, Festival / cultural day, Founder's / open house, Board / affiliation deadline, Class-scoped event (unit test, project showcase), Custom.
- [ ] Audience targeting per event: whole school, grade(s), section(s), staff group, transport route, custom group, single user.
- [ ] Admin annual planner view: 12-month strip view; month grid; week agenda; year templates per board (CBSE / ICSE / IB / State + custom).
- [ ] Conflict detection runs live: weekend / holiday adjacency to exams, two events same audience same slot, religious holiday clashes, exam-window overlap with non-exam events, paper-setter / staff unavailability.
- [ ] "Propose reschedule" preview shows cascade: conflicts, affected permissions, transport changes, attendance implications, fee implications.
- [ ] Publish & republish flow notifies affected audiences with a diff (what changed); supports "silent edit" for typos.
- [ ] Per-persona filtered views: Teacher (their classes, duties, PTM slots, school holidays), Parent (per-child filtered chips), Student (their grade, sections, exams), Staff (their role-relevant events).
- [ ] One-way .ics subscription URL per user (read-only, signed token); Google / Apple "add to calendar" deep-links per event.
- [ ] Calendar API surface for other features to consume: list events for date range × audience × type; subscribe to change events.
- [ ] Search across events (current + past); jump-to-date; "today" anchor.
- [ ] Audit log of every event create / edit / cancel / restore with actor + timestamp.
- [ ] Calendar honors school-year boundaries (archives prior years; "what happened this week last year" lookup).
- [ ] Emergency closure flow: admin marks a date "school closed — weather / emergency / inspection"; cascades to attendance defaults, transport, parent broadcast.

## Out of scope (v1)
- Two-way calendar sync (the .ics feed is read-only; parents can't *create* school events from Google Calendar).
- Booking individual rooms / resources off the calendar (separate facilities-booking feature).
- RSVPs / event registration with capacity limits (handled by the Permission Slips feature for trips and a separate sign-up for clubs).
- Multi-school district-level calendars.
- Federated calendar feeds from external sources (e.g., import the city's public school holiday list).
- AI suggestion of "good dates to schedule X" (we surface conflicts, we don't propose alternatives).
- Time-zone-aware multi-region.
- Print-friendly wall calendar PDF (v1 ships an export but not a Fraunces-typeset wall poster; that's a polish task).
- Calendar-based automation rules (e.g., "auto-pause fee reminders during exam week") — out of scope, but feature owners can read calendar state themselves.
- Per-event chat / discussion threads.
- Live attendance against an event (e.g., who came to sports day).
- Color customization per user.
- Recurring event editor with full RRULE complexity — v1 supports weekly / monthly simple recurrences; complex recurrences entered as series.
- Cross-school event sharing (e.g., regional sports meet).
- Calendar embedding on the public school website.
- Birthdays of students / staff as opt-in personal events.
- Astronomical / weather overlays.
- Differentiated calendars for boarders vs day scholars (single calendar with audience filters in v1).
- Calendar-based predicted load on staff ("you'll be over capacity in week 12").
- Personal annotations on shared events ("I'm picking up Aarav early that day").

## Open questions
- Should the .ics feed be per-persona or per-audience-tag — i.e., do parents subscribe once and get all their kids merged, or one feed per child? (Recommend: one merged feed per user with child tags in event titles.)
- How much "religious holiday" intelligence do we ship out of the box vs. let the school populate? (Recommend: ship a baseline regional pack — India / UK / US — that admin can edit.)
- Should teachers be able to create *any* event, or only class-scoped events that get auto-published to their students / parents? (Recommend: class-scoped yes; anything broader needs admin co-sign.)
- Where do we draw the line between "calendar event" and "announcement"? A long-form parent letter probably stays in announcements, but the dates inside it should be extractable into calendar entries.
- Should the calendar own the master timetable (period grid), or is that a separate feature that publishes day-level events into the calendar? (Recommend: timetable owns periods; calendar shows them as a thin layer; calendar doesn't author them.)

## Notes for design
- **Density:** The admin annual planner is dense, gridded, monospace-ish numbers, lots of typographic differentiation between event types. The parent / student view is roomy, agenda-style, with editorial typography and big "this week" focus.
- **Hierarchy:** Event cards lead with date, then type-color marker, then the *ask* (e.g., "₹150 due Thu," "Pack water bottle"), then full description. The ask is what parents glance for.
- **Urgency cues:** Conflict chips use muted amber + an explanatory phrase ("clashes with Holi for 14%"); never alarming red. "Externally sourced" entries (board deadlines) get a quiet pill, not a loud one.
- **Accessibility-critical:** Color-blind palettes for event-type swatches. Screen-reader semantics on month grid (each day a landmark). The agenda view should be the a11y default. Read-aloud on long event descriptions.
- **Two screens primary:** (1) Admin annual planner (desktop), (2) Per-persona calendar consumer view (phone-first with desktop scaling). Optional third: Cascade preview overlay for reschedules.
- **Editorial moment:** The "year-at-a-glance" view should feel like the inside cover of a paper school diary — Fraunces month headers, term ribbons, an editorial palette per term. This is the screen that prints to the staffroom noticeboard and never gets replaced because it looks too good.

Next: ux-designer for annual planner + cascade preview; tech-lead for the calendar API contract that other features (Exam Console, Permission Slips, Today screens, Substitute Coverage) will read from.
