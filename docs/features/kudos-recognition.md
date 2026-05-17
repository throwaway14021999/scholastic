# Kudos — Specific Recognition (Peer & Teacher)

**Pillar:** Communicate (primary), Run (secondary — staff appreciation), Learn (tertiary — character/competency signals)
**Primary persona(s):** Teacher (author), Student (author + recipient), Operations Staff (recipient — explicit), Parent (read-only, weekly), School Admin (curator)
**Status:** proposed

## Problem
Schools run on small kindnesses that are almost never recorded. A Class 7 kid talks down a Class 4 kid who's crying at the gate; the librarian stays late to find a project book; a substitute teacher rescues a lesson without fanfare. Today these vanish — they live in the teacher's memory or a passing "thanks" at dismissal. ClassDojo proved that positive recognition is the most loved feature in any school product (parent.md:173, "ClassDojo nails the parent's emotional UX — calm, positive"), but it turned into point-farming. We want the opposite: recognition that is **specific, named, and rare enough to mean something.** Success looks like: a parent gets one note a fortnight that says "Mrs. Iyer noticed Diya helping a new student find her locker" — and frames it on the fridge. Staff also receive kudos, because they almost never do.

## Key user stories
- As a **teacher**, I want to write a one-sentence kudos to a specific student for a specific thing I observed, so the recognition is earned and concrete.
- As a **student**, I want to send a kudos to a classmate (rate-limited and moderated), so peer kindness is a normal habit, not a popularity contest.
- As a **student**, I want to send a kudos to a staff member (the librarian, the bus monitor, the janitor) so the people who hold the school up get seen.
- As a **parent**, I want to read kudos about my child in a calm weekly digest, so I can read it to them at dinner — not as a real-time anxiety-inducing ping.
- As a **school admin**, I want a per-term roll-up of kudos by section and theme (kindness, effort, leadership), so I can see the texture of the year without surveilling individual children.

## Core flows (happy path)

**Flow A — Teacher sends a kudos (1 screen, ~20 seconds):**
1. From the student's profile or the class roster, teacher taps "Kudos" on a name.
2. A simple form: pick a *theme* from a short fixed list (Kindness · Effort · Curiosity · Leadership · Resilience · Helping the school), write **one sentence** describing what happened (max 280 chars, hard cap).
3. Tap send. The kudos enters the queue. No badge animation, no confetti, no haptic.

**Flow B — Student sends a peer kudos (1 screen):**
1. Student opens "Send a kudos" from their Today screen footer (a quiet entry, not a CTA).
2. Picks a recipient from their section or grade roster, picks a theme, writes one sentence.
3. Submits. The kudos enters a *light moderation queue* (homeroom teacher reviews — see below). Student is rate-limited to **3 outgoing kudos per week**.

