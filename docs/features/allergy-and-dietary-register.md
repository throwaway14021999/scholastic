# Allergy & Dietary Register

**Pillar:** Run
**Primary persona(s):** School Nurse (Sr. Mary Joseph) (primary author + curator), Parent (primary producer), Cafeteria / Mess vendor (consumer), Class teacher + Substitute + Sports coach + Trip coordinator (consumers), School Admin (consumer for compliance)
**Status:** proposed

## Problem
Every year, somewhere in every Indian school, a child with a peanut allergy is given a snack by a substitute teacher who did not know. Allergies, dietary restrictions (vegetarian, Jain, halal, lactose-intolerant), and food-related religious observances live in admission forms parents filled three years ago — invisible to the cafeteria, invisible to the substitute, invisible to the chaperone on a field trip. Parents have explained their child's nut allergy to seven different teachers and still find roasted peanuts in the snack box. The school nurse holds the canonical knowledge in a paper register and a few "remember Aanya is severe" mental notes. We need a single, role-scoped register where each child's allergies and dietary preferences are explicit, severity-graded, surfaced to exactly the people who need them at exactly the moment they need them (mealtime, trip planning, science lab, substitute briefing), and reviewed annually by the parent. Reassuring, not alarmist; serious, never decorative.

## Key user stories
- As a **parent**, I want to record my child's allergies and dietary preferences once, with severity, with an action plan, and have it reach the cafeteria, the homeroom teacher, and any sub or trip lead automatically.
- As a **parent of a severely allergic child**, I want to upload the doctor's anaphylaxis action plan and EpiPen photo, so that any adult on campus can act in 30 seconds without phoning me.
- As a **cafeteria / mess vendor**, I want a daily diet sheet that tells me by table or by class which children cannot eat today's menu and what their alternative is, so that I do not have to remember 47 individual cases.
- As a **substitute teacher**, I want a class roster that surfaces allergy / dietary flags at the top — with severity and immediate action — before I walk into a classroom I have never taught.
- As a **trip coordinator**, I want a pre-trip allergy / diet brief that lists every chaperone's responsibilities per child, with EpiPen locations, so that a residential is safe.
- As a **science / home-economics teacher**, I want to be flagged when my upcoming lesson involves a known allergen (peanuts in a chemistry exhibit, dairy in a cooking lab), so that I can plan an alternative.
- As a **school nurse**, I want to review and verify every allergy claim — especially severe ones — so that the register is medically credible.
- As a **school nurse / admin**, I want an annual confirmation cycle where every parent re-affirms or updates the record, so that nothing goes stale.
- As a **school admin during a compliance audit**, I want to demonstrate that allergy info has been communicated to relevant staff (with a receipt log), so that we are protected if an incident occurs.

## Core flows (happy path)
1. **Parent enters allergies and diet during admission / annual refresh.** From the parent app: "Tell us about food and allergies for [child name]." Structured form: allergen catalogue (peanut, tree nuts, dairy, egg, gluten, soy, shellfish, sesame, mustard, latex, bee sting, others), severity (mild discomfort / moderate / severe — anaphylactic), reaction description, action plan (free text + optional doctor letter), medication (EpiPen / antihistamine / inhaler) with location (carries / nurse / classroom). Then dietary preferences: vegetarian, vegan, Jain, halal, kosher, no-beef, no-pork, no-eggs (Mon/Thu), lactose-intolerant, low-sugar (diabetic), low-sodium, custom note.
2. **Nurse verifies severe entries.** Anything marked "severe / anaphylactic" lands in the nurse's verification queue. She reviews the doctor letter, confirms EpiPen location, calls the parent if needed, marks "verified" with date.
3. **Distribution.** Once saved, the data fans out (role-scoped):
   - **Student profile chip** visible to all staff who have a teaching relationship: a single line "Severe peanut allergy — EpiPen with student" or "Vegetarian, Jain (no root vegetables)."
   - **Class roster header** shows aggregate count: "3 students with severe allergies" with a tap-to-expand list.
   - **Cafeteria daily sheet** per meal: today's menu × children who cannot eat it, with their alternative.
   - **Trip brief** pre-departure: per-child allergy + diet + medication summary + chaperone assignment.
   - **Substitute handoff** auto-includes the allergy/diet section at the top.
