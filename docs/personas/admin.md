# School Admin — discovery

> Persona: **Mrs. Priya Ramanathan**, 47, Vice Principal & de-facto Head of Operations at St. Edmund's Senior Secondary, a 1,180-student CBSE-affiliated K–12 day school in Pune. She reports to the Principal, manages a 6-person office (admissions, accounts, exams, records, two clerks), and is the bottleneck through whom 80 teachers, 1,180 families, the board, and the affiliation board (CBSE) all funnel.
>
> She has used a PowerSchool-style SIS for 4 years and hates it. She uses WhatsApp Business for parent communication, Excel for everything the SIS can't do, and a 1990s-era physical "movement register" for student attendance audits.

---

## A day in the life

**6:48 am** — Priya is on her phone in the auto-rickshaw, scrolling the *Approvals* WhatsApp group. The transport coordinator has flagged that Bus Route 7 has a substitute driver today; she needs to push a parent alert before 7:10 am pickup. She forwards a templated message to the class teachers of the 34 kids on that route. Nobody knows if the parents actually got it.

**7:35 am** — At her desk, two parents are already waiting outside her office. One wants a Transfer Certificate for a daughter moving to Bangalore (the office has had the request for 11 days, no one is sure where it is in the chain). The other is contesting a ₹3,500 late fee. Priya doesn't have the fee history in front of her — she has to call the accounts clerk, who has to open the Tally export.

**8:15 am** — Morning assembly. While the Principal speaks, Priya opens a Google Sheet on her phone: today's substitute-teacher assignments. Mr. Joshi (Class 8 Hindi) is on sick leave. She mentally moves Ms. Reema from her free period in 9C to cover, but she also knows Reema is the form teacher of 7B which has a parents' meeting at 2pm. She makes a note on the back of an envelope.

**9:10 am** — Attendance roll-ups start arriving. Form teachers submit class attendance to a Google Form she set up because the SIS module is "garbage" (her word). She manually reconciles three classes whose teachers were late submitting. A student in 11A is marked absent but his mother just dropped him at the gate at 9:05; she has to chase the gate register.

**10:00 am** — Admissions enquiry from a prospective parent for the upcoming year. She walks them through the building because the admissions clerk is on lunch. She has no consolidated view of: how many seats are open per grade, what the sibling-priority count is, or whether the parent's older child (currently in 4B) is in good fee standing.

**11:30 am** — Affiliation paperwork. CBSE wants the updated staff list, qualification certificates, and pupil-teacher ratio per grade. The list lives in three places: HR Excel, the SIS, and the principal's personal Google Drive. She spends 50 minutes producing a single PDF.

**1:00 pm** — Lunch at her desk. She opens the *fee defaulters* report. 89 families are past 30 days, 23 are past 60. She has to personally call the 60+ list because the office clerks "don't have the tone." She makes 6 calls in 22 minutes.

**2:30 pm** — Disciplinary referral. A Class 9 student has been caught with a vape pen — third incident. The form teacher has written it on paper. Priya has no system view of this student's prior referrals; she has to ask the class teacher to find the previous slips. She decides on a 3-day suspension. She has to notify: parents, all subject teachers (so they prep make-up work), the transport in-charge (to stop the bus pickup), and the canteen (for the pre-paid meal refund). She does this in 4 separate WhatsApp messages and 1 email.

**4:00 pm** — Exam cell. CBSE pre-board marks need to be uploaded to the affiliation portal in a specific column order. Marks live in 14 teacher spreadsheets with inconsistent column headers. She copy-pastes for 90 minutes.

**5:45 pm** — Just before leaving, the Principal asks: "How are we tracking on the new-admissions target for next year?" Priya has no real answer. She says "we're at about 60% of capacity for Grade 1" — a guess.

**8:30 pm** — At home, she's still on WhatsApp. A parent is asking why the bus didn't show up for the return route. (It did; the kid missed it.) The transport coordinator has gone to bed. She apologizes on his behalf.

**Where time leaks:**
1. Re-keying data between systems (SIS ↔ Excel ↔ Tally ↔ CBSE portal ↔ WhatsApp).
2. Acting as a human router because there's no audit-able request workflow.
3. Reconciling discrepancies caused by paper + digital duplication.
4. Communicating the same fact to multiple constituencies.
5. Producing the same report shaped slightly differently for board / CBSE / parents / principal.

---

## Jobs to be done