**Flow C — Student sends a staff kudos:**
1. Same as Flow B but the recipient picker shows staff (teachers, ops, support). No rate limit between student-→-staff kudos beyond the same 3/week pool.
2. Staff kudos bypass class-teacher moderation; they go to an admin-curated digest (so a kid can't kudos the principal for fun out of context, and so genuinely meaningful ones land prominently).

**Flow D — Moderation (homeroom teacher, ~10 seconds per item):**
1. Homeroom teacher sees a "Kudos to review" tray during the day. Each item shows: from-student, to-student, theme, sentence.
2. Three options: *Send* (default), *Send with a small edit* (typo fix or de-escalate sarcasm), *Decline with a note to the sender* (kept private — "this read more like teasing; try again").
3. Decline does not count toward the sender's quota.

**Flow E — Receiving a kudos (no app required):**
1. Recipient does **not** get a real-time push. Kudos accumulate.
2. Recipient sees them on their Today screen as a quiet "3 kudos this week" line, opens to read.
3. Parent sees kudos for their child only in the Friday weekly digest (parent.md:191 — "Calm weekly digest instead of grade firehose"). The digest is a single human-readable paragraph: "This week, Mrs. Iyer noticed Diya helping a new student find her locker. Aanya from 7B sent her a kudos for sharing notes when Diya was out sick."
4. Staff recipients receive a *Monday morning* digest — never end-of-day, never weekend.

## Edge cases & failure modes
- **Sarcastic or mean "kudos."** Moderation tray (Flow D) is the primary defense. If a student submits one that the teacher declines, the sender gets a one-line nudge ("try again with what they actually did well"). Three declines in a term triggers a private homeroom-teacher conversation, not a system punishment.
- **Recognition farming** (a kid trying to game peer-popularity). Rate limit (3/week) is the structural defense. There are **no leaderboards, no totals visible to peers, no streaks**. A student's own kudos-received count is visible only to them and their parent, never to classmates.
- **Teacher writes a kudos that is actually a complaint.** Themes are positive-only. The form rejects negative framing via a soft check ("This sounds like feedback, not a kudos — would you like to record a *progress note* instead?"). Progress notes are a separate teacher feature.
- **Student receives no kudos all term.** The admin's term roll-up surfaces a list of students with zero kudos to the homeroom teacher (privately, never to parents). The intent is for the teacher to find one specific thing to recognize — never to manufacture pity-praise.
- **A staff kudos lands during a controversial week** (e.g., a teacher recently disciplined). Admin curator can hold the kudos for the next digest cycle, with a note to the sender: "We'll feature this next week."
- **Parent of recipient is a co-parent / split household.** Both parents receive the digest. Kudos are read-only for parents; they cannot send back, edit, or comment in v1.
- **Recipient is a substitute teacher / part-time staff** who doesn't have an account. The kudos is held; if they return or get onboarded, they see them on first login. Otherwise it's read aloud by the admin at the next staff assembly.
- **A student deletes their account** (transfer out). Their sent kudos remain visible to recipients (with name preserved); their received kudos are exported as a PDF artifact, then archived.
- **Two-way edit attempts.** Sender cannot edit a kudos after moderation has passed. Recipient cannot remove or hide a kudos from their own record. Admin can soft-archive in extreme cases (with audit trail).

## Acceptance criteria (build checklist)
- [ ] Teacher can send a student kudos in ≤ 30 seconds from a class roster (measured).
- [ ] Student kudos form rate-limits to 3 outgoing per rolling 7-day window (declined items do not count).
- [ ] Themes are a fixed list of ≤ 8 positive categories; no free-form theme entry; themes are translatable.
- [ ] Hard cap of 280 characters on the kudos body; a soft warning at 240.
- [ ] Homeroom teacher sees a moderation tray with 3 actions (Send / Edit-and-send / Decline-with-note). Average decision time target: ≤ 10s.
- [ ] Decline note is private to the sender; never visible to the would-be recipient.
- [ ] Recipient pages show kudos chronologically; no totals badge on the app icon, no per-day count splash.
- [ ] Parent receives kudos only in the Friday 5pm weekly digest; no real-time push.
- [ ] Staff recipients get a Monday morning digest; never on weekends.
- [ ] Admin term roll-up shows: total kudos by theme, by section, "students with zero received this term" (private to homeroom), "staff with zero received this term" (private to admin) — both as gentle prompts.
- [ ] All kudos are exportable as part of the student's profile PDF and year-end yearbook artifact.
- [ ] No leaderboards, no rankings, no comparative visualizations exist anywhere in the product.
- [ ] Recipient cannot delete a received kudos; admin can soft-archive with a logged reason.
- [ ] Quiet hours strictly enforced (parent digest 5pm Fri local time; staff digest Mon 8am local time).

## Out of scope (v1)
- Emoji reactions, comments, or "this made my day" responses on kudos. Recognition is one-way and intentional.
- Public school-wide feed of kudos ("see what's happening at St. Edmund's this week"). The texture is private to the recipient and their family.
- Auto-suggested kudos from grade or attendance data ("Aarav improved in Math this week — send a kudos?"). The whole point is human noticing, not algorithmic noticing.
- Kudos-of-the-week / kudos-of-the-month awards. No singling out.
- Anonymous kudos. Everything is named — recognition has a face.
- Categorization of *negative* events ("warnings," "demerits") in the same system. There is a separate behavior/discipline module; we do not mix the two surfaces because mixing trains people to read kudos with anxiety.
- Bulk kudos ("send a kudos to the entire 4B class"). One-to-one only. v2 may consider "one teacher → one club" for season-end recognition.
- AI-suggested kudos copy. Voice has to be the teacher's.
- Parent-to-teacher kudos. Adults thanking adults belongs in a separate communications surface; we'd rather get it right than mix audiences.
- Houses or section rivalries influencing kudos (deliberately decoupled from the House system feature — see `house-system.md`).
- Streaks, "you've sent a kudos every week for 6 weeks!" prompts.

## Open questions
- Do we display the *sender's* name on a peer kudos to the recipient (e.g., "Aanya kudosed you for X"), or only to the parent/teacher? (Lean: yes, named to recipient — anonymous breeds suspicion. But sender's class section is hidden so it doesn't become a popularity metric.)
- Should declined kudos still be visible to the moderating teacher's senior (HOD/admin) for pattern detection (e.g., a kid who keeps trying to send mean ones)? (Lean: yes after the third decline in a term, with a private note, not auto-escalation.)
- Should staff-→-student kudos count toward the teacher's appraisal / observation evidence? (Lean: optionally yes if the teacher tags it as such — but never automatically aggregated into a number.)
- How do we handle Class 1–3 where students can't write meaningfully? (Lean: peer kudos disabled below Grade 4; teacher-→-student still works fully.)

## Notes for design
- **Tone of the UI:** like a handwritten thank-you card, not a like button. Serif body text for kudos cards (Fraunces or similar), generous line-height, no avatars overpowering the words. The *sentence is the artifact*.
- **No celebration animation.** No confetti, no haptic on receive, no "🎉" emoji. The persona docs name attention-grab patterns as anti-features ("Snapchat streak warning," student.md:15; "doomscrolling," student.md:29). We do the opposite.
- **No counters in the chrome.** No "12 new kudos" badge on the nav. The user finds them by going to look.
- **The moderation tray** must look like a calm inbox, not a buzzer. Three actions, equal weight, default is *Send* (so the friction is to decline, not to approve — most peer kudos are sincere).
- **Themes:** keep the icons minimal — a small dot in a category color, never illustrated mascots. Themes should read as *human virtues*, not as XP categories.
- **Accessibility:** read-aloud must be available for kudos cards (a parent reading to their pre-literate child should be one tap). High contrast on the parent digest. Screen-reader: each kudos is announced as one coherent sentence including theme + sender + body.
- **Density on the parent digest:** prose paragraph format, not a list of cards. The persona doc names "TL;DR · Date · Ask · Money · Location" as the right shape for announcements (parent.md:187), but kudos are the opposite — they should be prose, because the human texture *is* the value. The contrast is intentional.
- **Multilingual:** kudos are written in the sender's language, displayed to the recipient in the same language with a translate-on-tap button. We do **not** translate proactively — a Hindi recognition reads warmer in Hindi.

Next: ux-designer for the kudos send form, the moderation tray, and the parent weekly-digest layout.
