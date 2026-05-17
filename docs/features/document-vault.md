# Document Vault — role-scoped student & staff documents

**Pillar:** Run
**Primary persona(s):** School Admin (Mrs. Priya Ramanathan — primary curator and custodian), Records Clerk (delegate), Parent (producer of student docs), Staff member (producer of own docs), Form Teacher / Counsellor / Accountant (role-scoped consumers), Affiliation board / Auditor (downstream consumer via exports)
**Status:** proposed

## Problem
Every Indian school holds a fire-resistant cupboard or three in the records room: birth certificates, Aadhaar copies, transfer certificates, caste/EWS certificates, previous report cards, medical fitness letters, parent ID proofs, staff qualification certificates, background-check letters, and the photocopies CBSE asked for in 2019. They live in manila folders sorted by admission year. Pulling a single document — for a TC issuance, a board inspection, a scholarship application, or a staff qualification audit — takes 20 minutes if you're lucky and a day if the original clerk has left. Worse, parents are asked to re-submit the same Aadhaar copy every time something changes. We need a single source of truth: every important document, scanned and indexed, with a strict role-scoped access model (the accountant does not need the medical certificate; the sports coach does not need the caste certificate), an audit log of every view and download, retention policies aligned with statutory requirements, and one-click "produce the inspection binder" capability.

## Key user stories
- As a **school admin**, I want a single searchable vault of every official document for every student and staff member, so that producing any document during a walk-in, an inspection, or a TC issuance is a 60-second action.
- As a **records clerk**, I want a structured checklist per student of "what documents we should have" with statuses (present / pending / expired / not-applicable), so that I can chase parents for the missing pieces with a single broadcast.
- As a **parent**, I want to upload my child's documents once during admission and never be asked again unless they expire, so that I am not photocopying my Aadhaar at the office every year.
- As a **parent**, I want to see the document checklist for my child and know what is on file, so that I can plan to bring whatever is missing.
- As a **staff member**, I want my own qualification certificates, contract, background-check, and ID stored centrally and visible to HR/admin only, so that CBSE staff filings stop requiring me to email scans every year.
- As a **counsellor**, I want to upload a confidential accommodation plan that the form teacher and parents can see but the accountant and sports coach cannot, so that sensitive support is shared without leaking.
- As an **accountant**, I want fee-related documents (scholarship letters, sibling discount approvals, fee waivers) attached to the family record and visible only to finance, so that audit time stops being a scavenger hunt.
- As an **admin preparing for an RTE / CBSE inspection**, I want a one-click "compliance binder" that exports every document required by that inspector type into one paginated PDF with a chain-of-custody appendix.
- As an **admin issuing a Transfer Certificate**, I want to assemble the leaving student's documents (academic history, fee clearance, vaccination record, ID proofs) into a portable handover packet that the receiving school can read.
- As an **admin during a parent dispute**, I want to see who viewed and downloaded a sensitive document and when, so that I can answer "who has the caste certificate" without guessing.

