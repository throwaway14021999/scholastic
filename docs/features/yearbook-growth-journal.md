# Yearbook & Growth Journal

**Pillar:** Learn (primary — curated artifacts of learning), Communicate (secondary — sharing with family)
**Primary persona(s):** Student (curator and primary audience over time), Teacher (contributor), Parent (read-only annual reader), School Admin (compiler of the school-wide volume)
**Status:** proposed

## Problem
A school year produces a thousand small things — a science fair photograph, a poem written in October, a club recognition, a teacher's note from PTM, the certificate from sports day, the first day of class photo — and they vanish. The student persona doc explicitly names this gap: "Profile beyond grades: clubs, sports, projects, certifications — owned by the student, exportable" (student.md:189). The parent's "no calm weekly digest, what was learned, what's next" (parent.md:191) hints at the same hole. The admin's "no memory of soft history" (admin.md:120) names it from above. What's missing is a **curated, end-of-year artifact** — not a feed, not a portfolio app, but a *thing the family receives* that says: this is who your child became this year. Success looks like: in late May, a 32-page PDF lands in the parent's inbox titled "Diya, Grade 7, 2025–26" — and they keep it.

## Key user stories
- As a **student**, I want a private timeline of the year's artifacts (work I'm proud of, kudos I received, clubs I joined, milestones), so I can look back and feel I had a year.
- As a **student** (Grades 9–12), I want to curate the entries that should appear in my year-end yearbook and on my college transcript, so I own the narrative of my own record.
- As a **teacher**, I want to flag a piece of student work as *yearbook-worthy* with one tap when I'm grading, so the best moments are captured at the moment they happen — not reconstructed in May.
- As a **parent**, I want to receive one beautifully-typeset end-of-year volume per child, so I have something to keep and revisit.
- As a **school admin**, I want a printable school-wide annual ("The St. Edmund's Annual 2025–26") that pulls highlight artifacts across all sections and clubs, so the institution has a year-book in the literal sense — and replaces the panicked April scramble.

## Core flows (happy path)

