import { sleep } from "./_helpers";
import type {
  ApprovalKind,
  ApprovalRequest,
  ApprovalState,
  AuditAction,
  AuditEntry,
  ID,
} from "./types";

const auditLog: AuditEntry[] = [];
const approvals: ApprovalRequest[] = [];

let auditId = 1;
let approvalId = 1;

function days(n: number) {
  return new Date(Date.now() - n * 86_400_000).toISOString();
}
function hours(n: number) {
  return new Date(Date.now() - n * 3_600_000).toISOString();
}

function seed() {
  if (auditLog.length > 0) return;

  const seedAudit: Array<Omit<AuditEntry, "id">> = [
    {
      at: hours(1),
      actorName: "Vikram (VP)",
      actorRole: "admin",
      action: "grade-override",
      target: "Aanya Sharma · Mathematics · Term 2 Internal",
      reason: "Re-evaluation after answer-script reassessment",
      before: "72",
      after: "78",
    },
    {
      at: hours(3),
      actorName: "Rajiv (Accountant)",
      actorRole: "staff",
      action: "fee-waiver",
      target: "Karan Patel · Term 2 transport fee",
      reason: "Family medical hardship — board approval ref #BP-021",
      before: "₹6,400",
      after: "₹0",
    },
    {
      at: hours(7),
      actorName: "Ms. Anita",
      actorRole: "teacher",
      action: "attendance-correction",
      target: "Period 4 · 9-A · 2026-05-15",
      reason: "Student was at inter-school debate, marked Excused",
      before: "Absent",
      after: "Excused (school-event)",
    },
    {
      at: days(1),
      actorName: "Dr. Priya (Principal)",
      actorRole: "admin",
      action: "tc-issued",
      target: "Liam Walker · Class 7 · TC-2026-0011",
      reason: "Family relocating to Bengaluru",
    },
    {
      at: days(2),
      actorName: "Rajiv (Accountant)",
      actorRole: "staff",
      action: "fee-refund",
      target: "Aanya Sharma · transport fee refund",
      reason: "Student no longer using bus from June; pro-rata refund",
      before: "₹6,400",
      after: "Refund ₹4,800",
    },
    {
      at: days(2),
      actorName: "VP (System bulk)",
      actorRole: "admin",
      action: "promotion-graduate",
      target: "Class 12 · 41 students promoted to Alumni",
      reason: "Year-end promotion commit",
    },
    {
      at: days(4),
      actorName: "Rohini (HOD English)",
      actorRole: "teacher",
      action: "grade-override",
      target: "Esha Iyer · English Lit · Term 2 SA",
      reason: "Moderation adjustment after departmental review",
      before: "61",
      after: "67",
    },
    {
      at: days(5),
      actorName: "Office",
      actorRole: "admin",
      action: "section-transfer",
      target: "Diego Rossi · 8-B → 8-A",
      reason: "Parent request, friendship group",
    },
    {
      at: days(6),
      actorName: "Dr. Priya (Principal)",
      actorRole: "admin",
      action: "policy-override",
      target: "Late-fee waiver — quarter Q2",
      reason: "Family hardship cluster across 14 families post-floods",
    },
    {
      at: days(9),
      actorName: "Counsellor",
      actorRole: "admin",
      action: "delete-message",
      target: "Disciplinary case-file note (#dc-118)",
      reason: "Confidentiality retention window expired",
    },
  ];

  seedAudit.forEach((e) => {
    auditLog.push({ ...e, id: `aud_${auditId++}` });
  });

  const seedApprovals: Array<Omit<ApprovalRequest, "id" | "state"> & { state?: ApprovalState }> = [
    {
      kind: "fee-waiver",
      title: "Term-2 tuition waiver",
      amount: 18000,
      raisedBy: "Rajiv (Accountant)",
      raisedByRole: "staff",
      raisedOn: hours(2),
      subject: "Karan Patel · Grade 6",
      justification:
        "Father lost employment in March. Documentation submitted: termination letter + previous 3 months' bank statement. Family has older sibling also studying here.",
      state: "pending",
    },
    {
      kind: "fee-refund",
      title: "Transport refund — pro-rata",
      amount: 4800,
      raisedBy: "Rajiv (Accountant)",
      raisedByRole: "staff",
      raisedOn: hours(5),
      subject: "Aanya Sharma · Grade 9",
      justification: "Discontinuing bus from June 1. Two months pro-rata refund per policy.",
      state: "pending",
    },
    {
      kind: "tc-issue",
      title: "TC re-issuance (lost original)",
      raisedBy: "Office",
      raisedByRole: "admin",
      raisedOn: hours(28),
      subject: "Ifeoma Adeyemi · left 2022",
      justification:
        "Original TC lost. Family settling abroad and requesting duplicate for college admission overseas. Affidavit attached.",
      state: "pending",
    },
    {
      kind: "grade-override",
      title: "Re-evaluation override",
      raisedBy: "Ms. Rohini (HOD)",
      raisedByRole: "teacher",
      raisedOn: hours(20),
      subject: "Esha Iyer · English Lit",
      justification:
        "Department moderation. Three-marker re-evaluation revealed two questions undercounted by original evaluator.",
      state: "approved",
      decidedBy: "VP Vikram",
      decidedOn: hours(8),
      decisionNote: "Approved. Standard moderation adjustment.",
    },
    {
      kind: "staff-leave",
      title: "Maternity leave — 184 days",
      raisedBy: "Ms. Maya (Class 5-A)",
      raisedByRole: "teacher",
      raisedOn: days(2),
      subject: "Maya Pal (Teacher)",
      justification: "Statutory maternity leave starting June 10. Sub plan attached.",
      state: "pending",
    },
    {
      kind: "vendor-payment",
      title: "Cafeteria vendor — May invoice",
      amount: 245000,
      raisedBy: "Treasurer",
      raisedByRole: "admin",
      raisedOn: days(1),
      subject: "Annapurna Foods Pvt Ltd",
      justification: "May invoice — 22 days × ~1,180 students. Verified by Cafeteria in-charge.",
      state: "pending",
    },
  ];

  seedApprovals.forEach((a) => {
    approvals.push({ ...a, id: `apr_${approvalId++}`, state: a.state ?? "pending" });
  });
}

