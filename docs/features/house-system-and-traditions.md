# House System & School Traditions

**Pillar:** Communicate (primary — shared rituals and identity), Run (secondary — assembly + event ops), Attend (tertiary — house-day participation)
**Primary persona(s):** School Admin (custodian of the house system + calendar of rituals), Teacher / House master (curator of in-house life), Student (member), Parent (read-only audience for milestones)
**Status:** proposed

## Problem
Most schools have houses — four colors, century-old names, a half-remembered crest on the assembly stage — and they do almost nothing in software. Today house life means: a paper points board in the corridor that nobody updates, a "house captain" announcement once a year, and a Sports Day where points are tallied on a clipboard. The student persona doc names the gap obliquely ("the app doesn't know you're a person," student.md:98). The admin persona names "no memory of soft history" (admin.md:120) and the desire for institutional narrative. What's missing is a **light-touch house identity** that surfaces the rituals — assembly readings, Founder's Day, House Day, inter-house events — without turning into a point-grinding leaderboard. Success looks like: a Grade 6 student knows she's in Aravali House, sees Aravali's quiet color on her Today screen, knows the upcoming inter-house quiz is on Friday, and reads the head of house's once-a-term note over breakfast. The points board is a small footnote, not the screen.

## Key user stories
- As a **student**, I want to know which house I'm in, who my house captain is, and what's happening in our house this term, so I have a small additional belonging beyond my section.
- As a **house master** (teacher), I want to post a one-screen note to all my house members 1–2 times a term, so house life has a voice without becoming spam.
- As a **school admin**, I want to define the houses, assign students (auto-balanced across grades + sections), and configure a yearly rhythm of house events, so the system reflects the school's actual traditions.
- As a **student**, I want to see upcoming house events on my Today screen, so I don't miss the inter-house debate or the assembly turn my house is leading.
- As a **parent**, I want to know my child's house and see house milestones in the calm weekly digest, so I have texture to ask my child about over dinner.
- As a **school admin**, I want a per-year archive of "who was head of house," "what we did," "what we won and lost" — so when the principal retires, the institution's memory doesn't walk out with her (directly named in admin.md:120).

## Core flows (happy path)

**Flow A — Admin configures houses (one-time, ~5 min):**
1. Admin opens "Houses" in the school configuration.
2. Defines 2–6 houses with: name, color (from a calm palette), motto (optional), crest (optional image).
3. Assigns students: by default the system *auto-balances* across grades, sections, and gender, with a "keep siblings in the same house" toggle (default on).
4. Appoints house masters (1 teacher per house) and house captains (typically Grade 11–12 students, 1 per house, optionally 1 vice).

**Flow B — House master posts a note (1 screen, ~2 min):**
1. House master opens the house page → "Post a note."
2. One field: a short message (up to ~500 chars), optional inline image, optional event link.
3. Posts. Members see it next time they open the app; parents see it in the next weekly digest (never as a real-time push).
4. Rate-limited to 2 posts per house per term (hard cap). House life is not a feed.

**Flow C — House event happens (1–2 screens for the organizer):**
1. Admin or coordinator creates an event ("Inter-house Quiz, Friday Oct 18, 2pm, auditorium") with participating houses and slots.
2. Each house master nominates participants from their house roster.
3. After the event, an organizer logs the outcome: 1st, 2nd, 3rd, 4th (or whatever placements are relevant). They may add a short "what happened" paragraph — optional.
4. The result becomes part of the year's house archive. Points (if the school uses them — see Flow D) are tallied silently in the background.

**Flow D — Points (the controversial one — must be opt-in and quiet):**
1. School can opt to use a points system; default is **off**.
2. If on, events carry default point values (1st=10, 2nd=7, 3rd=5, 4th=3 — configurable per event) plus a small opt-in "spot points" budget per house master per term (max 50 points / term total, awarded with a *reason sentence* — see "Notes for design").
3. House standings are visible on the *house page only*, not on the Today screen, not in notifications. The standings refresh once a week (Monday morning), never live.
4. End of year: the winning house gets one shared digital certificate + a line in the school annual ("Aravali House — 2025–26"). No trophies surfaced in software; trophies live in the corridor.

