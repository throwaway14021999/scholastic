# Operations Staff — discovery

The unsung middle layer of a school. They aren't teaching and they aren't running the place — they're keeping it physically running. When ops staff have a bad day, the school visibly limps: buses leave late, the library queue spills into the corridor, a parent at the fee counter raises their voice, the nurse can't find an inhaler in time.

This is a **composite persona** covering seven distinct roles that share one trait: they live inside spreadsheets and paper registers, not classrooms. They are:

- **Librarian** — Mr. Ravi Iyer (12 years at Greenfield, knows every dog-eared Wimpy Kid)
- **Transport coordinator** — Mrs. Sunita Bhatt (ex-logistics at a courier company, 8 routes, 14 buses)
- **Accountant / finance officer** — Ms. Priya Ramaswamy (cash counter + Tally + chasing fee defaulters)
- **IT / facilities** — Mr. Arjun Pillai (laptops, projectors, the broken AC in Room 204)
- **School nurse** — Sr. Mary Joseph (BSc Nursing, runs the sick room and immunization records)
- **Front-desk receptionist** — Ms. Kavya Menon (the first face of the school, all day)
- **Exam invigilation coordinator** — Mr. Suresh Nair (sits under the head's office, owns the seating-plan PDF)

They overlap more than the org chart admits. The receptionist gets the call when a bus is late. The accountant gets the call when a library fine is disputed. The nurse needs the IT person when the BP machine's bluetooth dies. The discovery treats them as one persona because in a 600–1,500 student school they often *physically share an office*, and any software shipped for one of them will touch the others within a week.

## A day in the life

Two contrasting Mondays in the same school, both Tuesday actually — Mondays are atypical because of assembly.

### Tuesday, Mr. Ravi Iyer (Librarian)

**7:35am.** Ravi arrives 25 minutes before the bell. The library was used for a parent-orientation event Saturday morning and the chairs are still wrong. He resets them while sipping filter coffee. He notices three books left on the reading-corner sofa — checks the spine, two belong to Class 7, one to a teacher. He puts the teacher's copy in her pigeonhole.

**8:15am.** First period free. He opens his battered Dell laptop and the Koha install the school bought in 2018. Slow. He needs to print the **weekly overdue list** because Tuesday is the day he goes to homeroom teachers during their break and hands them a paper slip per defaulting student. The list has 47 names today. He realizes 11 of them are Class 10, who finished their pre-boards last week and have effectively stopped coming to the library — those are functionally write-offs, but he can't mark them as such because the system has no "graduating soon" filter.

**9:50am.** Class 6B's library period. 38 kids in a room sized for 30. He runs the issue-return desk solo. The scanner mis-reads the barcode on *The BFG* (taped over twice) and he types the accession number manually. A boy wants to renew *Diary of a Wimpy Kid #14* for the fourth time. School policy: max 2 renewals. He waives it because the kid is finally reading. No way to log "policy override — encourage reading" — he just clicks renew.

**11:20am.** A teacher walks in: "Ravi, can you pull all books on the French Revolution by lunch? Class 9 project." He has 90 minutes. He scans the catalogue with three tabs open: title contains, subject contains, Dewey 944. He pulls 12 books, leaves a sticky note: *"Mrs. D'Souza — Class 9 — return Friday."*

**12:30pm.** Lunch. He eats at his desk because the door is open and kids drift in to return books between bites. Two return *Wings of Fire* (Kalam, not the dragon series — he has to clarify this hourly). He puts both on the shelving cart.

**1:45pm.** A Class 4 boy is crying — he lost his ID card and was told by the receptionist that he can't borrow books without it. The library policy actually allows borrowing with a teacher's sign-off, but the front desk is using outdated info. He sends the boy back with a note. *Fifth time this term.* He emails Kavya. She'll forget.

**3:10pm.** End-of-day. He pulls the **monthly procurement worksheet** — he has ₹85,000 budget for new acquisitions, has spent ₹32,000, three book-fair vendors emailed quotes that are now lost between Gmail threads and WhatsApp PDFs. He gives up at 3:45 and promises himself he'll do it Saturday.

**Pain index for Ravi today:** moderate. No fires. Just steady leakage.

### Tuesday, Mrs. Sunita Bhatt (Transport coordinator)

**6:10am.** Sunita is awake. Bus 7's driver has called — he has fever, won't come in. She has 18 minutes to find a replacement before Bus 7 is meant to leave the depot. She calls three relief drivers; one picks up, agrees, but he doesn't know Route 7. She WhatsApps him the route as a series of voice notes while reversing her scooter out of her own driveway.

**6:55am.** At the school transport office (a portacabin near the gate). She has a paper register and a Google Sheet. Bus 4 has called: there's a road closure on the usual route due to a water-main burst. The driver has improvised but is now 12 minutes behind. She needs to inform **all 38 parents on Bus 4** that their child will arrive late and the school must mark them present-but-delayed, not absent.

She has no broadcast tool. She opens her personal WhatsApp, finds the *"Bus 4 parents 2024-25"* group (created by a parent last June, she was added as a courtesy). She types: *"Bus 4 delayed 15 min due to road work. Children safe."* She hopes the homeroom teachers see the parents' replies and don't mark the kids absent. Three parents will still call the front desk in panic.

**8:30am.** Morning chaos has passed. She opens her **route-change request inbox** — a manila folder. Six new requests this week: one family moved house (needs a new pickup point added to Route 3), two siblings need to switch from morning shift to afternoon (Class 1 timings changed), one parent wants to discontinue the bus after Diwali, two new admissions need to be assigned to a route. Each takes 10–15 minutes of map-fiddling because pickup points have to make geographic sense and buses already run at 95% capacity.

**11:00am.** A parent storms into the front office. Their kid was put down at the wrong stop yesterday. The driver swears he got off at the right stop. There's no GPS log. Sunita defends the driver, apologizes to the parent, says she'll "investigate." She knows she can't, really.

**1:30pm.** She has a meeting with the principal about adding a **late bus** (5:30pm) for kids in after-school activities. Currently 22 kids stay late and parents pick up individually, but it's a logistics nightmare at the gate. She has to model: cost of one more bus + driver + fuel against tuition discount lost if 4 of those 22 families leave because pickup is too inconvenient. She has no tool for this — she does it on the back of a printout.

**3:40pm.** End of school. She physically walks to each bus bay, checks the **bus-stop attendance sheet** that the bus monitor (a senior student) maintains. Three buses, she notices a name marked absent in the morning is now marked present in the evening — meaning the child came to school somehow but didn't take the morning bus. She has to ask the front desk who signed them in. (Likely a parent drop-off. But she needs to know, because if the morning attendance is wrong she'll get a parent call tomorrow.)