- **When** a teacher reports out sick at 6 am, **I want to** reassign their periods to free-period staff and notify affected classes/parents within 20 minutes, **so I can** start the school day without lost instructional time.
- **When** a parent walks into my office about *any* issue (fees, TC, complaint, admission), **I want to** see their family's full timeline on one screen, **so I can** answer without making three phone calls.
- **When** fees go past due, **I want to** escalate automatically through reminder → courtesy call → late-fee → hold-on-services, **so I can** stop personally calling 23 families a week.
- **When** the affiliation board (CBSE/ICSE/IB/state board) asks for a compliance report, **I want to** generate it in the format they require with one click, **so I can** stop spending half a day per report.
- **When** a disciplinary incident occurs, **I want to** log it, see the student's pattern, decide an action, and notify every stakeholder (parents, subject teachers, transport, canteen) in one workflow, **so I can** be both fair and fast.
- **When** prospective parents enquire, **I want to** see real-time seat availability, sibling priority, and waitlist position by grade, **so I can** give a credible answer in the moment.
- **When** the school day starts, **I want to** see one dashboard with: attendance %, substitute gaps still open, overdue items needing my approval, the day's events, **so I can** triage the morning in 5 minutes.
- **When** I send a school-wide communication, **I want to** know who actually received and read it, **so I can** trust that "we informed the parents" means something.
- **When** the board asks "how is the school doing," **I want to** show academic, financial, attendance and admissions health on one page with trend lines, **so I can** stop assembling slide decks.
- **When** a student transfers in or out, **I want to** generate the TC/admission record with all academic history, fee clearance, and document chain-of-custody, **so I can** hand over a clean file in under 10 minutes.
- **When** a new academic year begins, **I want to** roll over sections, promote students, archive last year, and re-issue ID cards in a guided workflow, **so I can** not lose two weeks in July to plumbing.
- **When** an inspection or accreditation visit is announced, **I want to** produce the policy + compliance binder on demand, **so I can** look prepared instead of panicked.

---

## Recurring rituals

**Daily**
- Morning triage: attendance reconciliation, substitute assignments, gate register vs. roll call.
- Approve outgoing communications (fee notices, leave responses, event notices).
- Approve leave requests (staff + students).
- Handle walk-in parents and surprise asks from the Principal.
- Read & action the parent complaint queue (currently: WhatsApp DMs).
- Sign off the day-end cash position from accounts.

**Weekly**
- Run the fee-defaulter report, decide the call list.
- Substitute load review — which teachers are overloaded.
- Staff briefing prep — what to announce on Monday.
- Discipline review with counsellor and form teachers.
- Bus route sanity check (driver attendance, GPS spot checks).
- Approve mid-week academic announcements & circulars.

**Monthly**
- Board / management committee report (academic + financial + admissions + HR).
- Fee collection close + bank reconciliation sign-off.
- Staff attendance & leave-balance close.
- Vendor payments approval batch.
- Parent satisfaction pulse (currently informal).

**Per term (3–4× a year)**
- Exam scheduling & invigilation rota.
- Report card sign-off and release.
- Parent-teacher meeting (PTM) scheduling + slot allocation.
- Co-curricular event calendar lock.
- Fee instalment cycle close.

**Yearly**
- Promotion / retention decisions across grades.
- Section re-balancing and form-teacher allocation.
- Year roll-over: archive, re-enrol, ID re-issue, timetable rebuild.
- Admission cycle: prospectus, open house, application, test, interview, offer, deposit, enrolment.
- CBSE/ICSE affiliation renewal & compliance filing.
- Staff appraisal & contract renewal.
- Fee structure revision and board approval.
- Audit (statutory + internal).

**Triggered (irregular)**
- Inspections, accreditation visits, RTE compliance checks.
- Crisis comms (illness outbreak, weather closure, security incident).
- Transfer Certificate issuance.
- New staff onboarding.

---

## Pain points (sourced from real-school anecdotes / common LMS complaints)

