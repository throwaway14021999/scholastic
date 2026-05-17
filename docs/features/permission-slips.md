# Permission Slips & Form Workflows

**Pillar:** Communicate (cross-cutting with Run for audit + Attend for trips)
**Primary persona(s):** Teacher / Trip Leader (primary author), Parent (primary signatory), Admin (compliance + escalation), Operations Staff (consumer for transport / nurse / canteen logistics)
**Status:** proposed

## Problem
A field trip to the science museum needs eight things to happen between Monday and Friday: the trip is announced, parents consent, the ₹120 fee is collected, dietary preferences are gathered, emergency contacts are confirmed, the nurse pulls medical-needs for the participating students, transport plans the bus, and the homeroom teacher prints a final manifest. Today this happens via a printed paper slip that comes home in a school bag, gets signed by some parents and lost by others, with a 3-day chase for the missing 7, ₹120 in cash collected at the gate, and a manifest typed in Excel on Friday morning. The same workflow handles: media-release consent, technology AUP, allergy disclosure, transport opt-in, emergency contact update, after-school activity sign-up, and so on. Success looks like: trip leader publishes a form once, parents tap-sign and pay in 30 seconds, the system notifies the right ops staff automatically, and the manifest is always live.

## Key user stories
- As a Teacher / Trip Leader, I want to compose a permission slip in 3 minutes (date, location, cost, what to bring, what to leave at home, dietary, medical-needs check, emergency contact confirm) using templates, so that I'm not retyping last year's slip from a Word doc.
- As a Teacher, I want the slip auto-distributed to the right parents (only the participating class / opt-in group), with a deadline, with automated reminders to non-respondents, so that I stop personally WhatsApping seven parents on Thursday night.
- As a Parent, I want to read a slip in 10 seconds — date, ask, money, location — sign it with a stored e-signature, pay any associated fee in the same flow, and update dietary / medical info if asked, so that this is one tap not eleven.
- As a Parent in a split household, I want only the consenting parent to sign (or both, if school policy requires), without the other parent having to forward me a PDF.
- As an Operations Staff member (transport / nurse / canteen), I want a live manifest of who's signed, who's paid, who has dietary or medical flags, so that I plan my piece without asking the teacher for an Excel.
- As an Admin, I want to see all open slips across the school in a compliance view (% returned, overdue, partially-paid), so that I can intervene before a trip is at risk and so audit reports show consent on file.
- As an Admin, I want a library of reusable forms (media release, AUP, transport opt-in, allergy, emergency contacts) that can be issued individually or bundled with new admissions, so that compliance happens passively, not as a yearly fire-drill.
- As a Student (Grade 6+), I want to see what's been signed for me and what's pending, so that I know whether to remind my parent.

## Core flows (happy path)

**Flow A — Teacher composes & sends a trip slip**
1. Teacher opens "Forms" → "New permission slip" → picks template "Field trip."
2. Fields auto-fill from the linked calendar event (date, location, cost) if one exists; teacher edits.
3. Adds custom sections: what-to-bring checklist, what-to-leave-at-home, dietary checkbox (veg / non-veg / Jain / allergies), medical disclosure prompt ("any concerns we should know for this trip?"), emergency-contact confirmation (defaults to on file), guardian co-sign needed (yes/no per school policy).
4. Picks audience (single section, opt-in group, multi-section).
5. Sets deadline (default: 48 hours before trip).
6. Sends → parents get an in-app + email notification ("Field trip — Tue 18 Mar — ₹120 — sign by Sun 16 Mar").

**Flow B — Parent signs (30 seconds, phone)**
1. Parent taps notification → sees TL;DR header (Date · Ask · Money · Location).
2. Reads short body. Checks dietary chip. Toggles "no new medical concerns" or adds a note.
3. Taps "Sign" → confirms with stored e-signature (typed name + biometric / pin).
4. If a fee is attached → one-tap pay (UPI / Apple Pay / Google Pay) inline; receipt instant.
5. Confirmation screen: "Signed for Aarav. Trip leader notified." Adds to parent's calendar.

**Flow C — Trip leader watches the manifest**
1. Trip leader's form view shows live counts: signed, pending, declined, paid, unpaid, with dietary breakdown and medical-flag count.
2. Filters: pending only → one-tap "send reminder" to that subset (in-app + email; SMS fallback at T-24h).
3. Two days before trip, slip locks; admin gets a "5 still pending" notification.

