# Sensitive Actions Audit Log

**Pillar:** Run
**Primary persona(s):** School Admin (Mrs. Priya Ramanathan — primary consumer and policy owner), Principal (consumer for oversight), Auditor / Board / Trustees (downstream consumer), Records Clerk + Accountant + Teachers + Counsellor (producers — their consequential actions are logged), Parent (rare consumer in dispute scenarios)
**Status:** proposed

## Problem
The most damaging school disputes are not about what was done — they are about who did it, when, and why nobody can prove either. A grade is changed three weeks after the report card is released; was that the teacher correcting an error or an admin under pressure from a parent? A late fee is waived; was that the principal's approved discretion or a clerk being kind? A child's attendance for last Tuesday is now "present" instead of "absent"; who edited it, and at whose request? Every Indian school admin we spoke to keeps a mental tally of "the things that came back to bite us." They keep paper movement registers, screenshot WhatsApp approvals, and remember which clerk made which mistake. We need a single, tamper-evident, queryable audit log of every consequential action in the system — grade changes, fee waivers, fee refunds, attendance edits, behavioural-record edits, document deletions, role/permission changes, parent contact changes, TC issuances, sensitive-document views — with the actor, timestamp, before/after, reason, and (where required) the second-pair-of-eyes approval. Reassuring, not surveillance — the goal is to make ordinary good work provably good.

## Key user stories
- As a **school admin**, I want a single timeline of every consequential action across the school today, so that I can answer "who changed Aarav's attendance on Tuesday" in 10 seconds.
- As an **admin investigating a parent complaint**, I want to filter the log by student, by action type, by time range, and by actor, so that I can produce a fact-based answer instead of opinions.
- As a **principal**, I want a weekly digest of high-sensitivity actions (fee waivers > ₹10k, grade changes after report-card release, mass attendance edits), so that I am aware without micromanaging.
- As a **teacher**, I want my own log of changes I made, so that if I am asked about an edit two months later I can recall the context.
- As a **counsellor**, I want my notes and edits logged with reason but visible only to admin + principal + me, so that confidentiality is preserved while accountability remains.
- As a **records clerk**, I want clear feedback when an action requires a reason and/or second approval, so that I am not surprised mid-flow.
- As an **auditor visiting the school**, I want a clean, exportable record of every fee waiver, refund, and write-off in the last financial year, so that I do not have to interview five staff.
- As a **trustee / board member**, I want quarterly summaries of sensitive actions by category (not by name), so that I see institutional health without becoming a junior detective.
- As a **parent in a documented dispute**, I want to know that the school can produce a verifiable history of a decision concerning my child, so that I trust the institution.

## Core flows (happy path)
1. **Action catalogue.** A configured catalogue of "loggable actions" with sensitivity level (informational / sensitive / high-sensitivity), required reason (yes / optional / no), second-approval requirement (yes — with role / no), and retention period. Default catalogue ships with the obvious entries: grade change after publish, fee waiver, fee refund, attendance edit beyond 24 hours, behavioural-record edit, document deletion, role/permission change, sensitive-document view, TC issuance, parent contact change, bulk operations.
2. **Reason capture inline.** When a teacher edits a grade that has already been published in a report card, the edit modal blocks save until a reason is entered. The reason is short, structured (templated options + free-text). Reasons are not optional for sensitive actions — by policy.
3. **Two-eyes approval where configured.** A fee waiver above the configured threshold (default ₹5,000) or a grade change > 5 weeks post-publish requires a second approver. The action enters a "pending approval" state; the approver gets a focused inbox item with the before/after and the reason; they approve or reject. Only on approval does the change apply.
4. **Append-only ledger.** Every logged action lands in an append-only ledger with: action type, actor, actor-role, target (student / family / staff / record), before-value (snapshot), after-value (snapshot), reason, approvers (if any), timestamp, source (web / mobile / bulk import), session reference. Records cannot be edited or deleted — only annotated.
5. **Timeline view.** Admin opens the "Audit timeline" page. Default view shows today's sensitive actions, with chips for actor + action + target. Click any entry to see the full before/after and the reason. Filters: time range, action type, actor, target student/family/staff, sensitivity, "pending approval only."
6. **Per-record audit ribbon.** On any student profile, family page, staff record, or fee statement, a "Recent activity" ribbon shows the last 5 logged actions affecting that record, with a "see full history" link.
7. **Weekly principal digest.** Every Monday morning, an editorial-style email summarises last week's sensitive actions in plain prose: "Last week 11 fees were waived totalling ₹78,500 (3 by Priya, 8 by the accountant within delegated limits). Two grade changes occurred after report-card release; one was Ms. Menon correcting a marking error, one was Mr. Joshi adjusting a re-evaluation result. No bulk operations were run. No sensitive documents were viewed outside policy."
8. **Auditor export.** Admin selects a date range and action categories, taps "Export for auditor." System produces a paginated PDF + CSV with cover page, summary stats, item-by-item ledger, and a signature page. Watermarked. Exportable hash so the auditor can verify integrity.
9. **Tamper-evidence.** Each ledger entry is hash-chained to the previous (per Merkle log or equivalent). The audit-export PDF includes the chain head hash and the export-time hash so any later tampering is detectable.
10. **Pending-approval inbox.** Approvers see a focused inbox of pending second-approval items, with one-click approve / reject + reason. Items time out (configurable; default 7 days) — on timeout, the change is auto-rejected and the originator is notified.