1. **The "five-system shuffle."** Same data lives in SIS + Tally + Google Drive + WhatsApp + paper. Reconciling is a part-time job. PowerSchool has a SIS but expects schools to bring their own ERP and parent app, so nothing actually unifies.
2. **No single view of a family.** A parent with three kids appears as three records. Admins want a household view — fees rolled up, comms preferences merged, discipline patterns visible across siblings. Veracross does this best; PowerSchool barely tries.
3. **Substitute-teacher chaos.** No system tells the admin "Ms. Reema is free 2nd period AND qualified to teach Class 8 Hindi AND not on any duty roster conflict." Bloomz / ClassDojo don't touch this. Schoology assumes the substitute already has a login (they often don't).
4. **Fee follow-up is emotional labor.** Admins end up personally calling because templated SMS doesn't work and Tally can't escalate. There's no tone-aware nudging pipeline.
5. **WhatsApp is the de-facto LMS.** Every Indian school admin has 14 WhatsApp groups. They are noisy, un-searchable, un-auditable, and the source of every parent complaint about "I never got the message." Bloomz tries to replace this; Indian schools don't switch because WhatsApp has 100% adoption.
6. **Approvals have no audit trail.** Leave approvals, fee waivers, TC issuance, vendor payments — all happen in person or over WhatsApp. When something goes wrong (a parent says "you approved this"), there's no record.
7. **The board report ritual.** Every month/quarter, the admin spends a day assembling a board pack from disparate sources. The numbers never quite agree. Veracross has nice dashboards but is priced for US private schools.
8. **Affiliation compliance is opaque.** CBSE / ICSE / IB / state boards each want their own format. No SIS exports in CBSE's exact XLSX shape. Admins hand-massage.
9. **Year roll-over breaks everything.** Promoting students, re-sectioning, archiving last year, opening new admissions — most SIS treat these as separate destructive operations. PowerSchool has "end-of-year process" but it's documented across 14 KB articles.
10. **No memory of "soft" history.** Why did we waive this family's fees three years ago? Why is this kid on a behavior plan? The institutional memory walks out when the principal retires. Nothing captures the *narrative* of a school.
11. **Inspections are panic events.** A surprise RTE inspection means three days of stapling printouts. There's no "compliance binder" view that's always current.
12. **Parents perceive the school as slow.** TC takes 11 days. Fee receipts take 3 days. Refunds take a month. None of this is technically hard; it's all queue-management.
13. **Staff onboarding is paper-based.** New teacher joins, fills 9 forms, scans 6 documents, no one knows where they end up. When CBSE asks for the staff qualification list, half the docs are missing.
14. **Substitute & part-time staff are invisible to the SIS.** They teach real classes but don't have logins, payroll entries, or attendance.
15. **Mobile is an afterthought.** Most SIS are desktop-first. The admin is on her phone 70% of the day. Schoology's mobile app for admins is "barely usable" (common complaint).
16. **No tone in the data.** A dashboard shows "92% attendance" without saying "and that's down 3 pts from same week last year, driven mostly by Grade 8." Admins want context, not just numbers.

---

## Information they consume vs. produce

**Consume**
- Daily attendance (student + staff), gate register, transport status.
- Fee status: collected, outstanding, aging buckets, mode mix.
- Academic performance roll-ups: section / grade / subject.
- Disciplinary referrals and counsellor notes.
- Admissions funnel: enquiries → applications → tests → offers → deposits → enrolments.
- Parent complaints, suggestion box, PTM feedback.
- Staff attendance, leave balances, substitution load.
- Vendor invoices, cash position, bank reconciliation.
- Inventory: textbooks, uniforms, lab consumables, IT assets.
- Board / affiliation circulars and policy updates.
- Calendar: events, exams, holidays, public-board deadlines.

**Produce**
- Approvals: leaves, TCs, fee waivers, discipline actions, vendor payments.
- Communications: circulars, alerts, newsletters, individual parent responses.
- Reports: board pack, CBSE/ICSE filings, audit, RTE compliance, internal MIS.
- Policies & SOPs: code of conduct, fee policy, leave policy.
- Schedules: timetable approvals, exam schedule, invigilation rota, event calendar.
- Decisions logged: promotion/retention, scholarship grants, accommodation plans.

---

## Adjacent stakeholders

