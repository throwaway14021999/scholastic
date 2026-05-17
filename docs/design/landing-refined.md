# Landing page — refined composition

**Status:** proposed (replaces current `LandingPage.tsx`)
**Author:** product-manager
**Audience for this doc:** the engineer implementing the refactor and the ux-designer reviewing it.

The current page reads like a portfolio of moves rather than a confident statement. It hovers, it bentos, it timelines, it manifestos — and the user has to assemble the meaning. The refined page does the assembling. Less interaction, more position.

---

## TL;DR of changes

- **Cut** the bento grid from 9 cards to 5, in a calm 1-up + 4-up layout (no mixed-span bento). Replace with a section called **"The five things it does well."**
- **Replace** the "Hover a role to see their morning" interaction with a flat, editorial five-card grid. Each card states what the persona gets and ends in a clear **"Enter as <persona>"** action. No live preview frame. No hover-mystery.
- **Keep** the day timeline but **demote and tighten** it — 6 entries, not 9, presented as a single horizontal band, not a two-column grid. It now serves as proof rather than spectacle.
- **Keep** the manifesto but **shorten** it — three sentences, not three paragraphs. It sits as a quiet quote-block, not a section.
- **Cut** the standalone Final-CTA section. The persona section already has five clear buttons; restating them is filler.
- **Sharpen** the hero headline and remove the "11,400+ students supported" stat row (it's invented social proof for a demonstration product — see constraints).
- **Add** one new tiny section: a one-paragraph **"What this is"** disclosure right under the hero. This is a demonstration product; saying so out loud is more honest than padding with fake numbers, and it sets the editorial tone instantly.
- **Kill** the "One operating system. Every ritual." headline. It's a slogan straining to be one. The new section header is plain.

---

## 1. Section list (refined)

| # | Section | Keep / Cut / New | Why |
|---|---------|------------------|-----|
| 0 | Header (logo, three nav links, sign in) | keep, simplify | Drop "A day inside" and "Why" from nav — those are now in-flow only, not destinations. Nav goes: *For your role · Features · Sign in.* |
| 1 | **Hero** | keep, sharpen | The promise. New headline below. |
| 2 | **What this is** (one paragraph) | NEW | Names the product as a demonstration, sets editorial tone, replaces fake stat-pills. |
| 3 | **For your role** (five cards, editorial, no hover) | keep, redesign | Replaces the hover-preview UX. Each card is a confident statement + a button. |
| 4 | **The five things it does well** (features) | keep, cut | Reduced from 9 bento cards to 5, in a calm 1-up + 4-up layout (not bento). |
| 5 | **One Tuesday at Linden Heights** (timeline) | keep, tighten | Cut from 9 entries to 6. Single horizontal scroll/band, not a grid. |
| 6 | **Manifesto** (now a pull-quote, not a section) | keep, shorten | Three sentences, set as a quiet quote. Demoted from its own numbered section. |
| 7 | Final CTA block | **CUT** | The persona section already does this work. Removing it removes the "are we done yet?" feeling. |
| 8 | Footer | keep | Unchanged. |

**Net:** seven sections (incl. header and footer) instead of nine. Each one earns its place.

**Why not add social proof, pricing, or FAQ?**

- **Social proof** — explicitly disallowed by constraints. No invented logos, no invented testimonials, no invented "11,400+ students." The current page violates this already; we remove it.
- **Pricing** — this is a demonstration product. A pricing tease implies a real sales motion that doesn't exist. Cut.
- **FAQ** — would dilute the editorial tone. The only honest FAQ for a demonstration product is "is this real software you can buy?" — which is answered by the new **What this is** paragraph in two sentences. No FAQ section needed.

---

## 2. The persona section — refined

Drop the hover-for-preview interaction entirely. The interaction promised "see their morning" but delivered a skeleton-loader-shaped placeholder. It made the page feel like a demo of itself instead of a demo of the product.

Replace with: a **5-card editorial grid**, each card flat and self-contained, each ending in a clear **"Enter as <persona>"** button. The grid is `lg:grid-cols-3` with the fifth card spanning two columns (or a 2-3 arrangement — designer's call), so it reads like a magazine contributor page, not a uniform tile farm.

**Section header copy:**

> **For your role**
> *01 — One product, five views*
>
> The same source of truth, surfaced as the five mornings the school actually has. Pick the one you live.

**Card structure (per persona):**

```
[ornament eyebrow]   For the [persona]
[H3 — confident statement]
[2–3 sentence paragraph — what they get]
[3 chip-style anchor capabilities]
[Button — "Enter as <persona>" with arrow]
```

### Proposed copy block — all five personas

```
─────────────────────────────────────────────────────────────────
For the Admin
A school you can read like a front page.

Open one screen and know your morning: who's out, what's covered, which
families are waiting, how the term is trending. Sub-coverage in two taps.
Family records, not student records. A monthly board pack that writes
itself in prose, not pivot tables.

· Today's narrative   · Coverage console   · Family record

[ Enter as Admin → ]
─────────────────────────────────────────────────────────────────
For the Teacher
Built for the corridor, not the conference room.

Take attendance from a phone while walking to the next period.
A real gradebook with weighted categories — Enter to advance,
Tab to move columns. Parent messages that translate themselves.
Sub-ready lesson handoffs in one toggle.

· Phone attendance   · Weighted gradebook   · Parent inbox

[ Enter as Teacher → ]
─────────────────────────────────────────────────────────────────
For the Student
What's today, what's due, then learn.

A single calm home screen — not a notification firehose. Three
buckets for what's due: today, this week, later. Grades returned
with context, not just a number. A quieter dashboard during the
21 days before exams.

· Today screen   · What's due   · Calm exam mode

[ Enter as Student → ]
─────────────────────────────────────────────────────────────────
For the Parent
Told once, clearly. Done in under a minute.

Every announcement opens with the actual ask — date, money, location.
One screen for all your kids. Pay every fee in one flow, receipt in
your inbox. A Friday digest instead of a weekday firehose.

· One screen, all kids   · Pay-all flow   · Friday digest

[ Enter as Parent → ]
─────────────────────────────────────────────────────────────────
For Operations Staff
Library, transport, fees, front desk — calm.

A counter POS that takes any payment mode and prints a receipt in
ninety seconds. Live bus tracking that notifies only the affected
route. A sick-room log that loops in the parent, the bus, and the
homeroom in one action.

· Counter POS   · Live transport   · Sick-room log

[ Enter as Staff → ]
─────────────────────────────────────────────────────────────────
```

**Notes for engineering:**

- No `hoveredPersona` state, no `PreviewFrame` component, no live preview pane. Delete both.
- The button is the affordance. The whole card may still be `<button>`-clickable for forgiveness, but a visible button is non-negotiable.
- Preserve persona ordering (admin, teacher, student, parent, staff) — it follows the discovery docs.
- Each "Enter as X" calls `setPersona(p); navigate(`/${p}`)` — same as today, just from a real button instead of a hover proxy.

---

## 3. The features section — refined

The current bento has 9 cards in mixed 1×1 / 2×1 / 2×2 spans. The user is right: it's bloated. Bento patterns work when 2–3 features are genuinely flagship and the rest are supporting; mixing 9 features into bento makes them all look equally important, which means none of them do.

**Verdict: kill the bento, ship a 1-up hero card + 4-up uniform row.** That keeps one flagship in the visual hierarchy (Attendance in 18 seconds is the right hero — it's the most-used screen in any school product and the most differentiated demo moment), and gives the other four equal, calm weight.

**Section header:**

> **What it does**
> *02 — The five things it does well*
>
> (No subhead. Let the cards do the work.)

**The five (down from nine):**

| Slot | Title | One-line copy | Why this one |
|------|-------|---------------|--------------|
| Hero (1-up, full-width) | **Attendance in 18 seconds** | Exception-first flow. Tap all-present, mark the few who aren't. Keyboard-first for the desk crowd, phone-first for the corridor. | Touches every weekday for every teacher. Most differentiated single moment of the product. Earns the hero slot. |
| 1 of 4 | **A gradebook that holds up** | Weighted categories, rubric library, keyboard-driven grading. Click any cell, Enter for next student, Tab for next column. | Eliminates the Excel-with-mystery-formulas problem; report-card season actually finishes. |
| 2 of 4 | **Parent comms that translate** | Every message opens with the ask. Auto-translated to the parent's language. Friday digest replaces the weekday firehose. | The single biggest signal that this product was built for the families a school actually serves, not a generic LMS. |
| 3 of 4 | **A counter POS for fees** | One screen: pick a student, see what's due across siblings, take any payment mode, print or send a receipt. | The most visible "this school feels smoothly run" feature. The one ops staff feature that earns landing-page space. |
| 4 of 4 | **A coverage console for substitutes** | "Mr. Joshi's out" — the system ranks free, qualified, non-overloaded teachers. Two clicks, assigned and notified. | The admin-flagship moment. Untouched by every competitor in the Indian-market segment. |

**What got cut and why:**

| Cut card | Reason |
|----------|--------|
| MCQ quizzes — *auto-graded, item-analysis* | Folded into "gradebook" implicitly. Not landing-page worthy on its own. |
| Live lectures — *captioned, recorded* | Hybrid is rare in K-12 outside crisis years (per teacher discovery). Demo-shiny but not differentiated. |
| Recognition, never gamified | A *value*, not a feature. Belongs in the manifesto, not a feature card. |
| Courses you can author | Generic LMS table-stakes. Doesn't differentiate. |

**Layout (engineer-facing):**

- Hero card: full-width, `min-h-[260px]`, larger title, larger icon, a sub-line that justifies the headline. Same `card` styling as the persona cards for cohesion.
- Below it: `grid-cols-1 md:grid-cols-2 lg:grid-cols-4`, equal-height cards, no span tricks.
- No `tone="teal"` / `tone="ink"` variants — the editorial discipline says one calm card treatment. Visual hierarchy comes from size and order, not from tinted backgrounds.

---

## 4. Hero copy

**Current:** *"A modern operating system for the school you actually run."*

**Verdict: keep the bones, drop "modern operating system" — it's a category claim doing two jobs (positioning + product-name) and it shows.**

**Recommended:**

> **The school you actually run, in one quiet interface.**

It says the same thing, in fewer words, and lands on the value (*quiet*) instead of the category (*operating system*). The italicized *actually* still does the rhetorical work — schools as they are vs schools as software pretends they are.

**Alternatives if the team disagrees:**

1. *"For the school you actually run."* (shortest; works if accompanied by a strong subhead)
2. *"School software that gets out of the way."* (most explicit value statement; least branded)
3. *"One source of truth. Five mornings. A school that runs quietly."* (most explicit; risk: tries too hard)

**Recommended subhead (keep current, lightly trim):**

> Scholastic is one calm interface for everyone in the school — from the admin's morning brief to the parent's two-minute evening check-in. **Less software, more school.**

**Hero CTAs (unchanged in intent, refined in copy):**

- Primary: **Take the admin tour →**
- Secondary: **Step into a teacher's day**

**Cut from the hero:**

- The four StatPill values (11,400+ students, 98.3% attendance, < 60s parent task time, WCAG 2.2 AA). The first three are invented numbers for a product with no users. The accessibility one is true but lonely. Move WCAG to the footer as a small ornamental tag if we want to keep it; otherwise drop entirely.

**Replace with:** the *What this is* paragraph (see §7).

---

## 5. "A day at the school" — keep or kill

**Verdict: keep, but tighten and demote.**

It's the section that does the most to make the abstract product feel like a real school. Killing it would be a mistake. But nine entries across a two-column grid is too much weight — it eats more visual real estate than the features section, which is backwards.

**Changes:**

- **Trim to 6 entries** (not 9). One per persona maximum — they should each appear exactly once, with the staff persona getting two (because the persona itself is composite). Final list:

  | Time | Persona | Line |
  |------|---------|------|
  | 06:50 | Teacher | Ms. Aishwarya reads two parent notes over tea. |
  | 07:42 | Staff (transport) | Bus 7 driver out — relief assigned in four minutes. |
  | 08:42 | Teacher | Attendance for 9-A taken in 22 seconds from the corridor. |
  | 10:00 | Admin | Dr. Mehta opens the coverage console — Mr. Joshi out today. |
  | 14:15 | Parent | Two parents acknowledge the field-trip slip on their phones. |
  | 17:00 | Student | Aanya finishes ten minutes of mixed-practice from the week. |

- **Layout:** single column, vertical, but each item is one tight line — no card border, no shadow, no badge. Just time · icon · sentence. Reads like a footnote in a magazine.
- **Header copy** (replace the "8 minutes saved here. 14 over there. It adds up." headline — it's straining):

  > **One Tuesday at Linden Heights**
  > *03 — From open to close*
  >
  > (no further subhead — let the entries speak)

The headline change matters: "8 minutes saved here" is a productivity-software claim, and Scholastic isn't a productivity-software story, it's a calm-school story. We don't time-and-motion-study the school day; we narrate it.

---

## 6. Manifesto — keep or kill

**Verdict: keep, but shrink it to a quote block, not a section.**

The current manifesto is three paragraphs in its own section with its own ornament number ("04 — Manifesto"). That's too much architecture for what it actually is — a statement of taste. Statements of taste are stronger when they're brief and unmissable, not when they sprawl.

**Recommended treatment:**

- No section number. No header bar. Just a single italicized pull-quote, centered, max-width ~50ch, set in display type.

**Recommended copy (replaces the three paragraphs):**

> *"School software should feel like a well-edited book — one thing at a time, said well, then out of the way. We're building the school's quiet interface, not its loud one."*

That's it. One sentence does the work the three paragraphs were trying to do. The "editorial typography, calm color, deliberate density" line is for the design doc, not the landing page — the page itself is the evidence.

---

## 7. New section: "What this is"

A one-paragraph editorial disclosure between the hero and the persona grid. It replaces the fake-stat pills and earns its place because:

- The constraint says no fake social proof. Saying *out loud* that this is a demonstration product is more confident than padding with invented numbers.
- It sets the editorial tone immediately — this is a product designed by people who tell you the truth.
- It frames every subsequent screen ("yes, what you'll see is a thought-through demonstration, not a sandbox").

**Copy:**

> *Scholastic is a demonstration product — a working answer to the question "what would school software feel like if it were designed with the care of a published magazine?" Every screen behind these doors is real interactive software, built around five people: an admin, a teacher, a student, a parent, and the operations staff who keep the building running. Step into any of them.*

**Layout:** centered, max-width 60ch, slightly smaller than body, italicized lead-line. Sits below the hero CTAs, above the persona grid. Plays the role the stat pills were playing — a soft transition between *promise* and *evidence* — but does so honestly.

---

## 8. What's missing — explicit non-additions

We considered and rejected the following, for the reasons given:

| Considered | Verdict | Why |
|------------|---------|-----|
| Logo cloud / "trusted by" | **Rejected** | Demonstration product. No real customers. Inventing logos would violate the editorial honesty the page is selling. |
| Customer testimonials | **Rejected** | Same. |
| Pricing tease ("from ₹X / student / year") | **Rejected** | No sales motion. A price would imply something that doesn't exist. |
| FAQ | **Rejected** | The only honest FAQ is "is this a real product I can buy?" — answered by the *What this is* paragraph in two sentences. A full FAQ section would dilute the editorial tone. |
| Animated product video / hero loop | **Rejected for v1** | Calmer to enter the actual product than to watch a sizzle reel about it. The persona buttons *are* the demo. |
| "Built by / from the makers of" credit line | **Tentative — designer's call** | A one-line credit in the footer ("a demonstration by [team]") would be on-brand. Not required. |
| Newsletter signup | **Rejected** | No newsletter exists. Don't ask for an email when there's nothing to send to it. |
| Press / awards | **Rejected** | None. |
| "Try the demo" CTA distinct from persona buttons | **Rejected** | Redundant. The persona buttons *are* the try-the-demo CTAs. |

---

## 9. Final ordered composition

```
┌─────────────────────────────────────────────────────────────┐
│ Header  Scholastic   ·   For your role / Features / Sign in │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  est. 1962 · Linden Heights Academy                         │
│                                                             │
│  The school you actually run,                               │
│  in one quiet interface.                                    │
│                                                             │
│  Scholastic is one calm interface for everyone…             │
│                                                             │
│  [ Take the admin tour → ]  [ Step into a teacher's day ]   │
│                                                             │
│  (no stat pills)                                            │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  What this is                                               │
│  Scholastic is a demonstration product — a working answer…  │
├─────────────────────────────────────────────────────────────┤
│  01 — One product, five views                               │
│  For your role                                              │
│                                                             │
│  [ Admin card ]  [ Teacher card ]  [ Student card ]         │
│  [ Parent card ] [ Staff card ]                             │
│  (each ending in "Enter as X →")                            │
├─────────────────────────────────────────────────────────────┤
│  02 — The five things it does well                          │
│  What it does                                               │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Attendance in 18 seconds   (hero card, 1-up)         │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐               │
│  │ Grade- │ │ Parent │ │Counter │ │Coverage│               │
│  │ book   │ │ comms  │ │ POS    │ │console │               │
│  └────────┘ └────────┘ └────────┘ └────────┘               │
├─────────────────────────────────────────────────────────────┤
│  03 — From open to close                                    │
│  One Tuesday at Linden Heights                              │
│                                                             │
│  06:50  ·  Ms. Aishwarya reads two parent notes…            │
│  07:42  ·  Bus 7 driver out — relief assigned…              │
│  08:42  ·  Attendance for 9-A taken in 22 seconds…          │
│  10:00  ·  Dr. Mehta opens the coverage console…            │
│  14:15  ·  Two parents acknowledge the field-trip slip…     │
│  17:00  ·  Aanya finishes ten minutes of mixed-practice…    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│        "School software should feel like a                  │
│         well-edited book — one thing at a time,             │
│         said well, then out of the way…"                    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  Footer  Scholastic  ·  a demonstration product             │
│         Admin / Teacher / Student / Parent / Staff          │
└─────────────────────────────────────────────────────────────┘
```

---

## 10. Implementation checklist (for the engineer)

- [ ] Delete `hoveredPersona` state, `PreviewFrame` component, all `onMouseEnter` / `onFocus` handlers on persona cards.
- [ ] Rewrite the persona card to: eyebrow + headline + paragraph + chips + a real `<Button>` that calls `enter(p)`. The whole card can still be clickable for forgiveness.
- [ ] Update hero `<h1>` to *"The school you actually run, in one quiet interface."*
- [ ] Delete the four `StatPill` instances under the hero CTAs. Insert the *What this is* paragraph in their place.
- [ ] Replace the `BENTO` array with the 5 features above. Replace the bento grid with: one hero card (full-width) + a 4-column equal-grid below.
- [ ] Remove the `tone` variant prop on the feature card component — all cards render in the default treatment.
- [ ] Update the `DAY` array to the 6 entries above. Restyle the timeline as a borderless one-column vertical list, not a 2-column card grid.
- [ ] Replace the section header in the day section: *"One Tuesday at Linden Heights"* with eyebrow *03 — From open to close*. Delete the "8 minutes saved" headline.
- [ ] Collapse the manifesto's three paragraphs into the one-sentence pull-quote. Remove the *04 — Manifesto* eyebrow. Remove the section's own ornament line; render as a single centered quote block.
- [ ] Delete the entire "Pick a role. Step inside." Final CTA section.
- [ ] Update the marketing nav in the header — remove "A day inside" and "Why"; keep *For your role · Features · Sign in*.
- [ ] Keep `Reveal` scroll-in animations; keep `DecorativeBackdrop`; keep `BrandMark`; keep `SkipLink`.

The visual system, type scale, color tokens, and `Reveal` infra all stay. The work here is editorial pruning and a small structural reshuffle — not a design-system rewrite.

---

Next: ux-designer to confirm the 1-up + 4-up features layout and the new timeline treatment before engineer implements.
