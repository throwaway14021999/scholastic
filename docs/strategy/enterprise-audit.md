# Enterprise audit — what would the buying committee say?

*Audit date: 18 May 2026. Reviewer: product-manager, business-operator lens. Pretending this is a real procurement at a 1,180-student K-12 day school under CBSE affiliation.*

## TL;DR

1. **There is no money-out side.** We have a beautiful fee-collection POS but no payroll, no vendor ledger, no statutory filings (PF/ESI/TDS), no GST-shaped receipts, no bank reconciliation, and no audit-trailed refund or waiver workflow. The Treasurer cannot run her month-end close in this product — which means accounting still lives in Tally and we are an expensive parent-comms layer on top.
2. **There are no permanent artifacts and no admissions.** A school's institutional memory is its TCs, transcripts, bonafide certificates, board-format reports, alumni roster, disciplinary case files, and admissions pipeline. None of these exist. The Registrar — the single most influential committee member after the Head — has *nothing to do* in this product.
3. **The whole compliance surface is a single decorative badge.** Two letters — "CBSE" — appear in a course detail page. No affiliation export, no board-format report card, no RTE quota tracking, no fire/FSSAI/insurance certificate calendar, no statutory-retention archive, no inspection-ready binder, no RTI redaction. For an Indian K-12 buyer this is disqualifying on its own — the Principal's first question is "show me the CBSE compliance pack" and we have no answer.

## Per-persona audit

### Admin

**What we have today**

- A genuinely strong "front page" morning brief (`AdminToday`) with narrative copy, KPI strip, attendance trend, fee pie, and a coverage console preview. It is the best screen in the product and rightfully the demo opener.
- Student directory with sortable columns and per-student detail (`AdminStudents`, `AdminStudentDetail`) including a household tab, recent grades, accommodations, attention items.
- Family/household view (`AdminFamilies`) — proves the "one record per family" concept, though it groups by last-name string which is a stand-in.
- Attendance hub with live/trend/by-section/at-risk tabs (`AdminAttendance`) — well thought out.
- Coverage console (`AdminCoverage`) with ranked substitute suggestions, free-period + subject match, "assign & notify" CTA.
- Fees dashboard with aging buckets, overdue table, collection rate (`AdminFees`).
- Promotions / year-end cutover (`AdminPromotions`) — promote/retain/graduate/transfer-out with bulk default and commit audit. This is a quietly serious piece of work.
- Announcements composer with TL;DR-first framing and audience targeting (`AdminAnnouncements`, `AnnouncementComposer`).
- Timetable editor with conflict detection (`AdminTimetable`).
- Reports — the "Scholastic Quarterly" narrative board pack mock (`AdminReports`).
- Staff roster (teachers + ops), recognition moderation, courses catalog, quizzes oversight with anomaly flags.

**What's missing that the Head/Principal would expect**

*Buyer/Compliance lens.* The Head/Principal opens this app and asks the four questions every Indian school head asks in the first ten minutes:

1. **"Show me the TC for the kid who left in 2024."** No transfer-certificate workflow exists. No issuance pipeline (academic clearance → fee clearance → conduct → issue → log). No board-shaped TC PDF. No re-issuance for students who left years ago. This is the single most-asked artifact in an Indian school. Missing.
2. **"Show me last term's CBSE submission."** No affiliation export. No CBSE/ICSE-shaped report card. No pupil-teacher ratio attestation, no infrastructure declaration, no LOC for Class 10/12. The "Reports" page is a beautiful editorial mock — but it does not produce a single artifact in a format any real authority accepts.
3. **"Show me the audit trail for fee waivers this term."** The promotions screen has a 7-day undo. Nothing else has an audit trail surface. Fee waivers happen in `AdminFees` but there is no waiver workflow, no two-eyes approval, no justification field, no exportable audit pack. The Treasurer will block this.
4. **"What's our admissions pipeline for next year?"** No admissions surface at all. No inquiry capture, no application form, no entrance-test scheduling, no document checklist, no offer/deposit/enrolment funnel, no seat-availability board. The persona doc literally opens with Priya being unable to answer this — and we have not built it.

The narrative-prose Reports page is also a *retention* hazard: it looks like board-pack output but produces no exportable artifact a board actually receives. The "Export PDF" button is a stub. In a real demo this gets pressed first, and we have nothing.

**Operator lens.** What's missing in the day-to-day:

- **No approvals inbox.** Persona doc explicitly says "a single Approvals inbox: leaves, TCs, fee waivers, vendor payments, refunds, discipline actions." We have none of these queued anywhere.
- **No discipline / behaviour referral surface for the admin.** Counsellor doesn't exist as a flow. The persona doc's vape-pen incident has no system path.
- **No leave management for staff or students.** Vacation mode, sick leave, planned absences — invisible to the Admin.
- **No vendor / procurement ledger.** Books, uniforms, transport contractor, lab consumables — the Treasurer's monthly payment run does not exist.
- **No PTA / parent collective surface.** No minutes, action items, follow-ups.

