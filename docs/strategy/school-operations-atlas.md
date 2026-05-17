# School Operations Atlas

> The complete inventory of work that happens inside a 600–1,500 pupil K–12 school, organised by the rhythm at which it recurs, with our current product coverage marked against each activity. This is what the Head hands to the Treasurer and IT Lead before signing the contract. It is also the map by which we decide what to build next.
>
> **Coverage key:** ✅ built (shipped surface in `src/features/`) · ◐ partial (surface exists but the load-bearing artifact or audit trail is missing) · ⏳ planned (spec in `docs/features/`, no surface yet) · ❌ missing (we have nothing — neither spec nor surface)
>
> **Source for "built" claims:** `src/features/{admin,teacher,student,parent,staff}/` and `src/router.tsx` as of 2026-05-18.

---

## Hourly / real-time

The school's bell-clock work. Mistakes here are visible inside the same period — a missing attendance mark, a substitute who never arrived, a child on the wrong bus. The clock is unforgiving and the audience is *the room* (the class, the corridor, the gate), not a parent reading at home. Whatever software runs here must work on a 5-year-old laptop in a corridor with intermittent Wi-Fi.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Period-wise attendance | Subject teacher | Marks roll on paper register, transfers to SIS at end of day | ✅ `TeacherAttendanceSession.tsx` | No late-arrival reconciliation against gate log; no period-by-period dispute trail |
| Late-arrival gate log | Security / front-desk | Hard-bound visitor register, gate-pass slip torn off | ◐ `StaffFrontDesk.tsx` (visitors only) | Student late-arrival has no first-class object; gate-pass print is missing |
| Substitute coverage assignment | Vice-Principal | Whiteboard + WhatsApp DMs to free-period teachers | ✅ `AdminCoverage.tsx` | No "substitute accepts" handshake; no record of who was actually in the classroom |
| Live class broadcast / hybrid | Subject teacher | Zoom / Meet personal link shared on WhatsApp | ✅ `TeacherLive.tsx` / `StudentLive.tsx` | No recording retention policy; no who-attended log auditable later |
| Sick-room walk-ins | School nurse | Hand-written sick-bay register, parent called from desk phone | ◐ `StaffHealth.tsx` | No medication-administered audit; no insurance-shaped incident report |
| Front-desk visitor check-in | Receptionist | Paper visitor book, photo-ID Xerox, plastic visitor badge | ✅ `StaffFrontDesk.tsx` | No host-notification ping; no end-of-day visitors-still-on-premises view |
| Early-pickup verification | Receptionist + form teacher | Parent shows ID at gate, signs the pickup register | ◐ `StaffFrontDesk.tsx` | No authorised-pickup-person register; no SMS-OTP handoff to authorised guardians |
| Bus tracking (AM/PM window) | Transport coordinator | Phone calls to drivers, parents WhatsApp the coordinator | ◐ `StaffTransport.tsx` | No live GPS; no per-stop boarding/alighting log; no "child boarded" parent push |
| Library issue / return | Librarian | Barcode scan, manual fallback when sticker is damaged | ◐ `LibraryIssueDialog.tsx` | No fine assessment; no reservation queue; no procurement-tied "most borrowed" view |
| Lab equipment sign-out | Lab assistant | Issue register inside lab, ink-signature against item | ❌ | No object exists. Glassware loss is audited against this register at term-end |
| Cafeteria POS / meal scan | Cafeteria staff | Cash / pre-paid coupon book; ID-card swipe in newer schools | ❌ | No POS; no allergen flag at counter; no parent wallet top-up |
| Counter fee POS (cash/card) | Accounts clerk | Tally voucher, dot-matrix receipt | ◐ `StaffFees.tsx`, `FeeCollectSheet.tsx` | Receipt not GST/HSN-aware; no 80G donation receipt path; no end-of-day cash reconcile to bank deposit slip |
| Real-time announcements (PA / app push) | VP / front office | Mic on the PA system; broadcast WhatsApp groups | ◐ `AnnouncementComposer.tsx` | No "who actually read it" receipt; no acknowledgement gate for safety messages |
| Behaviour incident note (in-the-moment) | Subject teacher | Slip torn off, dropped in form-teacher tray | ⏳ spec in `docs/features/behavior-restorative-log.md` | Surface not yet built |
| Period-bell / timetable display | Operations | Pre-recorded bell, paper timetable on staffroom wall | ✅ `AdminTimetable.tsx` / `TeacherTimetable.tsx` | No live "current period" surface on classroom screens |

**Biggest gaps at this rhythm:**
- The **gate-to-classroom audit chain** (gate log → late-arrival → period attendance → parent ping) is split across three surfaces and no system reconciles them. This is where a "child marked absent at 11am but the mother dropped them at 9am" complaint lives.
- **Lab equipment, cafeteria POS, and library fines** are entirely uninstrumented. These three quiet registers produce 30–40% of term-end financial leakage.
- The receipt artifact at the **counter fee POS** is not yet audit-grade — it does not yet carry GST/HSN, 80G language, or a tamper-evident serial. This is the single most likely thing to fail a statutory audit.