- **Principal** — strategic direction, final approval on policy, public face. Admin briefs them daily/weekly; receives directives.
- **Teachers / Form Teachers** — hand off attendance, marks, discipline referrals, leave requests *to* admin. Receive substitute assignments, timetables, circulars *from* admin.
- **Office staff (admissions, accounts, exams, records, clerks)** — admin's direct reports; she delegates and approves their work.
- **Parents** — primary external constituency; admin handles escalations, fees, complaints, TCs.
- **Students** — usually indirect, but admin handles discipline, leave, transport, scholarships directly.
- **Transport coordinator + drivers** — daily ops handoff: route changes, attendance, incidents.
- **Counsellor / Special Educator** — receives behavior referrals from admin; produces accommodation plans that admin must enforce.
- **Vendors** — uniform supplier, book supplier, mess/canteen, IT vendor, transport contractor — admin approves payments and SLAs.
- **Board of management / Trustees** — admin produces monthly MIS for them.
- **Affiliation board (CBSE / ICSE / IB / State)** — admin files compliance, exam data, infrastructure attestations.
- **Statutory bodies** — RTE inspector, fire safety, municipal, income-tax — admin produces compliance docs.
- **Auditors** (internal + statutory) — admin coordinates their visit, opens books.
- **Alumni & prospective parents** — admin owns the front-of-house experience.

---

## Feature ideas (unfiltered, brainstorm)

**Operational dashboard / morning briefing**
- A "Today at St. Edmund's" landing page: attendance %, staff out, substitute gaps, overdue approvals, day's events, weather + transport status.
- AI-written morning brief: "3 staff on leave, 2 substitute gaps still open. 89 fees past 30 days. Bus 7 has a sub driver. Grade 8 attendance is below 90% for the third day."
- "Inbox zero" pane: approvals queued for her, with predicted-effort badges.

**Family / Household view**
- One record per *family*, not per student. Roll up fees, comms preferences, discipline patterns across siblings.
- Family timeline: every interaction (fees paid, complaints raised, awards received, TCs issued) on one scroll.
- Sibling discount auto-applied; one fee statement per family option.

**Substitute & timetable management**
- "Who can cover this period" suggester — filters by free slot + subject qualification + duty roster + workload balance.
- One-click substitute assignment with auto-notification to teacher, class students/parents, and gate.
- Daily timetable view that pulls today's overlay (subs, room changes, special events) on top of the master.

**Fee lifecycle**
- Aging buckets with tone-graded reminder ladder (gentle → firm → service-hold).
- Auto-templated WhatsApp + SMS + email + voice-bot reminders with delivery + read receipts.
- Family-level fee plan with sibling rollups, partial payments, instalments, late-fee waivers (with audit trail).
- Predict which families are likely to default this cycle based on payment history.

**Approvals & audit trail**
- Single "Approvals" inbox: leaves, TCs, fee waivers, vendor payments, refunds, discipline actions.
- Every approval logs who, when, justification, attached evidence — exportable as an audit file.
- Delegated approval rules (e.g. accountant can approve refunds under ₹5,000).

**Admissions pipeline**
- Real-time funnel by grade: enquiries → applications → tests → offers → deposits → enrolments.
- Live seat-availability dashboard per grade.
- Sibling priority queue + waitlist with auto-promotion.
- Open-house RSVP and slot booking for prospective parent tours.
- Document checklist per applicant with status indicators.

**Communications hub**
- One outbound channel (in-app + email + SMS + WhatsApp Business API) with delivery + read receipts.
- Audience targeting: by grade, section, route, opt-in groups, individuals.
- Approval workflow before broadcast.
- Templated library: weather closures, exam reminders, fee reminders, event invites.
- Two-way: parents can reply, replies routed to right form teacher / office, not lost.

**Discipline & wellbeing**
- Incident log with categories, evidence (photo/note), parties involved, action taken.
- Pattern detection: "this is Aman's 3rd referral in 6 weeks."
- Action workflows (warning / detention / suspension) with auto-notifications to all stakeholders.
- Counsellor handoff with privacy walls.
- Restorative practices log (not just punitive).

**Board / Affiliation reporting**
- Pre-built CBSE / ICSE / IB / State board exports in their exact column shapes.
- Board pack auto-generated monthly (PDF + interactive link), with editorial-style narrative ("This month, attendance held steady while admissions enquiries grew 18% vs last September.").
- Inspection-ready compliance binder, always current.

**Year roll-over**
- Guided workflow: promote students → re-section → archive last year → open new year → reissue IDs.
- Preview mode: "if I promote these 110 students, here's what each new section will look like."
- Rollback for the first 72 hours.

**Staff records**
- Staff file: contract, qualification certs, background check, payroll, attendance, leave, appraisal, training hours.
- Affiliation board export of staff list with one click.
- Sub / part-time staff treated as first-class records.