**Top 3 features that would most improve our position**

1. **Transfer Certificate + Bonafide issuance pipeline** with academic clearance → fee clearance → conduct → admin sign-off → board-format PDF, plus a retrieval index that works *years* after the student has left. This single feature flips the conversation with the Registrar.
2. **Admissions console** — inquiry capture, seat availability per grade, sibling-priority queue, document checklist, entrance-test slot booking, offer/deposit/enrolment funnel, source-attribution funnel. Without this we cannot replace the Excel sheet the school uses Jan–April every year, and we lose the contract to anyone who can.
3. **Approvals inbox + audit log surface** — every fee waiver, refund, leave approval, TC issuance, discipline action goes through the same inbox, every action is logged with actor + justification + evidence, the log is exportable as an audit pack. The Treasurer + auditor both unblock on this.

**Screens that feel like a startup pitching, not institutional software**

- **`AdminReports` — "The Scholastic Quarterly".** Beautiful editorial design. Zero substance. The headline is a generated mock sentence, the charts are static-seeded, the "Export PDF brief" button is dead. The board chair scrolls this and asks "where's the actual quarterly statement, attendance certification, fee collection audit, exam results breakdown?" We have none of those. The screen is a *brochure for the idea of* a report, not a report. A board chair from a CBSE school would walk out of a demo on this screen.
- **`AdminFamilies`.** Groups guardians by string-matching last names. In a real school the Subramaniyan family and the Patel-Subramaniyan family will collide; siblings with different surnames will fragment; remarriages will look like new families. We are pitching "one record per family" with a parlour trick.
- **`AdminToday`'s narrative card.** Reads like a CRM intro email ("Good morning, Dr. Mehta…"). The buying committee likes the calm tone but the second sentence is generated mock prose, not real ops. If the brief is wrong on day one the Head turns it off.
- **`AdminRecognition`.** Kudos is a nice-to-have *anywhere* but on the Head's nav — and we have given it equal weight to fees and attendance. The Head's question: "what are we paying for kudos when the TC line is empty?"

### Teacher

**What we have today**

- Today screen with periods-left, attendance-taken, assignments-to-grade, parent-inbox count.
- Attendance hub with today/yesterday/week tabs, carry-over hints from the homeroom (clever), late-arrival dialog.
- Per-session attendance flow (`TeacherAttendanceSession`).
- Gradebook with keyboard-first entry (`TeacherGradebook`) — Enter/Tab navigation, draft overrides, max-points validation.
- Assignments list/composer/detail, quiz composer + results, course editor + courses list.
- Live lecture stub, lesson planner-ish (course editor), inbox with templates/translation.
- Timetable.

**What's missing that the Head would expect (buying-committee lens)**

*Operator/Power-user lens.* Most of these are *teacher* asks but they directly affect what the Head will believe about teacher adoption:

- **No lesson plan / unit plan separated from "course content".** The Vice-Principal (Academic Head) wants moderated unit plans, pacing alarms, departmental sharing, "last year I taught this" sidecar. The teacher's persona doc puts this in v1 top-5. We have a course editor; we do not have a lesson planner.
- **No substitute handoff one-pager.** Coverage exists on the admin side; the teacher cannot write a "I'll be out tomorrow" form that produces a sub-ready handoff. Half the coverage feature is missing.
- **No IEP / accommodations enforcement at point of use.** Accommodations are surfaced as badges on the student profile but not *enforced* when a teacher creates a quiz, builds a seating plan, or composes a report-card comment. The Counsellor's question: "what guarantees this kid got extra time on Friday's quiz?" We have nothing.
- **No report card composition.** Term-end report cards (the highest-stakes teacher artifact, 28 kids × 6 subjects × narrative comment) do not exist. This is the single ritual the persona doc says "eats two weekends." Build attendance + gradebook all you want; without report-card output, the Vice-Principal kills the contract.
- **No behaviour / restorative log surfaced to the teacher.** Spec exists in `docs/features/behavior-restorative-log.md`; no implementation.
- **No PTM slot booking from the teacher's side.** Inbox shows threads, not a slot calendar.
- **No moderation / question-paper exchange** before publishing. HOD review of assessment blueprints is absent.

**Top 3 features**

1. **Report card composition + release workflow.** Auto-draft narrative comments from attendance/grades/behaviour; teacher edits in a per-student composition view; HOD reviews; admin releases; parent receives. Must produce a board-format PDF (CBSE / ICSE / state shapes are different — at least one real format).
2. **Lesson planner with unit + pacing + sub-ready one-pager toggle.** This is the teacher persona's #1 differentiator promise; we have shipped course content instead, which is a different thing.
3. **Accommodations enforced at point of use.** When a teacher creates a quiz, the extra-time / alt-format / modified-rubric students surface in the composer with a one-tap "generate accommodated version." Until this is real, our IEP story is decorative.

