import { sleep } from "./_helpers";
import { store } from "./seed";
import type {
  CertificateClearance,
  CertificateKind,
  ID,
  IssuedCertificate,
  IssuedCertificateStatus,
} from "./types";

let serialCounter = 14;

const certificates: IssuedCertificate[] = [];

function seed() {
  if (certificates.length > 0) return;
  const students = store.students.slice(0, 8);
  const examples: Array<{
    kind: CertificateKind;
    reason: string;
    status: IssuedCertificateStatus;
    daysAgo: number;
  }> = [
    {
      kind: "tc",
      reason: "Parents relocating to Bengaluru — joining next school in June.",
      status: "principal-sign",
      daysAgo: 2,
    },
    {
      kind: "bonafide",
      reason: "Passport application — minor renewal at PSK.",
      status: "issued",
      daysAgo: 5,
    },
    {
      kind: "tc",
      reason: "Family transferring to Singapore international school.",
      status: "issued",
      daysAgo: 12,
    },
    {
      kind: "bonafide",
      reason: "Scholarship application — Bharat Vikas Trust.",
      status: "draft-ready",
      daysAgo: 1,
    },
    {
      kind: "character",
      reason: "JEE Main exam centre verification.",
      status: "fees-cleared",
      daysAgo: 1,
    },
    {
      kind: "transcript",
      reason: "Class 11 to overseas pre-university programme.",
      status: "academic-cleared",
      daysAgo: 4,
    },
    {
      kind: "tc",
      reason: "Re-issuance requested (lost original) — student left 2022.",
      status: "requested",
      daysAgo: 0,
    },
    {
      kind: "bonafide",
      reason: "Local-train concession pass renewal.",
      status: "delivered",
      daysAgo: 18,
    },
  ];

  examples.forEach((e, i) => {
    const s = students[i]!;
    serialCounter++;
    const clearances = buildClearances(e.kind, e.status);
    certificates.push({
      id: `cert_${serialCounter.toString().padStart(4, "0")}`,
      serial: serialPrefix(e.kind) + "-2026-" + serialCounter.toString().padStart(4, "0"),
      kind: e.kind,
      studentId: s.id,
      studentName: s.name,
      studentGrade: s.gradeLevel,
      reason: e.reason,
      requestedOn: new Date(Date.now() - e.daysAgo * 86_400_000).toISOString(),
      requestedBy: "office",
      status: e.status,
      clearances,
      attendancePct: 88 + ((i * 3) % 11),
      conductRemark:
        e.kind === "tc" || e.kind === "character"
          ? "Exemplary conduct. Cooperative with peers and staff."
          : undefined,
      issuedOn:
        e.status === "issued" || e.status === "delivered"
          ? new Date(Date.now() - (e.daysAgo - 1) * 86_400_000).toISOString()
          : undefined,
      deliveredOn:
        e.status === "delivered"
          ? new Date(Date.now() - (e.daysAgo - 2) * 86_400_000).toISOString()
          : undefined,
      principalName: "Dr. Priya Mehta",
      format: "cbse",
    });
  });
}

function serialPrefix(k: CertificateKind) {
  switch (k) {
    case "tc":
      return "TC";
    case "bonafide":
      return "BC";
    case "character":
      return "CC";
    case "transcript":
      return "TR";
    case "migration":
      return "MC";
  }
}

function buildClearances(
  kind: CertificateKind,
  status: IssuedCertificateStatus,
): CertificateClearance[] {
  const idx = STATUS_ORDER.indexOf(status);
  const academic: CertificateClearance = {
    label: "Academic clearance",
    status: idx >= 1 ? "cleared" : "pending",
    detail: idx >= 1 ? "Attendance + marks verified by VP" : undefined,
  };
  const fees: CertificateClearance = {
    label: "Fee clearance",
    status: idx >= 2 ? "cleared" : "pending",
    detail: idx >= 2 ? "All term dues cleared" : undefined,
  };
  const conduct: CertificateClearance = {
    label: "Conduct clearance",
    status: idx >= 3 ? "cleared" : "pending",
    detail: idx >= 3 ? "No open disciplinary cases" : undefined,
  };
  const draft: CertificateClearance = {
    label: "Draft prepared",
    status: idx >= 4 ? "cleared" : "pending",
  };
  const principal: CertificateClearance = {
    label: "Principal signature",
    status: idx >= 5 ? "cleared" : "pending",
  };
  if (kind === "bonafide" || kind === "character") {
    return [fees, conduct, principal];
  }
  return [academic, fees, conduct, draft, principal];
}