## Edge cases & failure modes
- **Bulk operations** (e.g., teacher bulk-marks attendance for a whole class). Logged as a single bulk action with a row-level expansion; reason is required once for the bulk operation, not per row.
- **Year roll-over and archive.** Audit log items continue to be visible after the year ends; queries can span academic years; the log never resets.
- **Deletions.** A "delete" never removes the record from the system — it is a state change in the log (status → deleted) and the original data remains in audit context. Statutory-deletion requests purge content but retain the metadata-and-action entry.
- **Confidential records.** A counsellor's note edit is logged, but the before/after content is encrypted and visible only to counsellor + admin + principal. Other audit-log viewers see only "Counsellor note edited" without content.
- **Self-edits.** A user editing their own contact information, signature image, or profile photo is logged at informational level — not flagged.
- **Mass attendance correction at end of day.** The form teacher discovers all of 6B was marked absent due to a sync glitch. Bulk-edit allowed; reason templated as "system-sync-correction"; auto-flagged for admin review without blocking.
- **Late-night actions.** Actions after 9pm or before 6am flagged as "after-hours" for the digest. Not blocked, but visible.
- **Multiple-tab same-user race.** Two browser tabs editing the same record simultaneously — the second save shows the diff and prompts "another version exists; merge or overwrite?" Both attempts logged.
- **Approval bypass attempts.** If a user tries to apply a high-sensitivity change via API or bulk import, the same approval gating applies. There is no "back door."
- **Account compromise.** If an admin account is compromised, the audit log still tells the truth about what was done from that account. Anomaly detection ("Priya did 47 fee waivers between 11pm and 2am") surfaces on the admin's home page.
- **Apparent contradictions.** Two reasons given for the same action (the first reason was "typo," the second reason "parent dispute") are both retained; the timeline shows the sequence.
- **Reason field gaming.** Users may type "fixing" or "as agreed" — we cannot solve language. We can templated-suggest reasons, surface low-quality reasons in the digest ("reasons like 'fixing' represent 14% this week — consider clearer templates"), and let admins customise the templates.
- **Long-running approval pending.** Approval items older than 7 days auto-reject with notification; rejected items are still in the ledger for visibility.
- **Auditor wants a specific date in the past.** The export accepts any historic range covered by the retention policy. Pre-go-live data is not in the log (no retro-fabrication).
- **Log size and performance.** Indexes by target, actor, time, action-type. Queries spanning years use a snapshot store; live timeline view paginates.
- **Trust signal to parents.** The audit log itself is internal. A parent does not browse it. But in a dispute, the admin can produce a single-incident export showing exactly what was changed and when, signed by the admin — without disclosing other unrelated events.

## Acceptance criteria (build checklist)
- [ ] Configurable action catalogue with sensitivity tier, required-reason flag, second-approval requirement (with role + threshold), retention period.
- [ ] Default catalogue covers: grade change post-publish, fee waiver, fee refund, attendance edit > 24h old, behavioural-record edit, document deletion, role/permission change, sensitive-document view, TC issuance, parent/family contact change, account creation, account deletion, bulk operations.
- [ ] Inline reason capture (templated options + free text) — save is blocked for sensitive actions without a reason.
- [ ] Two-eyes approval workflow with configurable thresholds and roles.
- [ ] Append-only ledger storing action type, actor, role, target reference, before-value snapshot, after-value snapshot, reason, approvers, timestamp, source channel, session reference.
- [ ] Ledger entries hash-chained for tamper-evidence; chain head exposed in exports.
- [ ] Timeline view with filters (time, action type, actor, target, sensitivity, pending-approval).
- [ ] Per-record (student / family / staff / fee statement / document) "Recent activity" ribbon (last 5 + see-full link).
- [ ] Weekly principal digest in editorial prose with category counts and named outliers.
- [ ] Auditor export — paginated PDF + CSV, cover page, summary stats, item-by-item, signature page, integrity hash.
- [ ] Pending-approval inbox for approvers with one-click approve / reject + reason; 7-day auto-reject (configurable).
- [ ] Bulk operation logged as single entry with row-level expansion; reason captured once.
- [ ] Confidential entry content (counsellor notes, medical) encrypted; non-privileged viewers see action metadata only.
- [ ] Anomaly surfacing on admin home: after-hours patterns, high-volume single-actor activity, repeated low-quality reasons.
- [ ] Year roll-over preserves and continues the log; cross-year queries supported.
- [ ] Statutory-deletion: content purged, metadata + action entry retained.
- [ ] Self-edits and routine non-sensitive actions log at informational level without flagging.
- [ ] Per-school configurable retention (default minima ship per statutory guidance).
- [ ] Audit-log accessible read-only via role: admin (full), principal (full), accountant (financial actions), counsellor (own confidential entries), teacher (own actions), records clerk (records actions).
- [ ] API and bulk-import operations subject to the same approval gating and reason requirements.