**Flow D — Ops staff consume the manifest**
1. Transport coordinator opens the trip → sees participating students grouped by their normal bus routes (so they can deduct from morning runs) plus a manifest for the trip-specific bus.
2. Nurse opens the trip → sees chronic-condition + allergy + medication-due-during-trip list with emergency protocol cards; prints / saves a trip-medical-kit checklist with each chronic kid's meds.
3. Canteen opens the trip → sees lunches-not-needed list; refunds pre-paid meals.

**Flow E — Standalone forms (no trip)**
1. Admin opens "Forms" → picks template "Media Release" → audience: all parents → sends.
2. Same parent signing flow.
3. Compliance dashboard tracks % signed; new admissions automatically receive a bundle of must-sign forms as part of onboarding.

## Edge cases & failure modes
- Parent declines → student is automatically excluded from the trip manifest; trip leader and admin see the decline with optional reason; no follow-up nag.
- Co-parent disagreement — one parent signs, the other declines → school policy decides (config: "either sign suffices" or "both required"); if both required, slip stays in pending state with a "co-parent split" pill.
- Partial payment / payment fails → slip shows "signed but unpaid"; reminder cadence resumes for payment only.
- Parent signs after deadline → trip leader can manually accept (with audit log entry).
- Student transfers in mid-week → admin can re-send the new admissions form bundle for just that student.
- Slip has a typo / wrong date — teacher edits → all signed parents get a "this form was updated" notice and a re-sign request if the change is material (date / cost / location); non-material edits don't require re-sign.
- Parent updates dietary or medical info that *contradicts* what's in the master student profile (e.g., declares an allergy never on file) → form ingests it but also routes a "profile update suggested" to the nurse for confirmation before the master record changes.
- Sensitive disclosures (e.g., parent shares a recent mental-health concern in the medical box) → routes to counsellor only, not to the trip leader's plain manifest.
- Stored signature mismatch (parent typed name doesn't match account name) → soft warning; allow but log.
- Slip targets a student with no current parent contact on file → admin compliance dashboard flags; trip leader notified.
- Refund needed because trip is cancelled → admin can cancel the slip → triggers refund workflow for everyone who paid.
- Parent has been blocked (e.g., custody court order) from making decisions → school admin can mark a parent "not legal signatory"; system enforces.
- Network failure during signing → form draft persists locally; resumes when online.
- Anonymous / pseudonymous forms (e.g., a sensitive-disclosure form) — out of v1 scope but flagged; v1 always tracks signer identity.

## Acceptance criteria (build checklist)
- [ ] Form templates library, school-configurable: Field trip, Media release, Tech AUP, Allergy disclosure, Emergency contact update, Transport opt-in, After-school activity sign-up, Custom.
- [ ] Form composer: title, body (rich text with templates), TL;DR auto-extracted (date / ask / money / location), required fields toggle, attachments, audience (single section, multi-section, custom group), deadline, optional fee, co-sign policy, reminder cadence.
- [ ] Link to a calendar event optional (auto-fills date / location / cost from the event).
- [ ] Parent signing flow: TL;DR header, body, in-form fields (dietary, medical, contact confirm, custom), e-sign (stored signature or first-time setup), in-flow payment (UPI / Apple Pay / Google Pay), instant receipt, confirmation, add-to-calendar.
- [ ] Decline flow: structured decline with optional reason; student auto-excluded.
- [ ] Trip leader manifest view: live counts (signed, pending, declined, paid, unpaid), filterable, dietary breakdown, medical-flag count, one-tap reminder to a subset.
- [ ] Ops manifest views: transport (route impact), nurse (medical needs + emergency cards + meds), canteen (meal refunds), printable PDF manifest at T-24h.
- [ ] Co-sign policy enforcement: "either" or "both"; co-parent split surfaces in pending.
- [ ] Material-change re-sign flow: edits to date / cost / location trigger re-sign; non-material edits do not.
- [ ] Sensitive-disclosure routing: medical / counsellor-tagged fields hidden from trip leader, routed to nurse / counsellor.
- [ ] Profile-update suggestion: parent inputs that contradict master record route to ops staff for confirmation; master record updates only on confirm.
- [ ] Admin compliance dashboard: all open / overdue slips, % returned per slip, count of students without recent media-release / AUP / emergency-contact-confirmed, audit-export PDF.
- [ ] Slip cancellation triggers refund workflow + parent + ops notifications.
- [ ] Audit trail: every send, sign, decline, edit, re-sign, payment, refund — actor + timestamp + IP / device fingerprint.
- [ ] Stored signature setup: parent draws / types once during onboarding; reusable across forms.
- [ ] Multi-language: parent can toggle the form into their preferred language (auto-translate of school-authored content; structured fields are pre-localized).
- [ ] Student (Grade 6+) view: list of forms pending parent action with status pills.

## Out of scope (v1)
- Legally-binding qualified electronic signatures (eIDAS QES / DSC). v1 uses simple stored-signature consent; suitable for school-level consent, not for contract law.
- Bulk import of historical signed slips (PDF archive).
- Multi-step approval workflows beyond co-parent (e.g., counsellor approval inline) — counsellor sees routed content but doesn't gate the slip in v1.
- Form analytics ("Tuesday slips return faster than Friday slips").
- Conditional logic in forms (show field X if Y) — flat forms only in v1.
- Vendor-side flows (e.g., the bus contractor sees the manifest directly).
- Cross-school forms (district-wide).
- Form bundling for new admissions — listed in admin dashboard but the new-admissions bundle UX is in the admissions feature, not here.
- Anonymous / pseudonymous forms.
- Petition-style forms with optional signatures from non-target audiences.
- Voice-recorded consent.
- AI summarization of long form bodies (TL;DR is rule-based in v1).
- Integration with external e-signature platforms (DocuSign, Adobe Sign).
- Recurring / standing consents (e.g., "blanket trip consent for the year") — deferred; v1 is per-event.
- File uploads from parents inside a form (e.g., a doctor's note attachment).
- Refund flow detail beyond triggering — owned by the fees feature.
- Form-versioning side-by-side diff UI.
- Parent-initiated forms (e.g., "request a meeting") — that's the parent inbox feature.
- Compliance certifications for specific regulatory regimes (FERPA / COPPA / DPDP) — design with them in mind, but no certification claim in v1.

## Open questions
- Default co-sign policy — Indian schools rarely require both signatures; UK / US sometimes do. Per-school setting; default to "either suffices."
- Should declined slips auto-notify the homeroom teacher even if the trip leader is someone else? (Recommend: yes; declines often signal something.)
- Should there be a "parent has not opened the slip in 48h" escalation distinct from "not signed"? (Probably yes — different cause, different remedy.)
- Payment integration — reuse the existing fees gateway, or split it? (Reuse; receipts land in the parent's fee archive.)
- How do we treat "ghost" entries — a slip sent before a student transferred in or after they transferred out? Auto-archive on transfer; show in audit.
- What's the right TL;DR extraction — rule-based (regex on dates / currency) or LLM? Suggest rule-based in v1 with the composer offering a "preview the TL;DR before send" step.

## Notes for design
- **Density:** Parent signing screen is roomy, mobile-first, one-thumb. Three things must be visible without scrolling on a 5" phone: TL;DR header, deadline, primary CTA (Sign / Pay). The form body is collapsible.
- **Hierarchy:** Parent view leads with TL;DR pills (Date · Ask · Money · Location), then short body, then in-form fields, then CTA. Trip leader manifest leads with live counts and a single "remind" CTA, then the table.
- **Urgency cues:** Deadline shown as a quiet countdown (in days / hours), amber inside last 24h. Never red — we're asking for a signature, not threatening one. Overdue slips on admin dashboard get an editorial label ("4 still awaiting") rather than alarm.
- **Accessibility-critical:** Stored signature accepts typed-name fallback for users without touchscreen finesse. Read-aloud on form body. Form fields properly labeled for screen readers. Multi-language toggle is a first-class control, not buried.
- **Two screens primary:** (1) Form composer + manifest (teacher / trip leader, desktop-first), (2) Parent signing flow (phone-first). Optional third: Admin compliance dashboard.
- **Editorial moment:** The signed-confirmation screen is a tiny moment of care — "Signed for Aarav. Have a great trip." — a paper-warm card with a small typographic seal. The opposite of the transactional "Form Submitted" buzz.

Next: ux-designer for parent signing flow + trip leader manifest; tech-lead for the form schema + ops-manifest API + payment integration; qa-engineer to scope edge cases on co-sign, material edits, and refund cascades.