**4:25pm.** Bus 11 hasn't reported back. The driver isn't picking up. She calls the school's last drop-point parent — child arrived home safely 8 minutes ago, driver was fine. Phone battery died. Sunita exhales.

**5:50pm.** Home. She still has to enter today's six route-change requests into the master sheet. She'll do it after dinner. She won't.

**Pain index for Sunita today:** high-baseline. Every day has at least one micro-crisis. The system is held together by her and three WhatsApp groups.

### The contrast

Ravi's pain is **slow accumulation** — a thousand tiny inefficiencies that add up to him working Saturdays. Sunita's pain is **acute and time-bound** — six minutes to find a driver, fifteen minutes to inform parents, real children in real vehicles. Software for Ravi should *save him time*. Software for Sunita should *prevent a disaster.* Both matter. Both are unsexy. Both are usually the last thing a school-management SaaS ships.

The same pattern repeats across the other roles: Priya (finance) is acute at fee-deadline week, then slow the rest of the term. Sr. Mary (nurse) is slow until a kid faints in assembly. Kavya (front-desk) is acute every morning from 7:30 to 8:30 and slow the rest of the day. Suresh (exams) is dead quiet then drowning during exam fortnight.

## Jobs to be done

**Librarian**
- When a class arrives for a library period, I want to issue/return books fast enough that I don't lose 10 minutes to the queue, so I can actually do read-aloud.
- When a student is overdue, I want to remind them and their parent automatically before I have to chase, so I can stop being the bad guy.
- When a teacher needs a book set for a project, I want to search by topic and reserve a shelf, so I can prepare in 5 minutes not 50.
- When my budget cycle starts, I want to see what's been borrowed most and what's been ignored, so I buy what kids actually read.
- When a book is damaged or lost, I want to log it with a photo and a replacement cost, so the fee shows up in the parent's bill without me chasing finance.