**Screens that feel like startup-pitch**

- **`TeacherLive`.** Live-lecture for K-12 in India is a 2020 artefact. Heavy real estate, low utility. Looks impressive in a demo, never gets used.
- **`TeacherInbox` with templates + translation.** Functionally fine, but the templates are hard-coded mock strings and there is no compliance trail (parent ack? FERPA-style log of pastoral conversations? evidence for disciplinary review?). The screen looks like Intercom.
- **`AssignmentComposer` and `QuizComposer`** are gorgeous but disconnected from rubric, standard, board-syllabus mapping, or moderation. Looks like a Notion editor; not a school assessment tool.

### Student

**What we have today**

- A calm "Today" with up-next hero, today's schedule, due-soon, kudos surfaced, courses sidebar.
- Course detail, lesson view, due list, grades vs class, practice, live, quiz pre-flight / runner / review.
- Timetable, attendance view, courses catalog.

**What's missing that the Head/Principal/buying committee would expect**

The student persona is the *least-procurement-blocking* persona — students don't sign contracts. But the buying committee still cares about three things, and we fail two:

1. **Board-syllabus alignment for practice.** `StudentPractice` shows "Grade 10 · CBSE" badges, but the actual content is a list of generic topics. No past papers, no board-blueprint mapping, no chapter-weight heatmap. The Vice-Principal will not believe this scales to two boards (CBSE + ICSE) much less three (add IB) much less Indian state boards. The persona doc explicitly named "board-aligned practice" as a top-5 feature.
2. **The transcript / college-application surface.** Grade 11–12 students need exportable transcripts, predicted grades, recommendation-letter requests. None of this exists. Parents of Class 11 students notice this on day one.
3. **"Calm exam-season planner."** Top-5 in persona doc, totally absent from build.

**Top 3 features**

1. **Exam-season console** — syllabus tracker (covered / revised / needs work), daily plan, calm UI for 21 days. Already specced (`docs/features/exam-season-console.md`) but not built.
2. **Per-student transcript / activity portfolio** — exportable for college apps and for the parent's separate request.
3. **Board-aligned practice + past papers** — real CBSE/ICSE past papers indexed by chapter, topic-weight heatmap.

**Screens that feel like startup-pitch**

- **`StudentPractice`.** Khan-Academy-lookalike that names CBSE and ICSE but has no actual board content underneath.
- **`StudentLive`.** Same K-12 hybrid-lecture problem as the teacher side.

### Parent

**What we have today**

- A multi-kid "Today" with chip filter (all kids / per kid), pay-all hero, due-in-7-days, announcements with Got-it acknowledge.
- Pay-once flow across siblings, payment history.
- Progress with you-vs-class chart, weekly teacher notes.
- Attendance, assignments, quizzes, timetable, announcements, messages list + thread.

**What's missing**

*Buyer/Operator/Risk lens.* The PTA-chair / Parent perspective is well covered tonally. But:

1. **The receipt is a toast.** A real fee receipt has school PAN, GST/HSN if applicable, financial-year breakdown for 80C/G claims, a bank-clearance reference number, a digital signature, and a downloadable PDF that survives 8 years. Ours is a mock "receipt #FR-XXXX" in a toast and the order is reversed. The Treasurer fails an audit if this ships.
2. **No co-parent / second-guardian account.** Persona doc puts this in top-5. Single login per family today.
3. **No caregiver / grandparent limited access** (pickup-only view).
4. **No leave / absence request from parent.** Persona doc puts it in JTBD. Today the parent reads attendance, cannot submit a planned absence.
5. **No permission-slip e-signature.** Spec exists in `docs/features/permission-slips.md`; not built. Field trips, immunization consent, photo-release — these are weekly artifacts the office produces by paper.
6. **No language selector.** The persona doc opens with "English isn't my first language." We have a `preferredLanguage` field on the guardian and zero UI honouring it.
7. **No parent-side document vault.** Report cards, fee receipts, ID-card copies, medical forms — nothing centralised. Spec `docs/features/document-vault.md` exists; no build.

**Top 3 features**

1. **Real fee receipt** — PAN/GST-aware, financial-year aware, downloadable PDF, persistent archive. (See cross-cutting section.)
2. **Co-parent / caregiver / grandparent multi-guardian account model.** Listed in persona top-5.
3. **Permission slips with e-signature.** Weekly artifact, spec exists, missing from build.

**Screens that feel like startup-pitch**

- **`ParentToday` "Pay all in one tap" CTA.** Reads great, but the gateway is a `toast` and the receipt does not survive a refresh. Parents who have once been burned by a UPI timeout will never trust this unless we can show the receipt-archive screen exists.
- **`ParentProgress` "you vs class".** Generates `you` and `classAvg` from a hash of the subject id. Charming for a portfolio piece, lethal in a demo to a parent who asks "show me Aanya's actual math last week."