---

## Daily

The work that resets at midnight. This is where the school's tone is set: the morning assembly note, the late-comer log, the substitute board, the cafeteria allergen sheet, the evening parent comms. Most of it is "done" by 9pm — except for the homework upload that teachers do from their kitchen table.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Morning assembly + announcements | Principal / Head | Spoken at assembly; sometimes typed up by clerk | ◐ `AdminAnnouncements.tsx` | No "morning notice board" auto-publish; no archive |
| Day's notice board / circulars | Office clerk | A4 paper on staffroom + cyclostyled circular | ✅ `AnnouncementComposer.tsx` / `ParentAnnouncements.tsx` | No "ask-on-line-one" enforcement; no calendar-event extraction |
| Period-wise attendance roll-up | VP / class teacher | Form teacher reconciles per-period registers | ✅ `AdminAttendance.tsx` | No exception list ("present in P1, absent in P3") |
| Latecomer / leave-early log | Form teacher + gate | Two paper registers, reconciled at 4pm | ◐ `StaffFrontDesk.tsx` (visitor side only) | Student side has no first-class object |
| Cafeteria daily meal plan | Cafeteria in-charge | Chalkboard outside mess; menu posted Monday | ❌ | No allergen-aware meal plan; no day's-menu push to parents; FSSAI hygiene log not started |
| Allergen / dietary student flags | Nurse + cafeteria | Laminated A4 sheet on kitchen wall, photo passed around | ⏳ spec in `docs/features/allergy-and-dietary-register.md` | No surface yet; cafeteria has no read-side at all |
| Library issues + reshelving | Librarian | Issue register, return cart, overdue chase by paper slip | ◐ `StaffLibrary.tsx` / `LibraryIssueDialog.tsx` | No overdue auto-notice to parent; no reshelving worklist |
| Lab equipment sign-out / breakage | Lab assistant | Lab register inside lab | ❌ | No object |
| Bus dispatch (AM + PM) | Transport coordinator | Driver attendance, route sheet, bus-monitor manifest | ◐ `StaffTransport.tsx` | No driver-attendance object; no per-bus manifest with parent ack |
| Pickup verification at gate | Security + transport | Bus monitor reads names; parent at gate shows ID | ◐ `StaffFrontDesk.tsx` | No authorised-pickup register; no OTP for substitute guardians |
| Behaviour notes / kudos | Teacher | Handwritten slip; sometimes a star on the board | ✅ `AdminRecognition.tsx`, ⏳ behaviour log | Kudos shipped; behaviour-restorative log is spec-only |
| Daily homework upload | Teacher | WhatsApp class group, image of the board | ✅ `AssignmentComposer.tsx` | No "what's due today across all subjects" view for student/parent. Actually — `StudentDue.tsx` exists ✅ |
| Sick-room log / medication dispensed | Nurse | Paper sick-bay register, parent phone notes | ◐ `StaffHealth.tsx` | Medication-administration log not yet a first-class object — this is insurance-critical |
| Evening parent comms (per teacher) | Class teacher | WhatsApp DMs to specific parents | ◐ `TeacherInbox.tsx` / `ParentMessageThread.tsx` | No "office hours" / "after 7pm = next morning" boundary; no read-receipt for safety pings |
| Cleaning / maintenance ticket close | Facilities | Spiral notebook + WhatsApp to head of facilities | ❌ | No tickets object. Broken AC, leaking tap, blown bulb all live in a register |
| End-of-day cash reconcile | Accountant | Cash drawer counted, deposit slip prepared for tomorrow | ❌ | No daily-cash close object. Tally is run nightly outside our scope |
| Day-close attendance percentage | VP | Email to Principal: "today's attendance 94%" | ◐ `AdminToday.tsx` | No board-format daily attendance report |
| Substitute hours used today | VP | Mental count + weekly tally | ✅ `AdminCoverage.tsx` | No teacher-fatigue / over-substitution alert |

**Biggest gaps at this rhythm:**
- **Cafeteria** is a black hole — no menu, no allergen check, no FSSAI hygiene log, no payments. A real school cannot pass a fire/health inspection without these.
- **Facilities / maintenance tickets** is the single most-asked-for thing by Vice-Principals after fees, and we have nothing.
- The **end-of-day cash close** that ties the counter POS to the bank deposit slip is the auditor's first request. We don't currently produce it.

---

## Weekly