seed();

export const ACTION_LABEL: Record<AuditAction, string> = {
  "grade-override": "Grade override",
  "attendance-correction": "Attendance correction",
  "fee-waiver": "Fee waiver",
  "fee-refund": "Fee refund",
  "tc-issued": "TC issued",
  "bonafide-issued": "Bonafide issued",
  "section-transfer": "Section transfer",
  "promotion-retain": "Retention",
  "promotion-graduate": "Graduate → Alumni",
  "delete-message": "Message deletion",
  "policy-override": "Policy override",
};

export const ACTION_TONE: Record<
  AuditAction,
  "muted" | "teal" | "amber" | "sage" | "rose"
> = {
  "grade-override": "amber",
  "attendance-correction": "muted",
  "fee-waiver": "amber",
  "fee-refund": "amber",
  "tc-issued": "sage",
  "bonafide-issued": "sage",
  "section-transfer": "muted",
  "promotion-retain": "muted",
  "promotion-graduate": "sage",
  "delete-message": "rose",
  "policy-override": "rose",
};

export const APPROVAL_LABEL: Record<ApprovalKind, string> = {
  "fee-waiver": "Fee waiver",
  "fee-refund": "Fee refund",
  "tc-issue": "TC issuance",
  "grade-override": "Grade override",
  "staff-leave": "Staff leave",
  "vendor-payment": "Vendor payment",
};

export const APPROVAL_TONE: Record<
  ApprovalKind,
  "muted" | "teal" | "amber" | "sage" | "rose"
> = {
  "fee-waiver": "amber",
  "fee-refund": "amber",
  "tc-issue": "teal",
  "grade-override": "amber",
  "staff-leave": "muted",
  "vendor-payment": "muted",
};

export async function listAudit(): Promise<AuditEntry[]> {
  await sleep(70);
  return [...auditLog].sort((a, b) => (a.at < b.at ? 1 : -1));
}

export async function listApprovals(): Promise<ApprovalRequest[]> {
  await sleep(70);
  return [...approvals].sort((a, b) => (a.raisedOn < b.raisedOn ? 1 : -1));
}

export async function decideApproval(
  id: ID,
  state: "approved" | "rejected",
  note: string,
  decidedBy = "Dr. Priya (Principal)",
): Promise<void> {
  await sleep(140);
  const cur = approvals.find((a) => a.id === id);
  if (!cur) return;
  cur.state = state;
  cur.decidedBy = decidedBy;
  cur.decidedOn = new Date().toISOString();
  cur.decisionNote = note;
  auditLog.unshift({
    id: `aud_${auditId++}`,
    at: new Date().toISOString(),
    actorName: decidedBy,
    actorRole: "admin",
    action: cur.kind === "fee-waiver" ? "fee-waiver" : cur.kind === "fee-refund" ? "fee-refund" : "policy-override",
    target: `${cur.title} · ${cur.subject}`,
    reason: state === "approved" ? `Approved: ${note}` : `Rejected: ${note}`,
  });
}

export function approvalCounts(list: ApprovalRequest[]) {
  return {
    pending: list.filter((a) => a.state === "pending").length,
    approved: list.filter((a) => a.state === "approved").length,
    rejected: list.filter((a) => a.state === "rejected").length,
  };
}