### Staff (operations)

**What we have today**

- A "Today" with visitor count, library overdue, fees outstanding, health visits, plus a transport-live preview and library snippet.
- Counter POS for fees (`StaffFees` + `FeeCollectSheet`) with cash/UPI/card, receipt-print toast.
- Front-desk visitor table.
- Live transport map with route cards, stops, ETA, utilization.
- Library catalogue with issue/return, active loans, overdue.
- Sick-room log with chronic-condition flag.

**What's missing**

The Operations Staff persona is *seven distinct roles compressed into one*. Auditing each:

| Role | What's built | What's missing |
|---|---|---|
| Finance officer | Counter POS, day-tally box | Payroll, vendor pay run, statutory filings (PF/ESI/TDS), bank reconciliation, refund workflow, concession rule engine, cheque tracker, Tally/Zoho export, GST receipt |
| Librarian | Catalog browse + issue + overdue tabs | Acquisition planner, budget burn-down, damaged/lost photo-log → fee account, reserve queue, project-prep mode, override log |
| Transport coordinator | Live route cards | Driver app, relief-driver call-tree, route-change request workflow, capacity-aware re-assignment, parent push for delays scoped to one route, vehicle compliance calendar |
| Nurse | Visit log, chronic flag | Medication dispensing log with parent-consent reference, send-home workflow that loops in homeroom + transport + gate, immunization gap report by class, trip medical-kit checklist |
| Front-desk | Visitor table | Self-check-in kiosk, ID-verified early-pickup against authorized-guardian list, pre-registered visitor QR, ID-card re-issue self-service, call-log mini-CRM |
| IT / facilities | *Nothing* | Ticket system, asset QR audit, license/warranty calendar |
| Exam coordinator | *Nothing* | Seating-plan generator with constraints, invigilator roster, paper chain-of-custody, malpractice incident form, accommodations register, re-evaluation request |

Two of the seven roles (IT and exam) are entirely absent from the build. The other five are one-screen sketches.

**Top 3 features**

1. **Receipt + reconciliation + concessions** — the rest of the finance loop the Treasurer needs to make the counter POS auditable.
2. **Exam-coordinator console** — seating plan, invigilator roster, paper chain-of-custody, malpractice log. The persona doc has this as a v1.1 punt; in a procurement against any incumbent, this is *required* for both board exams and internal exams. We are missing the whole `exam-season-console.md` spec.
3. **Send-home workflow + chronic-condition surfacing** — the cross-system "this child needs to go home, notify parent + transport + homeroom + gate in one action." Currently the nurse screen has a "Sent home with parent" string in a hard-coded mock.

**Screens that feel like startup-pitch**

- **`StaffHealth`.** Three hard-coded visits. No log persistence, no chronic-condition data model, no medication consent reference, no emergency protocol card. This is the screen the school's insurance auditor opens after an incident. We would lose a claim with this.
- **`StaffFrontDesk`.** Four hard-coded visitors. No badge printing, no QR, no pre-registration, no early-pickup ID verification. The screen *looks* like a visitor log; it is a placeholder table. After a safeguarding incident, a real Principal would be asked "produce the visitor log for 14 March" — and we have nothing.
- **`StaffTransport`.** "Open map" button is dead. No GPS pipeline. No driver app. The status badges (`on-time` / `delayed` / `completed`) are static strings in the seed. The "Announce delay" button is a non-functional CTA. This screen is the most-dangerous demo screen we have, because a parent demoing it will assume there is real tracking — and there is none.
- **`StaffFees` "End-of-day report" button.** Dead button. Day-tally is hard-coded (`12 transactions · ₹58,200`). Reconciliation against bank is absent.

## Cross-cutting gaps

### Artifacts a real school must produce — none of which exist

- **Transfer Certificate (TC)** — academic clearance + fee clearance + conduct + signature + board-format PDF. Re-issuable years later.
- **Bonafide certificate** — 10-minute issuance for passport / visa / scholarship.
- **Report card** in board format (CBSE FA/SA, ICSE three-period, IB MYP rubric, state board).
- **Fee receipt** with PAN, GST/HSN if applicable, financial-year breakdown for 80C/G claim, digital signature, permanent archive.
- **CBSE/ICSE affiliation reports** — staff list with qualifications, pupil-teacher ratio, infrastructure declaration, fee structure submission, LOC for Class 10/12 board exams.
- **Audit pack** — exportable monthly: every fee receipt + refund + waiver + write-off + concession + reconciliation.
- **Insurance incident report** — accepted by the school's insurer for a claim.
- **Compliance certificate calendar** — fire NOC, building NOC, water, electrical, FSSAI for kitchen, vehicle PUC, lift safety, transport vehicle fitness, driver background check — each with expiry and reminder.
- **RTI response pack** — redacted records on demand.
- **Disciplinary case file** — with appeal chain.
- **Multi-year transcript** — full subject-wise marks across grades 1–12 for college applications.
- **PTA meeting minutes** — and action-item follow-up.