**Transport coordinator**
- When a driver no-shows, I want to find a relief driver and push the route to their phone, so the bus leaves on time.
- When a route is delayed, I want to notify only affected parents — not the whole school — in one tap, so I don't create panic.
- When a parent requests a stop change, I want to see the route on a map with current capacity, so I can approve or counter-offer in 2 minutes.
- When a child is meant to be on the bus but isn't, I want the bus monitor to flag it before the bus leaves, so a parent doesn't get a 7am call from a confused school.
- When the principal asks "should we add a fourth bus on Route 5", I want utilization data, not memory.

**Finance officer**
- When a parent comes to the counter to pay fees, I want to take payment in any mode (cash, card, UPI, cheque) and print a receipt in under 90 seconds, so the queue moves.
- When a fee installment is overdue, I want a reminder to go out automatically with a payment link, so I'm not personally calling 200 parents.
- When a parent disputes a charge (library fine, transport, lunch), I want the line-item history with who logged it and when, so I can resolve without involving five people.
- When concession / scholarship / sibling-discount applies, I want it computed automatically per child per term.
- When the auditor visits, I want a clean export of receipts, refunds, write-offs, and reconciliation against the bank.

**IT / facilities**
- When a teacher reports a broken projector, I want a ticket with the room, urgency, and time, so I prioritize Period 1 over Period 7.
- When the WiFi goes down in Block C, I want to know before five teachers walk over to tell me.
- When asset audit comes around, I want to know which laptop is with which teacher and when it was issued.
- When a software license is expiring, I want a 30-day warning, not a "service suspended" email at 8am.

**Nurse**
- When a child comes to the sick room, I want to log symptoms, action taken, and parent contact in under 60 seconds, so I can attend to the next.
- When a child has a chronic condition (asthma, diabetes, severe allergy), I want every teacher who sees them flagged, so an emergency isn't a surprise.
- When immunization records are due for review, I want the gaps highlighted by class, not a manual scroll through 800 children.
- When I dispense medication, I want a tamper-evident log because parents will, eventually, ask.
- When a child is sent home sick, I want the transport + parent + homeroom teacher all looped in one action.

**Front-desk receptionist**
- When a visitor walks in, I want to badge them, photograph them, and notify the person they're visiting in 30 seconds.
- When a parent calls and asks "is my daughter in school today," I want the answer without putting them on hold and walking to a classroom.
- When a child is being picked up early, I want a verifiable handoff — not just "the uncle came."
- When ID cards are lost (constantly), I want a self-service re-issue request that doesn't involve me typing the same form again.
- When the head's PA needs to know the day's visitor roll, I want it printable at 5pm.

**Exam invigilation coordinator**
- When exam season starts, I want to generate seating plans by hall, with constraints (no siblings adjacent, alternating subjects, special-needs seating front), so I'm not redoing this on Excel.
- When I assign invigilators, I want to balance load and avoid teachers invigilating their own students.
- When a malpractice is reported, I want a structured incident log with witnesses, time, and seat number, so it survives appeal.
- When papers arrive (sealed) and leave (filled), I want a chain-of-custody log per hall.