**Inspection / compliance binder**
- Always-current "if an RTE inspector walked in today" view.
- Per-policy status: fire safety cert (expires in 60 days), pollution clearance (current), child protection policy (last reviewed 14 months ago — flag).

**Calendar & academic year planning**
- Master academic calendar with: exams, holidays, events, board deadlines.
- Conflict detection: "exam scheduled the day before a long weekend; parents will complain."
- Drag-to-reschedule with cascade impact preview.

**Document workflows**
- TC issuance pipeline: parent requests → form-teacher signs off academic record → accounts confirms fee clearance → admin issues → parent collects (or e-signed PDF).
- SLA timers per document type. Overdue items escalate.
- Document chain-of-custody log.

**Vendor & inventory**
- Vendor SLA tracking (uniform supplier delivers on time?).
- Inventory of textbooks, uniforms, lab consumables tied to issuance to students.
- Vendor invoice approval queue with budget guardrails.

**Insights & narrative reports**
- Editorial-style monthly report: "September at St. Edmund's" — written, not just charted. Attendance prose, financial prose, admissions prose, with chart sidebars.
- Year-over-year comparisons baked in.
- Cohort analysis: "the Grade 9 batch that joined in 2022 vs prior cohorts."

**Parent experience signals**
- Parent app NPS-style pulse.
- Complaint heatmap by topic & section.
- Response-time SLA on parent queries.

**Transport**
- Live bus board: routes, drivers, GPS, students checked-in.
- Parent alert on bus delay > X minutes.
- Substitute driver / route-deviation log.

**Health & safety**
- Sick-bay log with parent auto-notification.
- Outbreak watch: if 5+ kids in one section are out sick this week, flag.
- Allergy + medication register accessible to teachers and nurse.

**Scholarships & financial aid**
- Application + review + grant workflow.
- Aided-student rollups for the board.
- Discretion log: "why did we grant this?"

**Search**
- One search box: students, families, staff, documents, incidents, approvals.
- Type "Aman 9C" → his profile, family, recent incidents, current fees, recent comms.

**Voice / WhatsApp interface**
- For admins who live on phones: voice-command "mark Mr. Joshi on leave today" or WhatsApp shortcut codes.

**Audit & accreditation pack export**
- One-click "give me the last 12 months of approvals" PDF, signed.

**Onboarding & change log**
- New office staff onboarding checklist.
- A "what changed in policy / fees / staffing this month" log for the principal's review.

---

## Top 5 features for v1

These are picked for *high admin impact* + *flagship-worthiness* (showcases the editorial-scholarly positioning — calm, narrative, considered — and lives in spaces competitors leave shallow).

1. **Today at the School — admin morning brief.**
   A single landing page rendered as a quietly editorial "front page" of the school day: attendance pulse, open substitute gaps, approvals waiting on her, day's events, transport status, and an AI-drafted prose summary of "what's noteworthy this morning." It replaces 4 spreadsheets and 3 WhatsApp groups with one calm screen. *Flagship because it's the first thing she sees every day, and nobody — PowerSchool, Veracross, Bloomz — does this in a narrative voice.*

2. **Family record (household view).**
   One record per family, not per student. Sibling rollup of fees, comms, discipline, awards. Walks-in-the-office problem solved. *High impact (every parent interaction starts here) and competitors only barely attempt it (Veracross half-does it for US private schools).*

3. **Substitute & coverage console.**
   "Mr. Joshi is out — who can cover?" The system answers in 10 seconds with qualified, free, non-overloaded teachers; one-click assigns and notifies students, parents, and the gate. *High daily impact, completely untouched by Indian-market SIS.*

4. **Fee lifecycle with tone-graded reminder ladder.**
   Aging buckets, sibling-aware family statements, automated reminder sequence (gentle → firm → service-hold) across WhatsApp/SMS/email/voice, partial payments, late-fee waivers with audit trail, and a default-likelihood signal. *Stops Priya personally calling 23 families a week, and the tone-graded ladder is the editorial touch.*

5. **The School Quarterly — board & affiliation reporting.**
   A generated, editorial-style monthly/quarterly report: prose narrative + chart sidebars + cohort comparisons, exportable as a beautifully-typeset PDF for the board, with one-click flips to CBSE / ICSE / state-board export formats. *This is the flagship visual moment of the product — Fraunces headings, tabular-nums tables, paper-warm palette, the kind of thing a head of school screenshots and shares.*

Next: product-manager to convert top 5 into specs.