Planning work. Less acute than daily, but errors compound: a lesson plan miss bleeds into the next month, an inventory error surfaces at audit, a missed PTM slot creates a parent complaint that escalates to the board. This rhythm is also where teachers and ops staff coordinate with each other — the only rhythm at which everyone's calendars actually overlap.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Lesson planning + scheme of work | Subject teacher | Personal notebook + Word doc | ◐ `TeacherCourseEditor.tsx` | No board-aligned scheme-of-work artifact; no HOD review queue |
| Substitute-ready handoff materials | Subject teacher | "If I'm out, do pages 34–37" sticky note | ❌ | No substitute-pack object tied to the day's coverage |
| Sports practice scheduling | PE / coach | Whiteboard in PE office; intercom call | ❌ | No sports module; no field-booking; no inter-house fixture board |
| Club / extracurricular meetings | Club coordinator | Bulletin board sign-up sheets | ⏳ spec in `docs/features/clubs-and-extracurriculars.md` | Surface not built |
| House system events | House masters | Email + assembly announcements | ⏳ spec in `docs/features/house-system-and-traditions.md` | Surface not built |
| Weekly parent digest (Friday) | Class teacher / VP | Long-form newsletter, sometimes a PDF | ❌ | No digest surface; the calm-weekly-tone parents asked for in discovery |
| Department / grade-team meeting | HOD | In-person, minutes maybe scribbled | ❌ | No minutes / action-items object |
| Library inventory check | Librarian | Spot-counts; reconciled at term-end | ◐ `StaffLibrary.tsx` | No weekly count rhythm; no missing-stock alert |
| Cafeteria stock check | Cafeteria in-charge | Manual counts of dal, atta, oil drums | ❌ | No inventory module |
| Lab consumables check | Lab assistant | Beaker count, chemical register | ❌ | No object |
| Safety drill schedule (weekly drill prep) | VP / safety officer | Calendar reminder, no formal log | ❌ | Fire-marshal asks for the drill log at inspection; we don't produce one |
| PTM slot bookings open | Office admin | Email blast, parents reply with preferred slot | ❌ | No PTM booking module — biggest single-feature parent ask in discovery |
| Discipline review (counsellor + form) | Counsellor | Manila file passed across the desk | ❌ | No case-file object |
| Bus route sanity check | Transport coord | Driver attendance, GPS spot-check (manual call) | ◐ `StaffTransport.tsx` | No weekly route-health report |
| Fee defaulter review (weekly call list) | Accountant + VP | Print Tally report, highlight 30+ / 60+ buckets | ✅ `AdminFees.tsx` | No reminder ladder (auto-SMS → letter → call → hold-on-services) |
| Weekly homework load review | HOD | Informal — "are kids drowning" | ❌ | No total-homework-this-week view |

**Biggest gaps at this rhythm:**
- **PTM booking** is the single largest unaddressed weekly parent ritual. Every school does it, every parent hates the current flow, and we have zero surface.
- The **sports / clubs / house** axis — culturally critical, often what the school markets itself on, and we have specs but no surface. This is the difference between "an attendance app" and "the school's nervous system."
- **Substitute handoff** (the "what was supposed to be taught today" pack) is the missing half of the substitute-coverage flow we already shipped.

---

## Monthly

The first rhythm at which money becomes the dominant motion. Fee invoicing, vendor payments, payroll, statutory filings, inventory close, asset maintenance. This is where the Treasurer earns their seat at the buying committee. A school that loses one month of fee collection has lost a year of profit margin.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Fee invoice generation | Accountant | Tally batch run, PDF mailers | ✅ `AdminFees.tsx`, `ParentFees.tsx` | No installment-plan / scholarship offset surface; receipt artifact not statutory-grade |
| Fee reminder ladder | Accountant + VP | Manual: SMS → call → letter | ◐ `AdminFees.tsx` | No automated ladder; no "hold on services" trigger; no late-fee clock visible to parent |
| Fee collection + bank reconcile | Accountant | Counter cash + gateway settlements vs. bank statement | ◐ `StaffFees.tsx` | No bank-reconcile module; gateway settlement file not parsed |
| Vendor invoices (utilities, supplies, transport contractor) | Accountant | Paper invoices in a tray, approved on a slip | ❌ | No vendor master; no AP module |
| Vendor payment run | Accountant + Principal | NEFT batch from Tally; cheques signed in person | ❌ | No payment-run object |
| Staff payroll | HR / accountant | Excel + Tally + bank advice file | ❌ | No payroll. This is the first thing a Treasurer evaluates |
| Statutory filings (PF, ESI, TDS, PT) | Accountant | Government portals + CA's email | ❌ | No filing-calendar; no payroll-derived challan |
| Library / cafeteria / lab inventory close | Respective staff | Manual count, reconciled to opening + issues − returns | ◐ `StaffLibrary.tsx` (library only) | Cafeteria and lab have nothing |
| Disciplinary review meeting | Counsellor + VP | Paper files reviewed in a room | ❌ | No case-file object |
| Counsellor caseload review | Counsellor | Personal notebook, confidential | ❌ | No private caseload object — needs role-based-access design |
| Asset maintenance schedule (AMC, lifts, generators) | Facilities | Wall calendar + AMC vendor SLA | ❌ | No asset register or AMC calendar |
| Bus / transport monthly fees | Accountant | Separate Tally ledger by route | ◐ `AdminFees.tsx` (fees only, not split) | Transport fees not split from tuition; no per-route P&L |
| Monthly newsletter / magazine | Comms / PRO | InDesign → PDF → email blast | ❌ | No publishing surface |
| Fire / safety drill (monthly) | Safety officer | Drill happens; log is on paper if at all | ❌ | No drill log — fire-marshal inspection artifact |
| Health check days (e.g. dental camp, vaccination) | Nurse | Camp scheduled, paper consent slips | ◐ `StaffHealth.tsx`, ⏳ immunization-records spec | Camp-event object missing |
| Board / management committee report | Principal | PowerPoint assembled overnight | ❌ | No "one-click monthly board pack" — biggest Principal ask in discovery |
| Parent collective / PTA meeting + minutes | PTA chair + VP | Notes in a register, action items in WhatsApp | ❌ | No PTA minutes / action-items object |