## Recurring rituals

**Daily**
- Library issue/return (during class periods)
- Bus dispatch (morning + evening)
- Fee counter open (typically 8:30–11am, 1:30–3pm)
- Sick-room log entries
- Visitor sign-in book
- IT helpdesk triage (Slack / WhatsApp / walk-ins)
- Daily attendance reconciliation between bus-stop, front-gate, and homeroom

**Weekly**
- Overdue book reminders (Tuesdays, by tradition at most schools)
- Bus route audit (Fridays)
- Cash reconciliation against bank deposit (Fridays)
- Asset round (projectors, mics, AC filters)
- Sick-room consumables check (band-aids, ORS, paracetamol)
- Front-desk visitor log archive

**Termly**
- Library inventory + lost-book write-offs
- Bus utilization review — which routes are over/under
- Fee installment cycle + reminder cadence + defaulter list to head
- Asset re-audit
- Immunization records audit
- Exam seating + invigilation roster (twice per term: midterms + finals)
- Lost-property auction or charity donation
- Front-desk ID card re-issue batch

**Yearly**
- Library new-acquisition budget cycle
- Bus contract renewal with vendor; driver background checks
- Fee structure publication for next year + annual audit
- IT asset depreciation + replacement plan
- Medical record migration for promoted students
- Annual visitor / staff drill (fire, lockdown)
- Exam controller's annual board liaison

## Pain points (sourced from real-school anecdotes / common LMS complaints)

- **Everything lives in WhatsApp.** Transport, IT tickets, even fee questions come through unofficial parent groups that ops staff are reluctantly part of. There's no audit trail and no off-hours boundary.
- **The library system is from 2014.** Koha, OpenBiblio, or a homegrown Access database. Single-user. Slow. Doesn't link to the student record. Fines get computed but never collected because there's no link to the fee system.
- **Overdue reminders are paper slips.** Librarian prints, walks to homeroom, hands over. Teacher either passes them out, loses them, or "talks to" the student without telling parents. Net result: a kid has had a book for 6 months and the parent has no idea.
- **Bus delays are communicated by individual WhatsApp messages** or not at all. Parents call the front desk. Front desk doesn't know. Front desk calls transport. Transport is on the road. The principal hears about it at 9am from an angry parent.
- **Fee receipts are still printed on dot-matrix** at many schools, or worse, written by hand and stamped. Card readers are flaky. UPI works but reconciliation is manual.
- **Concessions are a tribal-knowledge mess.** "We give 50% to the second sibling, but only if both are in the school the same year, and 25% for staff children, and the principal can override." None of this is encoded. The accountant remembers.
- **The sick-room log is a notebook.** Doctor's signature lives in a separate notebook. Parent acknowledgment is verbal. When a child has a real medical incident, the school cannot produce a clean log within 24 hours.
- **Allergies and chronic conditions are not visible** to substitute teachers, sports coaches, or trip coordinators. Every year, somewhere, a child with a peanut allergy is given a snack.
- **Visitor logs are paper.** Names are illegible. ID proof photocopies pile up. The school has no idea who was on campus on the day a thing went wrong.
- **ID cards are lost weekly.** Re-issuing is a 4-step manual process: form, fee, photo, print. Front desk batches them quarterly. Until then, kids have a paper chit, which is forged.
- **Exam seating plans are built in Excel by one person.** That person owns the file. If they leave, the plan ritual breaks.
- **Asset tracking is a sticker on the back of a laptop.** Nobody scans it. The annual audit is a manual count by Mr. Arjun and two interns.
- **Routes are tribal knowledge of the drivers.** New driver = chaos. There is no canonical route definition that survives a driver leaving.
- **Cross-role context loss.** A child sent home sick at 11am — does the bus office know? Does the homeroom teacher know? Does the parent know? Three independent phone calls.
- **No data when the principal asks.** "How many books did we buy last year vs how many were borrowed?" "What's the average bus delay this month?" "What's the fee collection rate at week 4?" — answers are gut-feel, not dashboard.