4. **Lesson-plan allergen check.** When a teacher creates a lesson that involves food or known allergens (peanut butter in a literature theme, eggs in a science demo), they tick "involves food" and pick the allergens; system warns of any affected students and offers a one-tap message to the affected parents.
5. **Incident logging.** If a reaction occurs, the nurse opens the student, taps "Log allergic incident," records what was eaten / exposed, symptoms, action taken (epinephrine given, ambulance called), outcome. Auto-notifies parent + admin + homeroom in one action. Logged forever; influences future verification.
6. **Annual refresh.** Each July, parents are prompted to re-confirm: "Is this still accurate?" with a single "Yes, no changes" button or "Update." Items unconfirmed by August 15 surface to the nurse as a stale list to chase.
7. **Audit / compliance view.** Admin can pull a report: "All students with severe allergies, and the staff who have viewed their allergy brief in the last 12 months." (We rely on view-logging to demonstrate informed-staff status.)

## Edge cases & failure modes
- **Parents under-disclose.** A child has a known peanut allergy at home but the parent does not enter it. We cannot solve this technically, but the admission form is structured (not free-text) and "no known allergies" is a deliberate selection, not a default. Annual refresh nudges them again.
- **Parents over-disclose / fashion intolerances.** A parent declares "gluten-free" without medical basis. We do not adjudicate medical truth, but we mark severe vs preference distinctly — the cafeteria treats preferences and medical needs differently in tone, never in execution.
- **Conflicting information.** Mother says peanut allergy; father says "she's grown out of it." We record the most-recent verified state with the contributor named; nurse can flag for a follow-up call.
- **EpiPen expiry.** If a parent records an EpiPen with expiry date, we surface a 60-day-out reminder; expired EpiPens show as a warning on the student card.
- **Severe allergy + bus.** A bus driver and bus monitor must see the flag too. Trip + transport roles are scoped allergy-only (no other medical), bus-monitor sees a printable laminated card per bus.
- **Religious dietary observance with fasting periods.** Parents can mark "vegetarian on Tuesdays" or "fasting during Ramzan" with start/end dates; cafeteria sheet honours the calendar.
- **Multi-language disclosure.** The allergen catalogue is presented in the parent's preferred language with the English term shown alongside, so the cafeteria sheet (rendered in English/Hindi) is consistent.
- **Substitute walks in with no warm-up time.** The roster's allergy header is the first thing they see, including action-plan one-liner ("If reaction: use EpiPen on outer thigh; call 108; call nurse on extension 23"). Designed to be readable in 5 seconds.
- **Lesson-plan allergen check false positives.** "Involves food" is opt-in by the teacher; we do not parse lesson text. A nut-imagery worksheet is not a nut.
- **Privacy boundaries.** Religious diet should not be revealed beyond cafeteria and homeroom. Severe medical allergy is more broadly shared because it is life-safety. The system separates "share with cafeteria" from "share with all teaching staff" and defaults sensibly.
- **Trip without nurse coverage.** The trip lead must take the printed allergy brief AND a sealed copy of each severe-allergy doctor letter. The pre-trip checklist refuses to mark "ready" until both are confirmed.
- **Two adopted households, two diets.** Allow up to two dietary profiles per child (e.g., weekday at mother's home — vegetarian; weekend at father's — non-veg). Mostly affects cafeteria boarders.
- **Boarding students.** Diet preference becomes the standing meal plan, not a daily exception. The cafeteria sheet uses a permanent table for boarders, exceptions only for day scholars.

## Acceptance criteria (build checklist)
- [ ] Structured allergen catalogue with at least 12 common allergens + "other" free-text.
- [ ] Per-allergy entry stores: allergen, severity, reaction description, action plan, medication carried, medication location, doctor-letter attachment, source (which parent / which date), verified-by + verified-at.
- [ ] Structured dietary preference catalogue (veg, vegan, Jain, halal, kosher, no-beef, no-pork, no-eggs Mon/Thu, lactose-intolerant, low-sugar diabetic, low-sodium, custom), with optional weekly/seasonal calendar.
- [ ] Nurse verification queue for severe allergies with verify / reject (with reason) actions.
- [ ] Per-student visible-everywhere allergy chip (one line, action-oriented).
- [ ] Class roster shows aggregate count and per-student expansion at the top.
- [ ] Substitute handoff template auto-includes the allergy/diet block above lesson content.
- [ ] Cafeteria daily sheet generates per-meal × per-class with each child's allowed alternative; printable and viewable on the cafeteria tablet.
- [ ] Trip-brief generator includes per-child allergy + diet + meds + chaperone-assignment placeholder; pre-trip checklist refuses "ready" unless severe-allergy doctor letters are confirmed packed.
- [ ] Lesson-plan "involves food" toggle with allergen multiselect; warns teacher of affected students; one-tap parent notification.
- [ ] Incident-logging form: what eaten/exposed, symptoms, action taken, outcome, witnesses; auto-notifies parent + admin + homeroom.
- [ ] EpiPen expiry tracking with 60-day reminder; expired status visible on student card.
- [ ] Annual refresh prompt to parents in July, with "stale" list surfacing to nurse by August 15.
- [ ] Role-scoped visibility: cafeteria sees diet + allergies only; bus crew sees allergies + meds only; subject teachers see allergy + diet relevant to their lesson; nurse + admin full; parents own children only.
- [ ] View-log: who saw which student's allergy brief and when (for compliance demonstration).
- [ ] Audit log: every create / edit / verify / reject / delete event preserved with actor + reason.
- [ ] Multi-language parent-side input + English/Hindi/regional output on cafeteria sheets.
- [ ] Boarders meal-plan view (standing) distinct from day-scholar exception view.
- [ ] Two-household dietary profiles per child (max 2), with day-of-week applicability.