## Core flows (happy path)
1. **Vault structure.** Each student has a vault and each staff member has a vault. Each vault has predefined sections (Identity, Academic, Medical, Financial, Behavioural-confidential, Board-compliance) with role-scoped visibility per section. Schools can add custom sections.
2. **Document checklist per record.** Admin configures, per role (student / staff) and per category (e.g., student-type = "regular admission" vs "transfer-in" vs "EWS quota"), a checklist of required documents with: name, accepted formats, validity period, mandatory/optional, who can view.
3. **Parent upload (admission flow).** During admission, the parent app shows the checklist and lets them upload each item from phone camera or file picker. Each upload gets a structured record: type, file, uploaded-by, uploaded-at, expiry (if applicable), notes.
4. **Clerk verification.** Uploads land in the records clerk's "Pending verification" queue. She opens, sees the image with the claimed document type, taps "verify" or "needs better copy" with a templated reason.
5. **Document search.** Admin opens the Vault search bar, types "Aarav 9C birth certificate" — gets the document, the verified status, the audit chip ("uploaded by mother, verified by Records Clerk on 14 Aug 2024"), and a "view" / "download" / "share" action set.
6. **Inspection / compliance binder.** Admin picks the binder template ("CBSE affiliation renewal", "RTE inspection", "Annual audit"). System collects every document referenced by the template, paginates into a single PDF with a TOC and an audit-log appendix, and produces it in seconds. Missing items show as placeholder pages with the chase-list.
7. **Transfer Certificate packet.** When a TC is issued, the admin opens the leaving student, taps "Assemble TC packet" — system collects academic record, fee clearance, vaccination summary, document copies as configured, generates a watermarked PDF for the receiving school. The packet generation is logged.
8. **Expiry monitoring.** Documents with validity periods (medical fitness letters, staff police verification, fire safety certificates, AC service contracts, EpiPen receipts) surface in an "expiring within 60 days" view to the admin. One-click broadcast to the responsible party.
9. **Role-scoped view.** Every staff member, when looking at a student profile, sees only the documents their role allows. The form teacher sees identity + academic. The counsellor sees behavioural-confidential. The accountant sees financial. No role sees everything except admin (and even admin's views are logged).
10. **Annual retention sweep.** Once a year, the admin runs the retention sweep — items past their retention policy are flagged for archival or secure deletion, with the admin approving each before action.

## Edge cases & failure modes
- **Sensitive documents not for general staff view.** Caste / income / EWS certificates default to admin + accountant only; never visible to teachers. Counsellor reports default to counsellor + admin + form teacher only. The system enforces this regardless of who uploaded.
- **Expired documents still required for history.** Old TCs and old medical certificates remain visible (as historical) but are clearly marked "expired"; they cannot be used in active compliance exports unless explicitly chosen.
- **Multiple versions of the same document.** Birth certificate corrected after a name change — both versions retained, current marked active, older marked superseded, with reason.
- **Parent uploads the wrong document type.** Clerk rejects with templated reason; parent sees "we couldn't accept this — please re-upload, here's why."
- **Parent uploads in a regional language.** Accepted; admin can request a certified English translation only when needed for board export.
- **Staff member leaves.** Their vault is archived but retained for the statutory period (typically 7 years for HR records in India). Access is restricted to admin + auditor.
- **Student transfers out.** Student vault is archived after TC issuance; access is restricted to admin; receiving-school packet is generated at the point of transfer.
- **Record duplication across siblings.** Family-level documents (parent Aadhaar, address proof, income certificate) are uploaded once per family; siblings reference the same file rather than duplicating.
- **Privacy of medical / counsellor documents.** Encrypted at rest with a separate key scope; even an admin opening these triggers an audit entry with a soft prompt: "you are viewing a confidential document — please confirm the reason."
- **Sharing externally.** Admin can generate a time-limited read-only link to a document or a packet (e.g., for a scholarship board). Link expires; access is logged.
- **Audit log integrity.** Audit entries are append-only; cannot be edited or deleted, only annotated.
- **Storage limits.** Per-school storage quota; over-quota uploads are queued and the admin gets a warning, not a hard fail.
- **Bulk upload.** Records clerk can bulk-upload the historical filing-cabinet scans with a CSV manifest (student ID + document type per file). System matches by manifest; unmatched land in a triage queue.
- **OCR / search.** OCR runs in the background; documents become searchable by content as well as metadata, but OCR confidence is shown so search results do not pretend certainty.
- **Two parents disagree on which child's documents to release.** TC packet generation requires admin sign-off and is logged; co-parent dispute is a policy matter outside the software.
- **Statutory deletion request.** Where a parent requests deletion (RTE / data-protection law as it evolves in India), admin can mark the document for deletion with a legal-basis note; the structured metadata is retained per audit requirements; the file is purged.

## Acceptance criteria (build checklist)
- [ ] Vault data model: per-record (student / staff / family), per-section, per-document with metadata (type, format, size, uploaded-by, uploaded-at, verified-by, verified-at, expiry, current/superseded, retention-policy).
- [ ] Configurable per-role-per-category required-documents checklist with mandatory/optional + validity period.
- [ ] Parent upload from admission flow with type-tagged uploads.
- [ ] Records clerk verification queue with verify / reject (with templated reason).
- [ ] Full-text and metadata search across the vault, scoped to viewer's role.
- [ ] Role-scoped section visibility, enforced server-side, with an explicit access matrix configurable per school.
- [ ] Inspection / compliance binder templates (RTE, CBSE affiliation, ICSE, annual audit, custom); one-click PDF assembly with TOC + missing-items placeholder + audit appendix.
- [ ] Transfer Certificate packet assembly with watermark + receiving-school-readable format.
- [ ] Expiry monitor with "expiring in 60 / 30 / 7 days" buckets and broadcast action.
- [ ] Audit log: append-only, captures every upload / verify / view / download / share-link generated / delete event, with actor + timestamp + reason where applicable.
- [ ] Confidential-document soft confirmation prompt at admin view.
- [ ] Family-level documents referenced by all sibling records, not duplicated.
- [ ] Time-limited external share links with auto-expiry and access log.
- [ ] OCR runs in background on supported types; OCR confidence visible in search results.
- [ ] Bulk-upload with CSV manifest + triage queue for unmatched files.
- [ ] Multiple versions of a document supported (current + history).
- [ ] Statutory deletion workflow with legal-basis capture, file purge, metadata retention.
- [ ] Annual retention sweep with per-item admin approval before archival or deletion.
- [ ] Per-school storage quota with soft-warning behaviour.
- [ ] Two-factor confirmation (admin password re-entry) for delete / share-link generation actions.

## Out of scope (v1)
- DigiLocker / Aadhaar e-KYC live verification (manual verification only in v1; integration in v2).
- E-signature workflows for school-issued documents (TC signed digitally) — separate feature; vault stores the signed artefact.
- Automatic generation of school-issued documents (TC body text, character certificate prose) — handled by a separate document-issuance feature; vault is the store.
- Document templates for parent-side uploads ("here's what a birth certificate looks like") beyond simple format hints.
- Multi-school chain document sharing.
- Versioned diffs of corrected documents.
- AI-driven document classification (parent uploads a random PDF, system guesses the type) — defer.
- Cross-school transcript request workflow (request → receive → import) — defer to v2.
- WhatsApp-based upload (admins love it; we need the audit guarantees to design it carefully) — defer.
- Receiving-school inbox for incoming TCs from peer schools — defer.
- Custom binder templates designable by the school admin (we ship the standard set; custom in v2).
- Document tagging by free-text labels (only typed catalogue in v1).

## Open questions
- What is the statutory retention period in India for each document type? We need legal review for at least: birth certificate (lifetime / archival), TC (7 years per CBSE), staff records (7 years), medical fitness (3 years), board-compliance documents (per board guideline). Lean: ship sensible defaults; let school admin override per school policy.
- Where do encrypted-at-rest medical and counsellor documents live — same store with a separate key, or a separate datastore? (Tech-lead call.)
- For the share-link external-access feature, do we require recipient identity (OTP to recipient phone) or is a signed URL sufficient? Lean: OTP-gated for confidential sections; signed URL for non-confidential.
- Do staff members get a "view my own vault" portal or only an admin-mediated view? Lean: yes — staff see their own records and can re-upload expiring certificates.
- For storage quota, what's a sensible default — 5 GB per student, 2 GB per staff? Depends on OCR + scan resolution. Engineering input needed.
- For statutory deletion, when does Indian DPDP Act actually compel deletion of school records? Legal review pending.

## Notes for design
- **Tone:** archival-serious. Closer to a law firm's document management than a consumer cloud-drive. Quiet, ordered, dignified.
- **Hierarchy:** sections appear in a strict order (Identity → Academic → Medical → Financial → Confidential → Compliance). Within each section, current items first, expiring next, historical archived below a fold.
- **Audit chip is a first-class element.** Every document tile shows a one-line audit chip: "Uploaded by [name], verified by [name] on [date]." This builds trust and discourages tampering culturally.
- **Empty state:** "We don't have this on file yet" with a single clear action — never "MISSING" in red. The vault is a calm record, not a scoreboard.
- **Search results:** show the document's section, type, current/historical status, verified status. Do not auto-open files; require an explicit "view" or "download" so the audit log captures intent.
- **Confidential confirmation prompt:** must be unintrusive enough to not become click-through fatigue but firm enough to make the viewer pause. Suggested copy: "This is a confidential record. Please confirm you have a reason to view it." with a one-line reason field, optional unless flagged as restricted.
- **Compliance binder export:** the artefact must feel inspector-ready. Cover page with school crest, table of contents, page numbers in tabular-nums, audit appendix as the last section. Print-perfect at A4.
- **Accessibility:** vault search must work entirely from keyboard. Screen-reader labels on every audit chip — "uploaded by [name], verified by [name], expires on [date]." Document thumbnails must have alt text describing the type ("Birth certificate, 2 pages, PDF").
- **Print styles:** binders are printed for inspections in many schools — must print in greyscale without losing the audit information.
- **Confidential separation visual:** medical and counsellor sections use a slightly different background tint (still in the warm-paper palette) and a quiet lock glyph in the section header — not as warning, but as orientation.
- **Mobile:** admins view the vault on their phone constantly. Search, view, and share are the three first-class mobile actions. Bulk upload is desktop-only.

Next: tech-lead for the encryption + audit-log + retention architecture; ux-designer for the vault home, search, and binder-export flows; qa-engineer for the role-scoped visibility matrix and the audit-log integrity tests.