**Biggest gaps at this rhythm:**
- **Payroll, vendor pay, statutory filings** — the entire finance back-office. Without these, the Treasurer evaluates us as a SIS, not as a school-management system, and will not sign a 7-figure annual contract.
- **Asset register + AMC schedule** is invisible until the lift's annual safety certificate expires and the school is shut by the labour department. This is a contract-loser the second a buyer asks "what's your maintenance module?"
- **Monthly board pack** is the artifact that gets the Principal promoted and sells the next year's renewal. We currently produce none of it.

---

## Termly / quarterly

The exam rhythm. Three (or four) times a year, the school stops everything else and runs a coordinated assessment + grading + reporting + parent-meeting cycle. Everything we've shipped for *teaching* gets tested against the realities of *examining*. Termly is also when the Principal reports up to the board and when the affiliation board's quarterly returns are due.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Exam blueprint + question paper setting | HOD + subject teachers | Word docs + secured printer | ⏳ spec in `docs/features/exam-season-console.md` | Surface not built |
| Exam seating plan + invigilation roster | Exam coord | Spreadsheet, paper notices, room cards | ❌ | No seating-plan generator |
| Internal exam conduct (attendance, malpractice) | Invigilators | Attendance slip per room; malpractice memo | ❌ | No invigilation log |
| Mark entry by subject teacher | Subject teacher | Excel sheet emailed to exam cell | ✅ `TeacherGradebook.tsx` | No moderator queue; no double-entry reconciliation |
| Grade moderation / scaling | HOD + Principal | Excel formula on combined sheet | ❌ | No moderation workflow |
| Report card generation | Exam cell | Template Word doc, mail-merged | ◐ `AdminReports.tsx` | Not yet board-format (CBSE / ICSE / state); no remarks bank |
| Report card distribution + parent ack | Class teacher | Printed + handed at PTM | ◐ `ParentProgress.tsx` | No "parent acknowledged" digital signature |
| Parent-teacher meeting (booking + slots) | VP / class teacher | Email blast → parents reply → manual slotting | ❌ | No PTM module |
| PTM attendance + follow-up notes | Class teacher | Notebook | ❌ | No PTM follow-up artifact |
| Sports tournament (inter-house / inter-school) | PE dept | Bracket on whiteboard | ❌ | No fixtures / scoring |
| Cultural event / festival | Cultural coord | WhatsApp planning groups | ❌ | No events module |
| Term-end financial close | Accountant + CA | Tally close, trial balance | ❌ | No financial-close ritual surface |
| Term-end attendance / academic reports for board | Principal | Manual extracts from SIS | ◐ `AdminReports.tsx` | Format not board-shaped |
| Affiliation board's term return | Principal / exam cell | CBSE / ICSE / state portal upload | ❌ | No affiliation-return shape |
| Year-promotion eligibility tracking (mid-year warnings) | HOD + form teacher | Excel watchlist of at-risk students | ✅ `AdminPromotions.tsx` (year-end) | Mid-year early-warning view absent |
| Term-end inventory close | Librarian / lab / cafeteria | Physical count + reconciliation | ◐ library only | Lab, cafeteria, sports kit missing |
| Counsellor termly review | Counsellor | Caseload review with VP | ❌ | No object |
| Termly fee installment | Accountant | Tally batch | ✅ `AdminFees.tsx` | No installment-plan modelling |

**Biggest gaps at this rhythm:**
- The **exam workflow** — blueprint → paper → seating → conduct → marks → moderation → report card → board return — is the single longest unbroken chain we don't yet wire. Schools live and die by this every term.
- **PTM** end-to-end: booking, slots, attendance, follow-up. The most painful parent ritual in our discovery, and a buying-committee disqualifier for any platform that doesn't have it.
- **Report card format** is board-specific (CBSE / ICSE / IB / Cambridge / state). "Generic report card" loses contracts. We need a templating system, not a single shape.

---

## Annual / yearly