## Out of scope (v1)
- Full-text search inside the reason fields (filter by templated reason type only in v1).
- Real-time anomaly alerts (push to admin's phone the moment something unusual happens) — surface in digest + home page only.
- Cryptographic notarisation to an external ledger / chain — internal hash chain only in v1.
- Audit replay ("show me what the gradebook looked like as of 14 Aug 2024 at 5pm") — defer to v2.
- Per-parent audit transparency portal ("parents can see all changes to their child's record") — too risky for v1; serve disputes admin-mediated.
- Role / permission self-service for non-admin users.
- Multi-school / district-level audit consolidation.
- ML-based reason-quality scoring beyond simple keyword surfacing.
- Direct integration with external SIEM (Splunk / Datadog) for IT auditors — defer.
- Custom approval chains beyond two-eyes (e.g., three-step principal → trustee → board) — defer.
- Bulk export of confidential entries (must be one-by-one with reason) in v1.

## Open questions
- What is the legal floor for retention of audit data in Indian schools — is there a CBSE / ICSE explicit requirement? Lean: 7 years for financial, 3 years for academic, lifetime for safeguarding. Legal review needed.
- For two-eyes approval, do we require the approver to be in a different role, or just a different person in the same role? Lean: different person, role-rules configurable per school.
- Should after-hours flagging be a hard limit (block actions between 11pm and 5am) or a soft surface? Lean: soft — schools have legitimate after-hours work, especially during admissions / report card season.
- For the principal digest, do we ship in prose or a chart-led pack? Lean: editorial prose (consistent with the product's tone), with category counts as inline tabular numbers.
- Should the parent-facing dispute artefact be a watermarked, signed PDF that they can show to a lawyer, or is the admin's verbal answer + screenshot enough? Lean: signed PDF — institutions that take audit seriously are more trustworthy.
- How do we treat actions performed by Scholastic support staff during incident response? Lean: logged as "Scholastic support — actor name + ticket reference"; visible to the school's admin; never silent.

## Notes for design
- **Tone:** institutional, dignified, never accusatory. The audit log is a sign of seriousness, not surveillance. Visual language is closer to a library catalogue than a security dashboard.
- **Hierarchy:** sensitivity level should drive visual weight in the timeline. High-sensitivity items get a small marker; informational items recede. Never use red as the dominant audit-log colour — that telegraphs "wrong"; we want "noted."
- **Per-record ribbons** must feel like a footnote, not a finger-pointing. Suggested copy: "Recent activity (last 5)" with a soft "see full history" link.
- **Reason capture UX:** the modal should feel like a moment of professional care, not a guard tower. Templated reasons surface first with a "describe further (optional)" beneath. For high-sensitivity actions, the templated list is curated to push toward clarity ("Marking error during initial entry" rather than "Fix").
- **Approval inbox:** must read as one-line items with a clear before/after diff and reason. Approvers should be able to decide in 20 seconds per item. Bulk-approve is intentionally not supported — each decision is its own.
- **Principal digest** is the editorial moment. Fraunces or similar serif for the prose; tabular-nums for category counts. Two short paragraphs, never a wall of bullet points.
- **Auditor export** must print perfectly. Cover page with school crest, audit period, generation timestamp, chain head hash in tabular-nums. Pages numbered. Signature line for the admin.
- **Empty states** of the audit timeline are reassuring: "No sensitive actions logged today." Never alarmist.
- **Accessibility:** every audit chip readable by screen reader as a complete sentence ("Grade changed for Aarav 9C from 67 to 72 by Ms. Menon on 14 August at 4:32pm. Reason: marking error during initial entry."). Filters fully keyboard-operable. The timeline does not rely on hover for any critical information.
- **Mobile:** admins audit on phones. The timeline must be fully usable on a 6-inch screen with one-thumb scrolling. The diff view is collapsible.
- **Anomaly surfacing on admin home:** a single quiet line ("3 fee waivers approved after 10pm last week — review?") with a tap-to-see. Never a red banner.
- **Trust language:** the product never uses the word "surveillance" or "monitor." It uses "record," "log," "history," "audit." The tone is the feature.

Next: tech-lead for the append-only ledger + hash-chain architecture, the encryption-at-rest model for confidential entries, and approval-state machines; ux-designer for the timeline, reason-capture, and digest layouts; qa-engineer for tamper-evidence verification, approval workflow edge cases, and bulk-operation logging integrity.