## Information they consume vs. produce

**Consume**
- Student roster (for everything — fees, library, transport, sick room)
- Class timetable (so they know when a child is "supposed to be" somewhere)
- Parent contact details (and which parent to call first)
- Medical history per child (nurse, sports, trips)
- Bus route master and pickup points (transport, finance for transport fees)
- Vendor invoices (IT, library, transport fuel, nurse consumables)
- Calendar of exams, events, holidays (everyone — affects load)
- Visitor pre-arrival notifications from teachers/admin
- Cash float and bank statements (finance)
- Asset register (IT)
- Insurance & compliance records (nurse, transport)

**Produce**
- Issue/return records, overdue lists, library fines (librarian)
- Bus boarding/alighting logs, route changes, delay notifications (transport)
- Fee receipts, refund logs, ledger entries, defaulter lists (finance)
- IT tickets resolved, asset assignments, license renewals (IT)
- Sick-room incident logs, medication dispensed, parent-sent-home alerts (nurse)
- Visitor passes, early-pickup logs, ID re-issue records (front desk)
- Seating plans, invigilator rosters, malpractice incidents (exam)
- Cross-cutting: monthly reports to the principal

## Adjacent stakeholders

- **Homeroom teachers** — receive overdue slips, sick-child-going-home alerts, route delay info; produce attendance that transport reconciles against.
- **Admin / principal's office** — consume monthly ops reports; approve route changes, fee concessions, large asset purchases.
- **Parents** — primary recipient of fee receipts, bus updates, sick-child calls, overdue notices, ID-card re-issues.
- **Students** — direct counterparty for library, bus, sick room, exam seating, ID cards.
- **Vendors** — bus contractor, book suppliers, IT vendors, medical consumables, exam paper printers.
- **Each other** — this is the hidden one. The receptionist and the nurse handoff every time a child feels ill. The accountant and the librarian handoff every library fine. The transport coordinator and the front desk handoff every late bus. **Ops staff are a network, not a list.**
- **External auditors / regulators** — annual fee audit, fire/safety drill, board-exam controllers, transport vehicle fitness.

## Feature ideas (unfiltered, brainstorm)

**Library**
- Barcode + camera-based issue/return on phone or tablet (no separate scanner needed)
- Auto-overdue reminders to parents (SMS + push) with payment link for fines
- Self-checkout kiosk for senior students
- "Currently with…" search — see who has a book without scrolling
- Recommendation engine for librarian — kids who liked X also liked Y, by class
- Reading-streak gamification visible to parents
- Reserve-a-book queue
- Project-prep mode: teacher requests N books on topic Z, librarian gets a pull-list
- Inter-library loan with peer schools
- Damaged/lost book photo-log linking to parent fee account
- "About to graduate" filter for overdue list — write-off candidates
- Acquisition planner with budget burn-down + vendor quote comparison
- Library-period seating chart so the librarian knows who's actually there
- Most/least borrowed reports per category / grade
- Audit-friendly accession register export
- Override log — when policy is bent, log the reason

**Transport**
- Live bus tracking visible to parents (driver phone GPS — no hardware needed v1)
- Stop-level ETA pushed to parent 5 mins before pickup
- Bus boarding tap-in/tap-out via student ID card or QR
- Driver app with route map, voice-note instructions, daily checklist
- Relief-driver dispatch — one-tap call-tree
- Route delay notification — one tap, scoped to bus, sent as push + SMS
- Capacity-aware route assignment when adding a student
- Drag-and-drop route editor on a map
- Parent self-service stop change request with workflow approval
- Bus monitor app for senior students — boarding sheet, incident report
- Vehicle compliance calendar (fitness, insurance, pollution, driver license)
- Fuel + km log auto-populated from driver app
- Utilization heatmap by route / shift
- Late-bus add-on with cost modeling
- Pickup geofence — alert when bus arrives at stop / when child doesn't board
- Severe weather mode — bulk delay/cancel with parent push