## Out of scope (v1)
- Cafeteria menu planning / recipe management (we tell the cafeteria who cannot eat what; we do not plan their menu).
- Per-meal billing changes based on alternative-meal cost (handled by finance later).
- AI-based allergen detection from lesson-plan text.
- Real-time barcode scanning of packaged snacks against allergies.
- Mental-health / behavioural dietary plans (eating disorders) — these need a privacy model owned by the counsellor, not the nurse.
- Cross-school health-records portability beyond what the Document Vault provides.
- Reaction-pattern analytics across the school ("we have had 6 incidents in the canteen this year").
- Direct integration with the school's POS / canteen card system (data export is provided; integration in v2).
- IEP-style accommodation tracking (extended-time exams, sensory plans) — separate feature.
- Drug-interaction checking for medications recorded.

## Open questions
- Should the system actively block a trip from being marked "ready" if any participating student has a severe allergy and the trip lead has not confirmed they have read the brief? (Lean: yes — life safety overrides UX friction.)
- For substitute teachers brought in for a single day, how do we ensure they have actually seen the allergy header — passive view, or a tap-to-acknowledge gate before they can access the lesson plan? (Lean: tap-to-acknowledge, logged.)
- Should cafeteria vendors get their own narrow login, or do they receive a printed sheet only? (Probably both, depending on the vendor's tech maturity — designable per school.)
- Where do we surface "this teacher has never viewed any of their class's allergy briefs" — to the admin, or directly to the teacher as a nudge? (Lean: gentle nudge to the teacher first; escalation to admin after 7 days.)
- For Indian residential schools with permanent mess kitchens, do we need a "standing diet" view that is independent of any single day's menu? (Likely yes — covered above as the boarder meal-plan; confirm with one residential school in discovery.)

## Notes for design
- **Tone:** reassuring, never alarmist. The presence of an allergy chip on a student card is normal and respectful — the child is not a hazard. Avoid red-and-white-cross "medical" iconography; prefer a calm shield or leaf glyph.
- **Severity is a tier, not a colour-only signal.** "Severe / anaphylactic" gets a distinct icon + label; "preference" is presented as a green leaf with the name. We never make a vegetarian child look like a warning sign.
- **The "5-second moment":** the substitute teacher's view of the class allergy header must be readable in five seconds. One line per affected child: name, allergen, action ("EpiPen with student — call nurse ext 23"). Tabular-nums, generous line-height, no truncation.
- **Cafeteria sheet is a printed artefact.** Most school kitchens have one shared tablet at best. The cafeteria sheet must print to A4 cleanly, with one row per affected child, sorted by table or class, with the day's menu in the column header and the alternative in the cell.
- **Dignity in the cafeteria.** A child receiving an alternative meal should not feel singled out. The sheet is for the staff; we never display "Aanya — no eggs" on a public-facing board.
- **Empty state:** "We don't have allergy or diet information yet" is the parent-side opening — not "no allergies." The default is "unknown," not "safe." Make this distinction visible.
- **Accessibility:** parents filling the form may have low literacy. The catalogue uses icons + short words. Read-aloud on every option. Free-text fields support voice input.
- **Print styles:** all artefacts (cafeteria sheet, trip brief, bus card) must print well in greyscale. No information lives in colour alone.
- **Severe-allergy doctor-letter affordance:** treat the letter as a critical document — large preview, one-tap "view in full," and a printable badge that reads "Verified: yes / on [date] by [nurse name]."

Next: ux-designer for the parent-input form and the cafeteria/substitute sheet layouts; tech-lead for role-scoped visibility model and the view-log architecture; qa-engineer for the life-safety paths (trip-ready gate, EpiPen expiry, sub acknowledgment).