### Lifecycle events we don't model

- **Admissions** — inquiry → application → entrance test → interview → document verification → fee → seat allocation → onboarded student/family. The most important annual ritual, entirely absent.
- **Leave / absence** — student long leave, staff planned leave, sick leave, sabbatical, maternity. No flow on either side.
- **Suspension / disciplinary action** — pre-existing referrals, hearing, parent intimation, appeal.
- **Transfer-in / transfer-out** — beyond the row in the promotions screen, no actual onboarding/offboarding.
- **Alumni** — the promotions screen has a "Graduate → Alumni" badge. There is no alumni roster, no alumni TC re-issuance index, no donor flag, no reunion / event reach.
- **Archived students** — students who left mid-year are not represented in the data model at all (`Student` has no `leftOn`, no `archived` flag, no reason code). Once a student leaves they vanish.
- **Year roll-over** — promotions exists; the *rest* of the year-roll-over (re-issue ID cards, re-section, archive last year's grades, open new admissions cycle, reset house points, etc.) does not.
- **Affiliation renewal** — annual CBSE/ICSE renewal cycle has no surface.
- **Annual audit** (statutory + internal) — no surface.

### Compliance + audit obligations

- The persona spec for `sensitive-actions-audit-log` exists. Only **AdminPromotions** implements an audit-log mention. Everything else (fee waivers, refunds, grade overrides, accommodation changes, attendance corrections, message deletions, library policy overrides) silently mutates.
- No data-retention policy surface. Indian statutory retention is 5–8 years for accounts, longer for academic records.
- No role-based access control surface — every Admin can do everything.
- No two-eyes / dual-approval gates for sensitive actions (refunds above a threshold, TC issuance, grade overrides).
- No data-subject access / RTI redaction tooling.
- No FERPA-style consent / parent visibility controls (e.g., when a student over 13 messages a counsellor, should parent see?). Even in India this matters for international-board schools.

### Integrations a real school needs — none of which exist

- **Payment gateway** — Razorpay / PayU / CCAvenue / PhonePe / UPI direct. Currently a toast.
- **SMS gateway** — Twilio / Exotel / MSG91 for fee reminders, OTP, bus alerts. Absent.
- **WhatsApp Business API** — the persona doc says WhatsApp is the de-facto LMS. Absent.
- **Email** — transactional for receipts, report cards. Absent.
- **Government portals** — CBSE LOC submission, ICSE academic data, state-board student registration, RTE quota reporting. Absent.
- **Accounting** — Tally / Zoho Books export. Absent.
- **Payroll / statutory** — PF, ESI, TDS filings. Absent.
- **Storage** — for permanent academic records, signed PDFs, scans. Absent.
- **Calendar export** — parent persona's #1 unanswered ask ("export to Google/Apple Calendar"). Absent.
- **SSO** — Google Workspace for Education / Microsoft 365. Absent.
- **Identity verification** — Aadhaar / passport for guardian / staff onboarding. Absent.

### Data export + portability — the "what if we leave" question

- No bulk export of students, guardians, attendance, grades, fees, library loans.
- No documented data schema for the school to retain.
- No archival format (PDF/A for academic records, etc.).
- The IT Lead's first question: "what's the migration story if we cancel?" Answer today: "you'd need to re-key everything."

This single answer disqualifies us from any IT Lead's procurement vote.

## Per-screen flags

Only the screens with real concerns. Skipped: AdminToday header, AdminStudents/Detail (solid), AdminAttendance, TeacherToday, TeacherAttendance, StudentToday, ParentToday (concerns covered above for these).

| Screen | Lens triggered | What's wrong | What to fix |
|---|---|---|---|
| `AdminReports` | Buyer / Compliance | "The Scholastic Quarterly" is a brochure for a report, not a report. Export PDF is a stub. No CBSE/ICSE board-format export. | Connect "Export PDF" to a real PDF generator with multiple format presets (board pack, CBSE quarterly, internal MIS). Add a "Board format" selector. |
| `AdminFees` | Buyer / Operator / Compliance | Aging buckets and overdue table — fine. But no waiver workflow, no refund workflow, no concession rule engine, no audit trail surface, no statutory receipt format, no Tally export, no bank reconciliation. The Treasurer's actual job is absent. | Build the waiver/refund/concession flows with audit log; add a real receipt template; add EOD reconciliation export. |
| `AdminFamilies` | Operator | Groups guardians by last-name string — collides on remarriages, different-surname siblings, multi-parent households. | Introduce a real `family` / `household` entity in the data model, not derived from a string. |
| `AdminCoverage` | Operator | Substitute candidates and "absent reason" are hard-coded. No notification surface for student/parent/gate. | Real free-period + qualification + load model; one-tap notify pipeline. |
| `AdminStaff` | Compliance | A roster card with subject codes. No qualification certs, no contract renewal, no background-check status, no leave balance, no payroll surface, no CBSE-affiliation export. | Add a staff file with the affiliation-board export as the headline. |
| `AdminPromotions` | Operator / Compliance | Solid. But "section transfer" is the only operation; missing batch ID re-issue, batch fee-structure copy, batch course-rollout, alumni record creation. Audit-log "undo for 7 days" is a footnote, not an exportable artifact. | Year roll-over should be a multi-step wizard; alumni should be a real entity; export the commit log. |
| `AdminRecognition` | Buyer | The Head's question: "why is this at parity with fees and attendance in nav?" The feature is fine; the placement is loud. | De-emphasize from primary nav; keep the feature but bury it under "Community" or similar. |
| `AdminQuizzes` | Operator | Anomaly flags ("high-average", "low-average", "bimodal") are decent. No board-exam-syllabus alignment, no question-bank moderation, no plagiarism heuristic. | Add HOD moderation workflow; question-bank with board-syllabus tagging. |
| `AdminTimetable` | Operator | Conflict detection exists. No constraint solver, no swap-suggester, no consideration of teacher load, no auto-build from teacher availability. "Drag-and-drop swaps come in v2" is hard-coded text — that's an out-of-scope label, not a screen. | At minimum, a `Build from scratch` wizard that respects subject hours + teacher loads. |
| `AdminAnnouncements` | Compliance / Risk | Read-receipts "86% read", "312 acknowledged" are hard-coded strings. No actual delivery confirmation, no SMS/WhatsApp fallback for unread parents, no audit log of who sent what to which audience. | Connect to a real delivery pipeline; persist acknowledgements per-parent. |
| `TeacherInbox` | Compliance | Translation toggle is decorative — no actual translation. No audit trail for pastoral conversations. No "parent acknowledged" signal. | Real translation provider; persist message threads with retention policy. |
| `TeacherLive` | Buyer | Live lecture takes prime real estate. Indian K-12 (post-2022) almost never runs hybrid in class. | Move out of primary nav; keep for crisis-mode only. |
| `TeacherGradebook` | Operator / Power-user | Keyboard-first is genuinely good. But the override is in local React state — refresh wipes it. No moderation/HOD review, no audit log of overrides. | Persist overrides; add review queue; log overrides. |
| `StudentPractice` | Buyer | "Grade 10 · CBSE" badges; generic topic list. No actual board content, no past papers, no chapter-weight heatmap. | Real syllabus-aligned content or remove board claims. |
| `StudentLive` | Buyer | Same as `TeacherLive`. | De-emphasize. |
| `ParentToday` | Risk | "Pay all in one tap" CTA fires a toast; no real gateway. | Wire to a real test gateway or label it clearly as a demo CTA. |
| `ParentProgress` | Buyer | `you` and `classAvg` are derived from a string hash. | At minimum derive from the same grade data the student/teacher screens use. |
| `ParentFees` | Compliance | Receipts are toasts. PDF "Invoice" download is a stub. No GST/PAN, no FY breakdown, no archive. | Real receipt template with audit-grade fields. |
| `ParentAttendance` | Operator | Two hard-coded kids picked by index from store. No parent-submitted absence explanation, no early-pickup heads-up. | Connect parent explanation flow; add absence-request form. |
| `StaffFees` (counter POS) | Compliance | Day-tally and EOD report are dead. Concession/waiver/refund flows absent. | Bank reconciliation; concession rule engine; EOD export. |
| `FeeCollectSheet` | Compliance | Receipt # is `FR-` + last 4 of invoice ID. Not a sequenced receipt number, not connected to a financial year, not GST-shaped. SMS-receipt is a string, no real send. | Sequenced receipt numbering; FY scoping; real send pipeline; PDF receipt. |
| `StaffTransport` | Risk | All status strings are static seed. "Announce delay" is dead. No GPS. The "Live bus map" promise on the landing page is fictional. | Either build the GPS pipeline or relabel; remove "live" claim until real. |
| `StaffFrontDesk` | Compliance / Risk | Hard-coded visitor list. No badge, no ID capture, no early-pickup verification. The safeguarding hole is real. | Capture visitor entity; ID scan + photo; pre-registration QR; early-pickup match against guardian list. |
| `StaffHealth` | Compliance / Risk | Hard-coded visits, no data model, no medication consent reference. | Visit log entity; medication consent linkage; send-home workflow loop. |
| `StaffLibrary` | Operator | Active/overdue tabs work but loans are local mock. No fine → fee linkage, no acquisition planner, no damaged-book → parent-fee path. | Wire loans into the fee invoice schema. |
| `LandingPage` | Buyer | Tonally beautiful. Promises "live bus tracking", "counter POS", "coverage console" — three of those are honest, the bus one isn't. | Tighten claims to what the demo shows; add a "still building" section if pitching to a real buyer. |
| `AdminAnnouncements` (composer) | Compliance | No retention policy, no audit, no SMS/email/WhatsApp fan-out — the announcement is a card in state. | Add a delivery log surface and persistence. |
| `Settings` (`SettingsPage`) | Buyer | Did not deep-read but it's not a per-school config surface — there is no school identity, no academic-year config, no fee-structure config, no board-affiliation config, no role/permission config. | A real settings surface is itself a feature. |

## Persona model — does it hold up?

**Mostly no.**

The five-persona model (admin, teacher, student, parent, staff) is a useful *demo* division but it fails the procurement reality test. Three problems:

1. **"Admin" collapses three distinct buying-committee personas.** In a real school, the Head/Principal, the Vice-Principal (academic), the Registrar (records + admissions + TC + transcript), and the Treasurer/Accountant are *four different people with conflicting interests.* The Registrar champions records integrity and will block a feature that risks losing a TC. The Treasurer champions fee/payroll/audit and will block anything that creates a tax exposure. The Head champions calm operations and will block anything that surveils teachers. Today our "Admin" persona is implicitly the Vice-Principal (Mrs. Priya Ramanathan in the discovery doc) — and we have built for her. The Registrar and the Treasurer are invisible.

2. **"Operations Staff" is genuinely too composite.** The persona doc itself says: "This is a composite persona covering seven distinct roles." Two of the seven (IT, exam coordinator) are absent from build. Two more (librarian, transport) have one-screen sketches. The roles have fundamentally different cadences (front-desk and transport are hourly, library is daily, exam is once-a-term, IT is event-driven) and fundamentally different artifacts (transport produces parent-comms, library produces fines, exam produces seating plans, IT produces tickets). One persona, one nav, one Today screen for seven jobs is a UX compromise that will not survive contact with a 600-student school where five of these people work in the same office and need *role-specific* views.

3. **We are missing personas who don't show up at all.**
   - **Board / Trustee** — the people who actually sign the cheque for the SaaS. Sees quarterly MIS, attendance/fee/admission trends, alumni & fundraising. No surface.
   - **Counsellor / Special Educator** — owns IEPs, behaviour-restorative log, mental-health flags, accommodation plans. Persona-doc-adjacent but treated as "an admin who happens to do this."
   - **PTA Chair / Parent Collective rep** — different from a regular parent; sees minutes, action items, school-wide complaint trends.
   - **Alumni** — long-tail user, asks for TC reissue / transcript / recommendation 5–15 years later.
   - **Inspector / Auditor / Regulator** — needs read-only access for inspections, RTE compliance, audit.

**Refined persona set (recommended).**

| Persona | Champion role for buying | Today (build) | Refine to |
|---|---|---|---|
| Head / Principal | Calm ops, board affiliation | Conflated into Admin | Split out — gets the *quarterly* and *board-pack* surface |
| Vice-Principal / Academic Head | Teacher productivity, exam workflow | "Admin" today | Keep as primary Admin — academic side |
| Registrar / Office Admin | Admissions, TC, transcripts, audit | **Absent** | New persona — owns admissions, TC, transcript, document vault, audit pack |
| Treasurer / Accountant | Fees, payroll, audit-ready ledger | Half-built (counter POS exists, ledger doesn't) | New persona — owns finance, vendor pay, statutory filings, audit |
| Teacher | Classroom productivity | Built | Keep |
| Counsellor / Special Educator | IEPs, behaviour, mental health | **Absent** | New persona — owns accommodation plans, behaviour log, sensitive case files |
| Student | Daily learning + practice | Built | Keep |
| Parent | Calm comms + payment | Built | Keep; **add co-parent / caregiver** as access-tier, not a new persona |
| Librarian | Circulation, acquisition | Half-built (staff composite) | Split out — too distinct from transport |
| Transport Coordinator | Routes, drivers, parent comms | Half-built (staff composite) | Split out — acute time-pressure differs from library |
| Nurse / Health Officer | Sick room, immunization, allergies | Half-built (staff composite) | Split out — different compliance regime |
| Front-Desk Receptionist | Visitors, pickup, IDs | Half-built (staff composite) | Split out — safeguarding-critical |
| Exam Coordinator | Seating, invigilation, malpractice | **Absent** | New persona — termly-acute |
| IT / Facilities | Tickets, assets, licences | **Absent** | New persona |
| Board / Trustee | Quarterly performance, brand | **Absent** | New persona — read-mostly, monthly cadence |

**Recommendation:** keep the *five-persona front-of-house framing for the landing page and demo*, but build the data model and access control around the **fifteen-role** procurement reality. The "Admin" nav becomes a hub with sub-views for Head / Vice-Principal / Registrar / Treasurer / Counsellor. The "Staff" nav splits into Library / Transport / Health / Front-Desk / Exam / IT, each with its own Today.

## Top 10 v2 priorities, ranked

Each item: **rhythm · champion role · binder it replaces · effort**.

1. **Transfer Certificate (TC) + Bonafide issuance pipeline** — *multi-year · Registrar · the green-cloth TC register · large.*
   *Without this, we fail the first ten minutes of any Indian K-12 demo. Build the entity, the four-step workflow (academic clearance → fee clearance → conduct → issue), the board-format PDF, and a permanent retrieval index.*

2. **Admissions console (annual cycle)** — *annual · Registrar · the prospectus Excel + admissions WhatsApp · large.*
   *The school's customer-acquisition funnel. Inquiry → application → entrance test → interview → document checklist → offer → deposit → enrolment. Seat availability by grade, sibling priority, waitlist, source attribution. Without this we are not in the conversation Jan–April every year.*

3. **Fee receipt + audit pack + statutory ledger** — *monthly · Treasurer · the Tally export + dot-matrix receipts + audit file · large.*
   *Real receipts (PAN/GST/FY-aware, sequenced, archived as PDF/A), refund workflow with two-eyes approval, concession rule engine with audit, waiver workflow, EOD bank reconciliation, monthly audit pack export, Tally/Zoho export. Without this we are an expensive WhatsApp.*

4. **Board affiliation pack (CBSE / ICSE / state)** — *termly + annual · Vice-Principal · the affiliation folder + portal copy-paste · medium.*
   *Pre-built exports in the exact column shapes CBSE/ICSE accept. Staff list with qualifications, pupil-teacher ratio, infrastructure declaration, fee-structure submission, LOC for Class 10/12. This is the screen the Head opens in month two of using us.*

5. **Approvals inbox + sensitive-actions audit log** — *daily · Head + Treasurer · the WhatsApp-DM-of-approvals · medium.*
   *Single inbox for fee waivers, refunds, leave requests, TC issuance, grade overrides, accommodation changes, discipline actions. Every action logs actor + justification + evidence; the log is exportable as an audit file. Spec already exists at `sensitive-actions-audit-log.md`.*

6. **Report card composition + release workflow** — *termly · Teacher → HOD → Vice-Principal → Parent · the report-card Word docs + comment-bank notebook · large.*
   *Auto-draft from attendance/grades/behaviour; teacher edits in a per-student composition view; HOD moderates; admin releases; parent receives a board-format PDF. Solves the "two weekends" pain in the teacher persona doc.*

7. **Compliance + insurance certificate calendar** — *yearly · Head + Operations · the wall-pinned certificate folder · small.*
   *Fire NOC, building NOC, FSSAI, vehicle PUC, insurance, lift safety — each with expiry, reminder, document vault. Plus the inspection-ready binder view. Small effort, disproportionate trust impact.*

8. **Permission slips + e-signature + document vault** — *weekly · Teacher → Parent · the paper slip + photo-copied passport scans · medium.*
   *Field trip consent, photo release, immunization consent. Stored permanently in a per-student document vault that survives 12 years. Specs exist (`permission-slips.md`, `document-vault.md`), not built.*

9. **Counsellor / Special Educator surface — accommodations enforced at point of use** — *daily + termly · Counsellor · the SEN coordinator's drive of PDFs · medium.*
   *IEP/504/SEN plan as a first-class entity; surfaced inside quiz composer, seating planner, exam scheduling, PTM prep; behaviour-restorative log; quarterly review packet auto-assembled. Spec `accommodations-plan.md` exists, not built.*

10. **Exam coordinator console** — *termly · Exam Coordinator · the seating-plan Excel one person owns · medium.*
    *Seating plan generator with constraints (alternate subject, separate siblings, accommodations seating), invigilator roster with conflict-checking, paper chain-of-custody log, malpractice incident form, re-evaluation request workflow. Spec `exam-season-console.md` exists, not built.*

**Honourable mentions** that did not crack top 10 but should ship in v2.5: data export + portability (the IT Lead's veto), payroll/statutory filings, alumni roster, vendor ledger, payment-gateway/SMS/WhatsApp integrations, real seat-availability board, RTE-quota tracker, board / trustee view, multi-language UI honouring `preferredLanguage`.

---

Done. audit at docs/strategy/enterprise-audit.md

**TL;DR — three most-likely-to-lose-a-deal gaps:** (1) no Transfer Certificate, no transcripts, no admissions pipeline — the Registrar has nothing to do, and these are the artifacts a CBSE/ICSE buyer asks about in the first ten minutes; (2) the finance loop is half-built — counter POS exists, but no real GST/PAN receipts, no refund/waiver/concession workflow with audit trail, no payroll, no statutory filings, no Tally export, so the Treasurer cannot run her month-end close in this product; (3) the entire compliance surface is one decorative "CBSE" badge — no board-format reports, no RTE quota tracking, no compliance certificate calendar, no inspection-ready binder, no sensitive-actions audit log surfaced anywhere except a one-line footnote in promotions.