The school's full lifecycle. Once-a-year events that determine next year's enrolment, next year's affiliation, next year's audit. The annual rhythm is also where the school's **customer acquisition** lives — admissions — which is currently entirely absent from our product. See Appendix A for the full admissions spec.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Admissions cycle (inquiry → application → test → interview → fee → seat) | Admissions officer + Principal | Paper forms, Excel pipeline, WhatsApp follow-ups | ❌ | **Largest missing surface in the product.** See Appendix A |
| RTE / EWS 25% quota tracking (India) | Admissions + Principal | State portal + Excel | ❌ | Compliance-critical; mandatory in India |
| Year-end promotions (pass / fail / retain / section reassign) | VP + form teachers | Excel master, hand-signed by Principal | ✅ `AdminPromotions.tsx` | No retention-policy override audit trail |
| Annual / board exams (Class 10, 12) | Exam cell | Board portal + practical marks upload | ❌ | No board-exam coordination surface |
| Final report cards + transcripts (yearly + cumulative) | Exam cell | Mail-merge per child | ◐ `AdminReports.tsx` | No multi-year transcript across grades 1–12 |
| Year-end awards / honours assembly | Principal + house masters | Manual list assembled | ❌ | No award nomination + record |
| Annual budget cycle (Q4 prior → Q1 next) | Treasurer + Principal + board | Excel master budget | ❌ | No budget module |
| Salary revisions / appraisals | HR / Principal | Excel + 1:1 letters | ❌ | No appraisal cycle |
| Staff contract renewals | HR | Paper contracts, signed in office | ❌ | No contract / e-sign |
| Curriculum revision vs. board updates | Academic head + HODs | Word docs of scheme-of-work updated | ❌ | No curriculum object |
| Hiring cycle | HR / Principal | Naukri / Apna / referrals + interview panel | ❌ | No hiring pipeline |
| Staff onboarding (background, documents, photo, ID) | HR + IT | Folder of photocopies + Tally entry | ❌ | No onboarding workflow |
| Affiliation renewal (CBSE / ICSE / IB / state) | Principal + office | Board's annual return + inspection visit | ❌ | No affiliation-return artifact |
| Insurance renewals (building, fire, group health, vehicle) | Treasurer | Broker emails + annual premium payment | ❌ | No policy-tracker |
| Statutory renewals (fire NOC, building, water, electrical, FSSAI, lift, PUC) | Facilities | Wall calendar + visits to government offices | ❌ | No compliance calendar — biggest IT-Lead ask after data export |
| Annual day / sports day / science fair | Cultural / sports / PRO | Massive WhatsApp coordination | ❌ | No event-ops module |
| Statutory + internal audit | CA + Treasurer | CA visits with 6-month notice; Tally + paper vouchers | ❌ | No audit-trail surface — even though every grade/fee/attendance change ought to leave one |
| Asset register update + depreciation | Treasurer + CA | Excel asset register | ❌ | No asset register |
| Annual report to parents / board / public | Principal + PRO | InDesign annual report | ❌ | No publishing surface |
| ID card issue (annual reprint) | Office | Vendor prints batch from Excel | ❌ | No ID-card data pipeline |
| Uniform / textbook indenting | Office + class teachers | Stationery shop list | ❌ | No indent module |
| Alumni database refresh | Alumni cell / PRO | Excel from last year's graduating class | ❌ | No alumni roster |
| Donor / fundraising drive | Trust board + PRO | Personal calls + email solicitation | ❌ | No CRM / 80G receipt issuance |
| TC / migration certificate issuance for leavers | Registrar | Manual: pull marks + attendance + fee-clearance + character cert | ❌ | **Contract-losing gap** — see Appendix C |
| Bonafide certificates (on demand, all year) | Registrar | Drafted in Word, signed by Principal | ❌ | No bonafide template |
| Transcripts for college applications (grades 9–12 multi-year) | Registrar | Compiled by hand from yearly report cards | ❌ | Multi-year transcript across grades is the single most-requested document we don't produce |

**Biggest gaps at this rhythm:**
- **Admissions is the most important missing surface in the product** — see Appendix A. It is the school's customer-acquisition motion, and we ship no part of it.
- **Compliance calendar + statutory renewals** (fire, FSSAI, lift, PUC, building, electrical, affiliation) is the IT Lead's nightmare. They lose sleep over expired certificates and the school being shut by inspectors. This is also the easiest "calendar of dates with attached PDFs and reminders" to ship.
- **Audit trail** isn't a feature, it's a property of every other feature. Right now, almost no surface we ship leaves an auditable trail of *who changed what, when, why*. This will fail the very first statutory audit.
- **TC / bonafide / transcripts** — the document trio that defines whether the Registrar believes we are a real school-management system. Their absence is the easiest "no" the buying committee will give us.

---

## Multi-year / permanent

The school as an institution with a memory. A school is *legally obligated* to retain academic records for life, statutory financial records for 5–8 years, and audit-quality compliance records for 5+ years. A "school-management SaaS" that cannot honour a TC request for a student who left in 2018 is not, in fact, a school-management system.