**Finance / counter**
- One-screen POS: select student, see dues, take payment (cash/card/UPI/cheque), print receipt
- Hardware-light: print to thermal printer, send PDF receipt to parent WhatsApp + email
- Saved payment plans / installment cycles per child
- Auto-reminders at T-7, T-3, T-0, T+3, T+7, T+15 with payment link
- Concession rule engine (sibling, staff, scholarship, principal override) — auditable
- Refund workflow with two-eyes approval
- Daily cash reconciliation against bank deposit slip
- Day-end report exportable to Tally / Zoho Books
- Parent-side payment history with downloadable invoices
- Defaulter list with one-click WhatsApp escalation to head
- Cheque tracker (deposited / cleared / bounced)
- Multi-school / multi-branch ledger view
- GST/tax handling for non-tuition items
- Annual audit pack export — receipts, refunds, write-offs, journal

**IT / facilities**
- Ticket system with room + urgency + period-priority
- QR sticker per asset; scan to see history
- Asset assignment workflow (issue to teacher, return on exit)
- License + warranty calendar with 30-day reminders
- WiFi / network health probe per block
- Power-cut log (affects everyone — finance for UPS billing, nurse for refrigeration)

**Nurse / health**
- Sick-room visit log — symptom, action, time, parent contacted yes/no
- Chronic condition flag visible to homeroom + sports + trip leads
- Medication dispensing log with parent-consent reference
- Send-home workflow: one tap → notify parent, transport, homeroom, gate
- Immunization gap report by class
- Annual health checkup tracker (BMI, vision, dental) with parent share
- Emergency protocol cards per condition (asthma, seizure, allergic shock) — printable
- Trip medical-kit checklist with chronic-condition meds auto-pulled
- Period leave tracking (girls, with dignity — invisible to non-nurse)
- Mental-health flag (escalation to counsellor, never to teacher cohort)

**Front desk**
- Visitor self-check-in tablet — photo, ID, who they're visiting, auto-notify host
- Auto-printed visitor pass with expiry
- Pre-registered visitor flow (parent gets QR before arrival)
- Early-pickup verifier — parent shows app QR, gate scans, matched to authorized list
- ID card re-issue self-service (parent submits photo + pays fee, IT prints in batch)
- Live student-in-school status (so the "is my daughter here?" call is one click)
- Call-log mini-CRM — who called, about what, was it resolved
- Daily ops summary printable at 5pm
- Lost-and-found photo log; auto-expire to charity donation after 30 days

**Exam**
- Seating plan generator with constraints (alternate subject, separate siblings, special needs)
- Hall capacity manager — desks, windows, fans, accessibility
- Invigilator roster with load balancing + conflict checking (no own-class invigilation)
- Paper chain-of-custody log per hall, per session
- Malpractice incident form (structured, with witnesses, photo, signature)
- Special accommodations register (extra time, scribe, separate room)
- Re-evaluation request workflow
- Post-exam stats: distribution by hall, by invigilator (catch outlier patterns)

**Cross-cutting**
- Unified ops handoff inbox — "child going home sick" is one action that pings the right four people
- One ops dashboard for the principal: late buses today, overdue books > 30 days, fees collected this week, sick-room visits today, open IT tickets, visitor count
- Audit log on every action (who, what, when) — most schools have nothing
- Bulk SMS / WhatsApp / push from any module (scoped to right audience)
- Role-based but with **shared inbox** so when Sunita is on leave, Kavya can take her morning calls
- Mobile-first for everyone except the finance counter (which is desk-bound)

## What to steal from real systems

