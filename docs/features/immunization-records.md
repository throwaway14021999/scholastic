# Immunization & Vaccination Records

**Pillar:** Run
**Primary persona(s):** School Nurse (Sr. Mary Joseph) (primary author), School Admin (consumer for compliance), Parent (consumer + producer of consent/proof), Class/Sports/Trip Teacher (consumer of alerts)
**Status:** proposed

## Problem
Indian schools are required to maintain immunization records for every student — for school-board affiliation, RTE compliance, sports-trip clearance, and outbreak response — but in practice the nurse keeps a paper register, a few photocopies of vaccination cards live in a folder, and the rest is in parents' WhatsApp memories. When a measles case appears in Grade 4 or when CBSE asks for an immunization compliance report, the school cannot answer in under three days. Parents resent submitting the same vaccination card every August. The nurse wants a single, consent-aware, audit-friendly register where every required vaccine has a status (received / pending / exempted / unknown) for every student, gaps surface by class, and proof can be uploaded once by the parent and re-used forever.

## Key user stories
- As a **school nurse**, I want to see immunization gaps by class and by vaccine, so that I can run a targeted drive instead of a manual scroll through 800 children.
- As a **school nurse**, I want to record a vaccine dose at the sick-room desk in under 60 seconds with the proof image attached, so that the register stays current without an evening of data entry.
- As a **parent**, I want to upload my child's vaccination card once and have the nurse verify it, so that I am not asked again every academic year.
- As a **parent of a child with a medical exemption**, I want to record an exemption with a doctor's letter attached, so that we are not flagged as defaulting and the right teachers are still informed.
- As a **school admin**, I want a one-click "immunization compliance report" in CBSE/ICSE/State-board shape, so that board filing stops being a half-day exercise.
- As a **sports / trip coordinator**, I want to see whether a student is cleared for travel (e.g., tetanus current, age-appropriate vaccines received), so that I do not take a non-cleared child on a residential.
- As a **nurse during an outbreak**, I want to filter by "unvaccinated for measles in Grade 4-7," so that I can phone the right 11 families instead of all 380.
- As a **school admin**, I want every change to the register to be audit-logged with who, when, and the proof referenced, so that if a parent disputes a record we can show our work.

## Core flows (happy path)
1. **Schedule setup (yearly).** Admin (or nurse) selects the country/state schedule template (India UIP default; option to add school-board-specific extras like Hep-A or HPV for older girls). The system materialises, per student, the list of "should-have-by-age" doses with a target-by date.
2. **Parent upload (admission / annual refresh).** During admission or the yearly health-info refresh, the parent is prompted from the parent app: "Upload your child's vaccination card." Photo or PDF. The parent can also tap each vaccine row and mark "received on [date]" with proof attached, or "exempted" with reason + doctor letter, or "I don't know."
3. **Nurse verification.** Items uploaded by the parent land in the nurse's "Pending verification" queue. She opens, sees the cropped image alongside the claimed date and vaccine, taps "verify" or "needs better proof." Verified items become source-of-truth.
4. **In-school dose recording.** When a child receives a dose at school (drive, sick-room, government camp), the nurse opens the student profile, taps "Record dose," picks the vaccine + date + batch number (optional) + administering provider, snaps the consent form / vial label. Logged in under 60 seconds.
5. **Gap dashboard.** Nurse opens the Immunization tab. Sees a class × vaccine matrix with cell states: green (received + verified), amber (parent-claimed, not yet verified), red (overdue per schedule), grey (exempted), white (not yet due). Filter by grade, section, route, age band.
6. **Compliance export.** Admin opens "Reports" → "Immunization" → picks board format (CBSE / ICSE / IB / State / Custom). Generates a paginated PDF + the board's exact XLSX shape, with an audit-log appendix.
7. **Outbreak query.** During a reported case, the nurse picks the disease, the system surfaces students without a verified dose for the relevant vaccine in the affected age range, with parent contacts ready for a scoped broadcast.
8. **Trip / sports clearance.** A trip lead enables "immunization gate" on a trip; the system marks each student red/green/amber based on the trip's vaccine requirements (configurable: tetanus current, Hep-A, etc.). Red students surface to the nurse for resolution before the trip.

## Edge cases & failure modes
- **Parent uploads a card in a regional language / handwritten.** Verification is human, not OCR. The nurse can flag "unreadable, please re-upload" with a templated reason.
- **Parent claims a dose but cannot produce proof.** Item sits as "amber / parent-claimed" indefinitely. Nurse can choose to accept on parent affidavit (single checkbox + free-text reason, logged) or hold as pending.
- **Medical exemption.** Stored as a first-class state with required doctor-letter attachment and an optional expiry date. Re-prompts the parent when the exemption lapses.
- **Religious / philosophical exemption.** Where law permits (some Indian states), recorded as a distinct exemption type so it does not get mixed with medical; admin sees the difference in compliance reports.
- **Transferred-in students.** Show "incomplete record from prior school" on the profile; nurse can request the prior school's record via the document-vault feature, parents can upload immediately.
- **Sibling carryover.** When the same parent uploads a family-level vaccination card or a sibling-shared GP letter, the system asks "apply to which children?" rather than forcing per-child re-entry.
- **Schedule changes mid-year.** When the country/board updates the recommended schedule, the system shows admin a diff and asks before applying retroactively.
- **Privacy by role.** Subject teachers do NOT see vaccination status by default; only the nurse, admin, and (with explicit toggle per trip/event) the trip lead. Parents see only their own children.
- **Wrong record entered.** Editing a recorded dose requires a reason; previous value is preserved in audit log. Records cannot be silently deleted.
- **Parent withdraws consent for storing the card image.** System retains the structured fields (dose name, date, verified-by) and deletes the image asset, with a note in the audit log.
- **Offline at the sick-room desk.** Recording works offline on the nurse's tablet; syncs when network returns; conflicts surface as a review queue.
- **No-show drive.** When the school runs a drive and a child was absent, system auto-creates a "missed dose, follow up" task pinned to the nurse's queue.