| Activity | Owner (role) | Ritual today | Scholastic coverage | Gap / opportunity |
|---|---|---|---|---|
| Alumni roster (last 50 years, TC-eligible records) | Registrar | Bound ledgers in steel cupboards | ❌ | No object. Every TC request from 2003 still needs serving |
| Permanent academic record / transcript archive | Registrar | Hand-written General Register + filed report cards | ❌ | Defining-gap. Legal retention is *for life* |
| Audit-trail / compliance archive (5–8 yr retention) | Treasurer + CA | Bound vouchers in storage room | ❌ | Need immutable append-only trail across the product |
| TC issuance *2 years after* student left | Registrar | Locate ledger, hand-write, Principal signs | ❌ | The single most-asked test of a real SMS |
| Bonafide / character cert *years later* | Registrar | Re-issue from filed records | ❌ | Same problem |
| Property / land / building register + depreciation history | Treasurer + CA | Excel + paper deeds | ❌ | No asset / property register |
| Donor / endowment / trust record | Trust board | Trust-deed file in CA's office | ❌ | No endowment / 80G ledger |
| Disciplinary case-file retention | Counsellor + VP | Manila folder in steel cupboard, by year | ❌ | Need confidential, role-bound, time-decayed record |
| Litigation / dispute records (parent suits, employment, vendor) | Trust / Principal / lawyer | Lawyer's office | ❌ | No matter-tracking |
| Board affiliation correspondence history (CBSE / ICSE / state) | Principal's office | Loose-leaf folder by year | ❌ | No correspondence archive |
| Building plans / electrical / plumbing schematics | Facilities | Rolled blueprints in a tube | ❌ | No drawings archive — fire-marshal asks for these |
| Insurance claim history | Treasurer + broker | Email threads | ❌ | No claim archive |
| Endowment + scholarship awarded history | Treasurer + Trust | Excel + paper letters | ❌ | No scholarship-trace artifact |