- **Follett Destiny** (library) does the librarian role well: collection-analysis dashboards, "search across collections", parent-visible overdue. Misses: integration with the school's fee module is always an afterthought, and the UI feels like 2009.
- **Square** (POS for finance counter): the one-screen fee counter should feel like Square — tap student, tap items, tap payment method, done. Receipts go to the parent automatically. Reconciliation is one button at end of day.
- **Calendly** (scheduling): for visitor pre-registration and parent meetings — parent picks a slot, gets a QR, walks in scanned. We should not be reinventing this.
- **Eventbrite** (check-in): for exam invigilation and event days, the scan-to-mark-present model is exactly what bus boarding should feel like.
- **Notion / Linear** (IT tickets): low-friction ticket creation from a Slack-like input ("Projector in 204 not working") — auto-categorizes, auto-routes. Far better than a Google Form.
- **Zomato / Swiggy live tracking** (transport): parents already have this mental model. Bus tracking should look like a food order.
- **TripIt** (cross-context summary): the principal's morning email should be a TripIt-style digest, not a dashboard they have to log into.
- **PowerSchool** does some of finance and roster well; its transport and library modules are weak. Don't copy PowerSchool's UX — copy its data model.
- **ClassDojo** has parent comms nailed for teachers; we should adapt that to ops — bus delay, library overdue, fee reminder, sick-child-going-home all flow through one parent-side stream.
- **Practo** (medical record): the sick-room log + chronic-condition flag should look like a clinic EMR, not a school SIS bolt-on.

## Top 5 features for v1 (after thinking)

Picked to cross-cut the seven roles — at least one each from library, transport, finance, front-desk, and health/safety. Ranked by "what most visibly makes the school run smoothly today."

1. **Counter POS for fees + cross-charges.** A Square-style one-screen tool: pick a student, see all outstanding (tuition, transport, library fines, lost-card fee, lunch), accept any payment mode, print/send receipt, reconcile at day end. This single feature pulls the librarian, the finance officer, the front desk, and the IT-card-re-issue flow into one ledger and ends the "five spreadsheets" era. *Finance + cross-cutting.*

2. **Live bus tracking + scoped delay notifications.** Driver phone as GPS; parents see ETA; coordinator can broadcast a delay to exactly one route in one tap. Solves Sunita's daily 7am crisis and stops the angry-parent-at-front-desk cycle. *Transport — and the receptionist immediately benefits because the calls stop.*

3. **Library issue/return on a tablet with auto-overdue reminders.** Phone-camera barcode scanning, instant push/SMS to parents on overdue, lost/damaged book photo-log auto-billed to the fee account. Ravi's queue moves, parents stop being surprised, fines actually get collected. *Library.*

4. **Visitor self check-in + early-pickup verifier.** Tablet at the front desk: visitor photo, ID, host auto-notified, pass printed. Early pickup uses a parent-side QR matched to the authorized-guardian list. Ends the paper-register era, creates a real audit trail, and frees Kavya from being the human bottleneck. *Front desk + safety.*

5. **Sick-room log with chronic-condition flag and one-tap send-home.** Nurse logs a visit in under 60 seconds; chronic conditions surface to homeroom/sports/trip leads automatically; sending a child home is one action that notifies parent + transport + homeroom + gate. The day a child has a real emergency, this is the difference between a clean record and a lawsuit. *Health/safety.*

Honorable mentions that didn't make the cut: exam seating-plan generator (too seasonal for v1 polish), IT ticket system (small school can survive on a shared Slack channel), asset QR audit (yearly pain, not daily). All deserve v1.1.

---

Discovery doc written for staff. Top 5 features:
- Counter POS for fees + cross-charges
- Live bus tracking + scoped delay notifications
- Library issue/return on tablet with auto-overdue reminders
- Visitor self check-in + early-pickup verifier
- Sick-room log with chronic-condition flag and one-tap send-home

Next: product-manager to convert top 5 into specs.