const STATUS_ORDER: IssuedCertificateStatus[] = [
  "requested",
  "academic-cleared",
  "fees-cleared",
  "conduct-cleared",
  "draft-ready",
  "principal-sign",
  "issued",
  "delivered",
];

seed();

export const KIND_LABEL: Record<CertificateKind, string> = {
  tc: "Transfer Certificate",
  bonafide: "Bonafide certificate",
  character: "Character certificate",
  transcript: "Transcript",
  migration: "Migration certificate",
};

export const STATUS_LABEL: Record<IssuedCertificateStatus, string> = {
  requested: "Requested",
  "academic-cleared": "Academic cleared",
  "fees-cleared": "Fees cleared",
  "conduct-cleared": "Conduct cleared",
  "draft-ready": "Draft ready",
  "principal-sign": "Awaiting Principal",
  issued: "Issued",
  delivered: "Delivered",
  rejected: "Rejected",
};

export const STATUS_TONE: Record<
  IssuedCertificateStatus,
  "muted" | "teal" | "amber" | "sage" | "rose"
> = {
  requested: "muted",
  "academic-cleared": "muted",
  "fees-cleared": "muted",
  "conduct-cleared": "muted",
  "draft-ready": "teal",
  "principal-sign": "amber",
  issued: "sage",
  delivered: "sage",
  rejected: "rose",
};

export async function listCertificates(): Promise<IssuedCertificate[]> {
  await sleep(70);
  return [...certificates];
}

export async function getCertificate(id: ID): Promise<IssuedCertificate | undefined> {
  await sleep(50);
  return certificates.find((c) => c.id === id);
}

export async function advanceCertificate(id: ID): Promise<IssuedCertificate | undefined> {
  await sleep(140);
  const cur = certificates.find((c) => c.id === id);
  if (!cur) return undefined;
  const idx = STATUS_ORDER.indexOf(cur.status);
  if (idx < 0 || idx >= STATUS_ORDER.length - 1) return cur;
  const next = STATUS_ORDER[idx + 1]!;
  cur.status = next;
  cur.clearances = buildClearances(cur.kind, next);
  if (next === "issued") cur.issuedOn = new Date().toISOString();
  if (next === "delivered") cur.deliveredOn = new Date().toISOString();
  return cur;
}

export async function rejectCertificate(id: ID, note: string): Promise<void> {
  await sleep(120);
  const cur = certificates.find((c) => c.id === id);
  if (!cur) return;
  cur.status = "rejected";
  cur.reason = `${cur.reason}\n[Rejected: ${note}]`;
}

export async function requestCertificate(input: {
  kind: CertificateKind;
  studentId: ID;
  reason: string;
}): Promise<IssuedCertificate> {
  await sleep(140);
  const s = store.students.find((x) => x.id === input.studentId)!;
  serialCounter++;
  const cur: IssuedCertificate = {
    id: `cert_${serialCounter.toString().padStart(4, "0")}`,
    serial: `${serialPrefix(input.kind)}-2026-${serialCounter.toString().padStart(4, "0")}`,
    kind: input.kind,
    studentId: s.id,
    studentName: s.name,
    studentGrade: s.gradeLevel,
    reason: input.reason,
    requestedOn: new Date().toISOString(),
    requestedBy: "registrar",
    status: "requested",
    clearances: buildClearances(input.kind, "requested"),
    attendancePct: 92,
    conductRemark: "On record — clear.",
    principalName: "Dr. Priya Mehta",
    format: "cbse",
  };
  certificates.unshift(cur);
  return cur;
}

export function summarize(list: IssuedCertificate[]) {
  return {
    pending: list.filter((c) =>
      ["requested", "academic-cleared", "fees-cleared", "conduct-cleared"].includes(c.status),
    ).length,
    awaitingSign: list.filter((c) =>
      ["draft-ready", "principal-sign"].includes(c.status),
    ).length,
    issued: list.filter((c) => c.status === "issued" || c.status === "delivered").length,
  };
}