**Flow E — Annual ritual (Founder's Day, House Day, end-of-year):**
1. Admin uses the calendar to schedule a *House Day* once a year. Teachers and students see the day called out on their Today screen with the house colors as the chrome accent for that single day only.
2. House Day events (assembly performance, dress code, picnic, charity drive) appear on the calendar.
3. End-of-year house archive page captures: house master, captain, vice-captain, events held, results, head's note. This becomes a permanent year-page in the school's history.

## Edge cases & failure modes
- **A student doesn't want to be in the assigned house** (rare; sibling preference, or transfer student joining mid-year). Admin can move a student manually with one-line justification (logged). Re-assignment more than once per year requires admin sign-off.
- **A house master leaves the school mid-year.** A replacement is appointed; the previous master's posts remain attributed. The house page shows continuity.
- **A house consistently loses every event.** Standings page surfaces this as flat text without dramatization. No "Aravali in last place!" copy. We do not pile on. House masters get a private prompt: "Aravali has placed 4th in 3 events — consider an event-type they're stronger in?"
- **A teacher attempts to use points as discipline** ("I'm taking 5 points from your house for being late"). Hard-prevented at the system level: points are *only awardable*, never deductible by individuals. Admin can manually adjust the standing with a logged reason in cases of disqualification.
- **Spot points become a popularity instrument.** Each spot-point award requires a 1-sentence reason from the master ("Riya stayed back to help reset the auditorium"), and the awarding history is reviewable by admin. Master is capped at 50 points / term.
- **Parent doesn't understand the house system.** First post-assignment notification to parent includes a one-paragraph explainer with the school's tradition framing, in their preferred language.
- **Cross-school sibling families.** If the school doesn't run houses (small primary, for example), the entire feature is hidden — no orphan "House: none" badge anywhere.
- **Inter-house event has unequal house participation** (one house only had 2 willing students out of 4 slots). Event still runs; result page shows the participation count alongside placements so the standing isn't read out of context.
- **A student transfers in mid-year.** Auto-assigned to the house with the fewest current members in their grade (then balanced for gender if relevant). They don't bring or take points.
- **Houses with names tied to colonial/contested figures.** This is a school-level decision; the system is name-agnostic. We support renaming a house mid-year with the old name preserved in the archive.

## Acceptance criteria (build checklist)
- [ ] Admin can configure 2–6 houses with name, color, optional motto, optional crest.
- [ ] Auto-balance algorithm distributes students across houses by grade, section, and (configurable) gender; keeps siblings together by default.
- [ ] Each student's profile shows their house quietly — color dot + house name, never animated or splashy.
- [ ] House master can post ≤ 2 notes per term per house (hard server-side limit).
- [ ] House page shows: members count, current master, current captain + vice, upcoming events, archive of past terms.
- [ ] Points system is OFF by default. If enabled, deductions by individuals are prevented at the API level.
- [ ] Spot-point awards require a one-sentence reason (max 200 chars) and are capped at 50 points per house master per term.
- [ ] House standings appear only on the house page, never on home screens or notifications. Refresh weekly (Monday 8am local).
- [ ] House notes appear in parent weekly digest (Friday 5pm), never as a real-time push.
- [ ] House Day calendar mark applies a single-day chrome accent in the house color on members' Today screens (theme tinted, never overlay or popover).
- [ ] End-of-year house archive page is generated; persists across years; admin can write a one-paragraph year-summary per house.
- [ ] Cross-house comparison views are limited to one screen on the house page; there is no school-wide "ranking" view in the chrome.
- [ ] Disabling the feature (a school that doesn't have houses) hides every trace — no orphan UI elements.

## Out of scope (v1)
- House-specific chat / discussion forums.
- House merchandise, store, or commerce of any kind.
- House-versus-house live leaderboards on a TV screen in the foyer. (Schools can build that themselves with our export; we don't ship it.)
- Real-time push notifications about house standings changing.
- Daily / weekly "house of the day" recognition.
- Auto-suggested house assignments based on personality or interest. Hard no — feels like a sorting hat in production, and it's the wrong values signal.
- Cross-school inter-house leagues. (Same dynamic as Sports — separate feature later.)
- Avatars or mascots with progression. The crest is static.
- Custom themes per house (full color palettes overriding the app chrome). Single-day accent on House Day is the only chrome change.
- Inter-house competitive academic rankings ("Aravali has the highest average grade"). Hard no — academic comparison by house is a road to humiliation.
- Houses for kindergarten / very young grades unless the school explicitly opts in.
- Streaks for "consecutive events your house has won."
- House-based fundraising drives (interesting but invites a separate set of compliance questions; defer to v2).

## Open questions
- How do we treat existing schools whose physical houses don't translate cleanly to software (e.g., 8 houses with overlapping membership for different events)? (Lean: support up to 6 houses in v1; schools with more can collapse or pick the 4 most active.)
- For schools that don't traditionally have houses but want to introduce them, do we provide a "starter pack" of templates? (Lean: yes — 4 calm, regionally-aware name sets and palettes, but never auto-applied.)
- Does the head of house's term-end note count toward the Yearbook (see `yearbook-growth-journal.md`)? (Lean: yes, included in the school-wide annual but not per-student volumes by default.)
- Should we ever allow a student to *opt out* of being publicly identified with a house? (Lean: their house appears on their own profile but is not surfaced on rosters or assemblies if they request privacy — admin handles per-student.)
- Should there be a "house master's diary" — a private space for the master to keep informal notes? (Lean: no in v1; we shouldn't add UX surface for that until a master has asked for it.)

## Notes for design
- **The whole feature is a backdrop, not a foreground.** A student should know their house and feel quietly part of it without the app reminding them every session. Compare ClassDojo's deliberate restraint (parent.md:173) — we're going further.
- **Color discipline.** The house palette must work alongside the calm editorial-scholarly Scholastic palette. We're not painting the app red on a Tuesday because Rohini won an event.
- **Points UI is bottom of the hierarchy.** If the school turns points on, the standings show as a quiet table on the house page — same typography as the gradebook, no progress bars, no animated counters. It should read like a cricket scorecard in a newspaper, not a video-game scoreboard.
- **No streaks. No daily check-ins. No "your house misses you."** Hard rules.
- **House master's note** typography: serif body, generous leading. The voice of a head of house writing once a term should land like a letter, not a slack message.
- **House Day chrome accent** is a single-day, single-pixel-of-tint thing — the house color appears as a thin top border or a subtle accent on the date string, never a full theme reskin. Editorial design discipline.
- **Accessibility:** house color is *always* paired with the house name; color is never the sole signifier. Color contrast meets WCAG AA for the chrome accent on House Day.
- **Multilingual:** house names usually don't translate (they're proper nouns) but mottos and notes do. House master's note ships in the master's language with translate-on-tap.
- **Archive page** of past years should feel like a school's history page in a hardback annual — listing of years, masters, captains, marquee events. The school's institutional memory becomes something you can scroll, not something locked in a retiring principal's head.

Next: ux-designer for the house page (member-side) and the house master's "post a note" screen; visual-designer for the palette system + the House Day chrome accent + the archive page typography.