## Acceptance criteria (build checklist)
- [ ] Per-student immunization record stores: vaccine, dose number, date administered, administering provider, batch/lot (optional), proof asset reference, verified-by + verified-at, state (received / parent-claimed / overdue / exempted / not-yet-due / unknown).
- [ ] Default schedule template ships with the India UIP set; admin can enable/disable individual vaccines and add school-specific ones (Hep-A, HPV, flu).
- [ ] Per-student schedule is materialised on admission (computed from DOB and selected template), and on schedule change.
- [ ] Parent app surfaces "vaccines to confirm" with per-row upload of date + photo.
- [ ] Nurse "Pending verification" queue with verify / reject (with reason) actions.
- [ ] Nurse can record an in-school dose in under 60 seconds (single screen, vaccine + date + optional batch + photo).
- [ ] Class × vaccine gap matrix with filters (grade, section, route, age, vaccine).
- [ ] Outbreak query: select disease → returns affected unvaccinated students with consent-aware parent contact set.
- [ ] Trip / sports immunization gate: trip lead can attach required-vaccine list; system marks each enrolled student red/green/amber.
- [ ] Compliance report exports in CBSE, ICSE, IB, and a configurable State board template (PDF + XLSX).
- [ ] Audit log captures every create / update / verify / reject / exempt / delete-image event with actor, timestamp, prior value, reason.
- [ ] Role-scoped visibility: nurse + admin full; trip lead scoped to their trip's roster; subject teachers blind; parents scoped to their own children.
- [ ] Consent flag on the parent record governs whether image proofs are retained; flipping it off deletes images and preserves structured data.
- [ ] Offline-tolerant dose recording on the nurse's tablet, with sync conflict review.
- [ ] Family-level upload routes to chosen children rather than forcing per-child re-entry.
- [ ] Carry-forward on year roll-over: records persist; schedule recomputes only for new-age milestones.

## Out of scope (v1)
- Direct integration with CoWIN / U-WIN / state public-health portals (manual import allowed, automated sync deferred to v2).
- OCR of vaccination cards (verification is human in v1).
- Automated dose-due reminders to parents on a cadence (we surface the gap; the broadcast/reminder ladder lives in the Communications hub).
- Trends across years and cohorts ("Grade 4 measles coverage 2023 vs 2024") — deferred to the Insights pillar.
- Multi-school district roll-ups for chain schools (deferred until chain support exists product-wide).
- Doctor-side write access (an external paediatrician filling in directly).
- Push of immunization records into the Transfer Certificate (handled by the Document Vault feature; this feature exposes the data, vault assembles the TC).
- Vaccine-side-effect / adverse-event reporting workflow (defer to Health & Safety v2).
- HPV consent collection campaigns (the consent workflow itself; we accept the result).

## Open questions
- For state-board affiliation, which states require which exact column shapes? We need a sample from at least three (Maharashtra, Karnataka, Tamil Nadu) before we finalise the export schema.
- Default exemption-letter retention period — 1 year, until the student leaves, or until the exemption expires?
- Should the parent app show the *next* due vaccine and date proactively, or only respond to nurse-initiated prompts? (Lean: show next-due passively, never push notifications, to avoid medical-anxiety pings.)
- Where on the student profile does immunization sit relative to the broader medical record (allergies, chronic conditions)? Likely the Document Vault has the assets, this feature has the structured register, the Allergies feature has the flags — boundary needs a tech-lead review.
- Who is allowed to mark a record "verified" — nurse only, or admin too? Recommend nurse-only for medical correctness; admin can read but not certify.

## Notes for design
- **Tone:** clinical-calm. Closer to a paediatric clinic EMR than a school dashboard. Warm-paper palette stays, but accent colour for "overdue" should be a serious amber, never a panic red — these are children, not warnings.
- **Density:** the class × vaccine matrix is the workhorse. It should be readable at 100% on a 13" laptop without horizontal scroll for one class at a time; vaccine columns truncate with hover-tooltip on full name.
- **States:** four colours plus white-for-not-due. Make sure colour is never the only signal — pair with an icon (check, dash, alert, shield, hourglass).
- **Hierarchy:** on a student profile, the immunization card is one of three "health" tiles (allergies, immunization, chronic conditions) — visually equal, no medical hierarchy implied.
- **Urgency cues:** an "overdue" item shows the number of days overdue in tabular-nums, never with red exclamation. The cue is informational, not alarmist.
- **Accessibility-critical:** the nurse may be wearing reading glasses and working with one hand while comforting a child. Hit targets >= 48px. The dose-recording flow must work fully one-handed on a tablet. Read-aloud labels on every form field for low-vision nurses.
- **Privacy affordances:** any view that surfaces a child's vaccination status must show the role-scoping (e.g., a chip near the title that reads "Trip lead view — vaccines relevant to this trip only"). This protects the dignity of exempted families.
- **Parent-side language:** vaccines named in plain Indian-parent terms ("MMR (measles, mumps, rubella)" not "MMRV"), with the technical name secondary. Translation support (Hindi, Marathi, Tamil, Kannada at minimum) on day one.
- **Empty states:** "No record on file yet" should never feel accusatory. Suggested phrasing: "We don't have a record for this vaccine yet. Upload your child's card to fill this in."

Next: ux-designer for the nurse's gap-matrix screen and the parent-side upload flow; tech-lead for the consent + audit-log architecture and offline-sync model.