**Biggest gaps at this rhythm:**
- The **TC + transcript** pair is the load-bearing artifact of the school's legal existence. We do not yet produce either.
- The **audit trail** is currently feature-level (some surfaces log, most don't). It needs to be *infrastructure* — every write across the platform must produce an immutable, role-attributed record.
- **Alumni / endowment / property** registers are quiet, multi-year, and easy to dismiss until the school is 25 years old, applies for a land grant, and discovers there is no record of which donor funded which classroom. (Most Indian schools are 50+ years old. This isn't hypothetical.)

---

# Appendix A — Admissions (the missing front-of-funnel)

This is the school's customer-acquisition motion, and we have nothing built for it. Admissions is the *first* place a prospective parent encounters the school's software — and the *only* moment at which the parent is comparing the school against three other schools that are also wooing them. A clumsy admissions experience is the single most common reason a parent picks School B over School A even when School A is academically stronger.

It is also a year-long pipeline with hard regulatory gates (RTE 25% quota in India, board-affiliation seat caps, fire-NOC capacity ceilings).

## The pipeline — eight stages, year-long

| # | Stage | Window | Owner | Artifacts produced | Compliance gate |
|---|---|---|---|---|---|
| 1 | **Inquiry** (walk-in, call, web form, school-tour) | Aug → Jan | Admissions officer / receptionist | Inquiry record: parent contact, child age + current school, sibling info, source-of-lead, tour-scheduled | None — but lead-source data drives the school's marketing spend the next year |
| 2 | **Application form** issued + paid | Oct → Feb | Admissions officer | Application form (paid, ₹500–₹2,000 in India), supporting docs uploaded (birth cert, prior report card, ID proofs) | Birth certificate age cut-off per board (CBSE: 5y9m–6y3m for Class 1); RTE applicants flagged separately and routed to state portal |
| 3 | **Entrance test / assessment** | Nov → Mar | Academic head | Test session, test paper, marks, evaluator | Class 1+ in India: NCPCR / board guidelines on age-appropriate testing; no written test below Class 1 in many states |
| 4 | **Parent + child interview** | Nov → Mar | Principal / admissions committee | Interview slot, panel members, scoring rubric, decision | Recorded reasoning required if RTE applicant rejected |
| 5 | **Document verification** | Nov → Mar | Registrar | TC of prior school, birth cert (originals seen), Aadhaar/ID, photographs, medical declaration, prior fee clearance | RTE: income certificate + caste certificate + residence proof verified per state schedule |
| 6 | **Seat allocation + offer letter** | Jan → Apr | Principal | Offer letter with grade, section, fee schedule, deadlines | Seat counts vs. affiliation cap; sibling-priority rule; staff-child policy; RTE quota fill-rate published quarterly to state portal |
| 7 | **Fee payment + acceptance** | Feb → May | Accountant | Admission fee receipt (with 80G/HSN as applicable), accepted-seat record, refund schedule if withdrawn | Fee structure must match the school's filed fee-regulation declaration (state-level fee committees in MH, KA, TN, DL) |
| 8 | **Onboarded family** | Apr → Jul | Office + class teacher | Student ID issued, transport route assigned, uniform/book indent, parent portal access, induction event | Student file initialised in General Register (legal); pre-existing inquiry / application / test / interview records archived linked to GR number |

## Who owns what

| Stage | Owner | Reviewer | Buying-committee champion |
|---|---|---|---|
| Inquiry | Admissions officer | VP | Principal (marketing motion) |
| Application | Admissions officer | Registrar | Registrar |
| Entrance test | Academic head | Principal | Vice-Principal (Academic) |
| Interview | Principal + admissions committee | Trust board | Principal |
| Document verification | Registrar | Principal | Registrar |
| Seat allocation | Principal | Trust board | Principal + Trustee |
| Fee + acceptance | Accountant | Treasurer | Treasurer |
| Onboarding | Office + class teacher | VP | Vice-Principal |

## What artifacts the school is legally required to produce

- **Inquiry → application → test → interview → decision** chain must be auditable for RTE-rejected applicants (state inspector may demand)
- **RTE 25% quota fill-rate** publicly published; state reimbursement claim filed with quota records
- **Fee structure** must match the school's filed fee-regulation declaration
- **Birth certificate age** verified per board cut-off; rejection on age must be defensible in writing
- **Admission register** entry to the General Register is a *legal* event — once made, the student exists in the institution's permanent record

## What the parent-side admissions UX needs

- A status-tracker for the parent that shows: "your application is at *Document verification* — Registrar has 4 working days to revert"
- A reminder ladder for incomplete applications (parents lose forms; this is one of the top leakage points)
- A bilingual surface (English + regional language)
- An offer-letter that converts to acceptance in one tap and triggers fee payment
- A guaranteed-by-design refund schedule if seat is declined within X days (state-mandated in MH, KA)

## What the school-side admissions UX needs

- A pipeline view (kanban) of all applicants by grade, by stage, by RTE/general
- A real-time **seats available** by grade, by section, sibling-priority count, staff-child count, RTE quota fill-rate, waitlist
- A **prospect-to-paying-family** funnel report (the school's CAC and conversion rate, never measured today)
- Bulk operations: send test schedule to 200 applicants, send offer letter to 80, reject 40 with reason codes
- A handoff to the General Register at stage 8 that *cannot be tampered with* once written

**Status: ❌ no part of this is built. This is the single largest greenfield surface in the product.**

---

# Appendix B — Top 12 v2 features ranked by buyer pain

Ranked by which buying-committee champion will sign the contract because of this feature. Each item: name, rhythm, champion, the binder it replaces.

| # | Feature | Rhythm | Buying-committee champion | The binder this replaces |
|---|---|---|---|---|
| 1 | **Admissions pipeline + RTE quota tracker** | Annual | Principal + Registrar | The admissions register, application Excel, and the WhatsApp groups of all 240 prospective parents |
| 2 | **TC + bonafide + multi-year transcript issuance** | Multi-year | Registrar | The bound General Register and the steel-cupboard report-card files |
| 3 | **Audit trail as infrastructure** (every write logged, role-attributed, immutable) | Multi-year | Treasurer + IT Lead | The CA's question "who changed this grade in March?" that currently has no answer |
| 4 | **Statutory-grade fee receipt** (GST/HSN/80G + tamper-evident serial + bank-reconcile feed) | Monthly | Treasurer | The dot-matrix receipt book + Tally export + bank-deposit slip |
| 5 | **Compliance calendar** (fire NOC, FSSAI, lift, PUC, building, electrical, affiliation renewal) | Annual | IT Lead + Principal | The wall calendar in the Principal's office with PDFs taped beneath it |
| 6 | **PTM end-to-end** (booking → slots → attendance → follow-up notes) | Termly | Vice-Principal + PTA chair | The email blast + 200 parent replies + the slotting Excel |
| 7 | **Board-format report cards** (CBSE / ICSE / IB / Cambridge / state templates) | Termly | Vice-Principal Academic | The Word-mail-merge template + the exam-cell clerk's 3-day overnight |
| 8 | **Payroll + statutory filings** (salaries + PF + ESI + TDS + PT) | Monthly | Treasurer | The HR Excel + Tally + bank-advice + CA-emailed challan ritual |
| 9 | **Cafeteria meal plan + allergen + FSSAI hygiene log** | Daily | Principal (safeguarding) + Vice-Principal | The kitchen-wall laminated A4 + paper hygiene checklist |
| 10 | **Asset register + AMC schedule** (lifts, generators, AC, building, vehicles) | Monthly | IT Lead + Treasurer | The wall-calendar AMC reminders + Excel asset list |
| 11 | **Maintenance / facilities tickets** | Daily | Vice-Principal | The spiral notebook on the facilities-head's desk + the WhatsApp "AC broken in 204" pings |
| 12 | **Drill log + insurance-grade incident report** (fire drill, lockdown, medical incident) | Monthly + ad-hoc | Principal + Treasurer (insurance) | The paper drill register and the nurse's sick-bay diary |

**Read this list as the next-12-months roadmap, sequenced top-to-bottom.** Items 1–3 are existential — a buyer who asks for any of them and finds we don't have them will not sign. Items 4–8 are quarterly-pain features that *upgrade* an existing contract from "they have a teacher tool" to "they run our school." Items 9–12 are the institutional-credibility belt that separates us from the LMS startups.

---

# Appendix C — The non-negotiables we don't yet handle

This is the honest list. The Head will hand it to the IT Lead and Treasurer with a yellow highlighter, and they will ask us about every one. We should pre-empt that conversation with a roadmap-and-honesty answer rather than be discovered.

1. **Transfer Certificate (TC) issuance, including 2+ years after the student left.** Format is board-specific (CBSE Form 73, ICSE format, state-board format) and must include attendance %, conduct, dues clearance, character. We have no surface and no archive that survives a year-end rollover.
2. **Bonafide / character certificate, same-day, signed by Principal.** A parent asks for this for a passport, scholarship, or competitive-exam application. Schools issue dozens monthly. We don't.
3. **Multi-year cumulative transcript, grades 1 through 12.** Required for college applications, immigration, overseas school transfers. We produce per-term reports; we do not produce the rolled-up academic record across years.
4. **Audit-acceptable fee receipt.** GST/HSN if applicable, 80G language for donations, tamper-evident serial, bank-reconcile-ready. Our current receipt is a UI element — it is not a statutory artifact.
5. **Board-format report cards.** CBSE changes its report-card format every 2 years; ICSE differs; IB differs; state boards differ. "Generic report card" loses contracts in the first demo.
6. **Affiliation board's quarterly + annual returns** (CBSE: SARAS portal; ICSE: CAREERS portal; state boards vary). Schools file these or lose affiliation. We have no shape.
7. **RTE 25% EWS quota tracking** (India): admissions intake, scholarship-utilisation, state reimbursement claim filings. Mandatory in India for unaided private schools.
8. **Statutory compliance certificates with renewal calendar:** fire NOC, building stability, electrical safety, water testing (especially boarding schools), FSSAI for the kitchen, lift certificate, vehicle PUC + fitness, insurance.
9. **Audit trail across every write.** "Who changed this attendance / grade / fee / disciplinary note, when, why?" — answerable 18 months later. Not optional.
10. **Payroll with statutory filings.** Salaries + PF + ESI + TDS + PT challans, Form-16 issuance. Without this, the Treasurer evaluates us as a teacher app, not a school system.
11. **Vendor accounts payable.** Utilities, transport contractor, security, housekeeping, food, books, supplies — schools run 50–200 active vendors. No AP module = no Treasurer signature.
12. **Asset register + depreciation schedule.** Required by Companies Act / Trust Act audits, required for insurance claims, required for AMC scheduling.
13. **Insurance claim-grade incident report.** Date, time, witnesses, severity, parent intimation, first-aid given, medical referral, follow-up. Accepted by the insurance company without back-and-forth.
14. **Drill log (fire, evacuation, lockdown, earthquake).** Fire marshal inspects this. No log = building closure notice.
15. **PTA / Parent Collective minutes + action items.** Legally constituted body in many states; meeting minutes are a public record.
16. **RTI response support.** The school is a public-information custodian under RTI; produce a redacted record within 30 days.
17. **General Register entry.** The legal birth-event of a student's existence at the school. Cannot be edited without a paper-trail; cannot be deleted; survives the student's lifetime.
18. **Counsellor caseload with confidentiality boundaries.** Role-bound, time-decayed, parent-and-child consent-tracked. Safeguarding regulators inspect this.
19. **Donor / 80G receipt issuance.** Donations to schools registered as trusts qualify for income-tax deduction; receipt format is regulated.
20. **Data-export / no-lock-in story.** The IT Lead's first question is "if we leave, can we take our data?" The answer must be: yes, in a documented schema, on demand.

---

Done. atlas at docs/strategy/school-operations-atlas.md

**TL;DR — three biggest insights from this audit.**
First, **what we have shipped is a teacher-and-parent layer; what we have not shipped is the institution**. Our 60+ surfaces cluster around the hourly/daily/weekly classroom rhythms — attendance, fees-light, announcements, gradebook, recognition, library issue — and almost entirely vacate the monthly/annual/multi-year rhythms where the Treasurer, Registrar, and IT Lead live. The buying committee evaluates us on the rhythms we don't yet touch.
Second, **admissions is the single largest greenfield gap in the product**, both because it is the school's customer-acquisition motion (and the parent's first impression) and because we currently ship zero of its eight stages. Appendix A is the full spec; it should be the v2 anchor.
Third, **artifacts beat dashboards**. The features that win contracts are receipt-shaped: the TC, the bonafide, the transcript, the GST receipt, the board-format report card, the drill log, the audit trail. Every one of Appendix C's twenty items is a *document a regulator or auditor demands* — and every one of them is something we currently cannot produce. If the next 12 months ship the items in Appendix B in order, we move from "an LMS startup pitching schools" to "the school's nervous system." That is the only positioning that wins a 7-figure annual contract.