**Flow A — Teacher flags an artifact while grading (1 tap):**
1. Teacher is grading an assignment in the gradebook. They see a piece of work that stands out (not necessarily the highest mark — could be a strong revision, a thoughtful answer, a creative interpretation).
2. They tap a small bookmark icon labeled "Yearbook?"
3. A 1-line annotation field appears: "Why this stood out (1 sentence, optional)."
4. Save. The artifact is added to the student's private Growth Journal with the teacher's annotation. No notification is fired to the student or parent (it's a quiet contribution).

**Flow B — Student curates their journal (1 screen, periodically):**
1. Student opens "My Year" from their profile (not the home screen — this is a destination, not a notification target).
2. Sees a vertical timeline of the year so far: assignments teachers flagged, clubs joined, kudos received, recognized moments. Default: chronological.
3. For each entry, the student can: *Pin* (will appear in the year-end book), *Hide* (won't appear, never shown to anyone), or *Add a note* (their own one-sentence reflection — also optional).
4. Saves are silent. Nothing is shared at this stage.

**Flow C — End-of-year volume generation (admin + automated):**
1. In the last 4 weeks of the academic year, the system assembles a per-student PDF from the pinned + auto-included artifacts:
   - Class photo (if uploaded by homeroom teacher)
   - Three to five pinned work samples (with the teacher's annotation)
   - All received kudos (sorted by theme)
   - Club memberships and recognition lines
   - Student's own one-sentence reflection per term (if they wrote one)
   - One auto-generated narrative paragraph by the homeroom teacher (drafted from the data, editable — see edge cases)
2. Student gets a "preview your volume" notification 14 days before close. They can re-pin, edit reflections, ask for a teacher annotation to be removed (with a reason that goes to the homeroom teacher for review).
3. Homeroom teacher reviews + signs off per student (~3 min each).
4. Parents receive the volume on the last day of school as a typeset PDF in their inbox + a permanent archive entry in the app.

**Flow D — School-wide annual (admin):**
1. Admin opens "The St. Edmund's Annual" at the start of the final term.
2. The system suggests highlight artifacts across the school (broadly distributed across sections/clubs/houses — no per-section over-representation by default).
3. Admin curates: drops in, drops out, adds editor's notes ("This was the year we restored the courtyard garden").
4. Generates a beautifully-typeset school annual PDF — exportable for print, mailable to alumni and the board.

## Edge cases & failure modes
- **Student has very few entries** (a kid who flew under the radar, or transferred mid-year). The book is still produced, never with filler. Homeroom teacher gets a quiet "Aarav's volume has 3 entries — anything to add?" 3 weeks before close. If still sparse, the volume is short and honest. We do not pad.
- **Sensitive flagged work** (e.g., a personal essay about grief). Student can mark any entry as *private — never include*, hard-gated. Teachers can also mark an artifact as "personal — store but never publish."
- **Parent of a separated household.** Each authorized guardian receives their own copy of the volume. Co-parent visibility settings respected.
- **Student transfers mid-year out of the school.** A partial volume is generated at exit (covering up to that date), with the homeroom teacher's option to write a one-paragraph send-off. This becomes part of the Transfer Certificate packet (admin.md:53 — TC issuance).
- **Teacher leaves mid-year.** Their flagged artifacts persist with attribution preserved ("flagged by Ms. Aishwarya Menon"). The replacement teacher can add to the journal but cannot edit prior entries.
- **Student wants to remove a kudos from the volume** (e.g., a memory tied to a friendship that ended). Kudos can be hidden from the volume; the underlying kudos record is preserved on the school side but never re-appears in the published artifact. We bias toward the student's authorship of their own narrative.
- **Auto-generated narrative paragraph is wrong.** This paragraph is always *drafted*, never *published*. It enters the homeroom teacher's queue with an "Edit before sign-off" gate; nothing reaches a parent without a human signature.
- **The school doesn't have a class photo** (e.g., a remote-learning year, or a low-bandwidth school). Volume is generated without it; the layout adjusts so there's no empty slot.
- **Family doesn't speak English well.** The volume PDF has a parent-language version generated alongside the English original (translated using a high-quality model, but the student's own reflections and the teacher's annotations are *not* auto-translated by default — they ship in the authored language with side-by-side translation on a single page).

## Acceptance criteria (build checklist)
- [ ] Teacher can flag any gradebook entry, assignment submission, or class artifact for yearbook with ≤ 2 taps + an optional 1-sentence annotation.
- [ ] Student has a "My Year" view showing all entries chronologically; supports *Pin*, *Hide*, *Add reflection* per entry.
- [ ] Hiding an entry is hard-private: never appears in any export, audit, or admin view (except in the audit log noting it was hidden — no content).
- [ ] Per-student PDF generation is automated and produces a typeset document with: cover, class photo, pinned artifacts (with annotations), kudos by theme, club memberships, optional teacher narrative, student reflections.
- [ ] Per-student volume is reviewable + editable by the student (during a 14-day window before close) and signed off by the homeroom teacher.
- [ ] Parent receives the PDF on the last day of the school year via email + permanent in-app archive.
- [ ] School-wide annual generator suggests artifacts and supports admin curation in a single workspace.
- [ ] The auto-generated teacher narrative is never published without explicit homeroom-teacher edit + sign-off.
- [ ] Volume is exportable in the parent's preferred language alongside the original.
- [ ] All artifacts are accessible to the student for at least 7 years after graduation (read-only archive).
- [ ] No social sharing buttons, no "share to WhatsApp," no public link by default (private to family + school).
- [ ] No leaderboards, no "most pinned student," no aggregate counts visible to peers.

## Out of scope (v1)
- A live, ongoing public portfolio (the journal is private until the annual ships).
- Peer comments on entries (the student's journal is theirs alone in v1).
- Video artifacts in the published PDF (videos are referenced as QR links in v1, embedded in v2).
- Custom layouts per family (one good layout, well-typeset, beats ten configurable ones).
- AI-generated cover art per student. Cover uses a calm, consistent typographic treatment.
- Multi-year cumulative volumes (each year is its own artifact in v1; cumulative comes later).
- Alumni public profile pages (see Alumni feature, future).
- Yearbook signing / peer messages at year-end (we'd rather not turn this into a yearbook-signing social ritual yet).
- Real-time portfolio sharing with a college admissions office (handled by transcript export, separately).
- Photographs of students by other students (privacy nightmare; parents upload only via teacher proxy).
- Monetization (print + ship the volume) — defer to v2; v1 is digital PDF only.
- Theming, font selection, color customization. The aesthetic is editorial, not personalized.

## Open questions
- Should the student be able to add their own external artifacts (a poem they wrote at home, a photo from a family trip that ties to a school project)? (Lean: yes, with a "personal" tag and homeroom teacher visibility for review, but ship in v1 only if it doesn't bloat scope.)
- For Class 1–3, who curates? Teacher entirely, parent assists, or it's auto-pinned and the parent reviews? (Lean: teacher curates, parent reviews 14 days before close.)
- Do we include grade trends (per-subject sparklines) in the volume? (Lean: optional, off by default — the volume is about narrative, not metrics. Families who want it can toggle on.)
- How do we handle students who joined mid-year? (Lean: their volume covers their actual time at the school with a one-line "joined in November" framing.)
- Does the homeroom teacher's narrative paragraph have an AI starter? (Lean: yes — draft from data — but the published version requires human editing. Match the admin.md "editorial monthly report" sensibility, admin.md:256.)
- Should there be a "reflect" prompt at end of each term to surface in the volume? (Lean: yes, 2 optional prompts per term — "what's one thing you got better at?" and "what surprised you this term?" — never required.)

## Notes for design
- **The volume is the product.** This feature is judged by whether parents print it and grandparents read it. The PDF design — typography, paper-warm palette, generous margins — is the visible craft.
- **Aesthetic anchor:** the persona docs explicitly name "Fraunces headings, tabular-nums tables, paper-warm palette, the kind of thing a head of school screenshots and shares" (admin.md:314) for The School Quarterly. The Yearbook volume should live in the same family — same serif headings, same restrained palette, same editorial sensibility — but warmer (warmer paper tone, more whitespace, more breathing room).
- **Density of the student's "My Year" view:** like a Field Notes journal page. One entry per row, generous vertical rhythm. Date markers as quiet section breaks (October, November...). No engagement metrics.
- **No notifications about pinning, hiding, or curating.** The journal is a place the student visits when they want — never a thing that pings them.
- **No streaks.** No "you haven't pinned anything in 14 days." Hard rule.
- **Hierarchy in the PDF:** cover (name, grade, year, school crest in a single column), then class photo (full page), then 3–5 pinned artifacts (each on its own page with the teacher's annotation as a pull-quote), then kudos (one page, themed), then clubs (one page, ribbon-list style), then optional reflections, then the homeroom teacher's signed paragraph. The PDF is meant to feel like an editorial annual, not a printout from an LMS.
- **Accessibility:** PDF is tagged for screen readers. The web view (read in app) supports read-aloud and dyslexia-friendly font (student.md:204).
- **Multilingual:** parent-language version side-by-side, but original-language voice preserved (see Flow D edge case).
- **Privacy as a feature, not a checkbox.** No public link generation. No "share to social." The volume is private to the family + the school. This is a defining choice — competitors will be tempted to bolt on sharing; we don't.

Next: visual-designer for the PDF typesetting system + ux-designer for the "My Year" curation surface.
