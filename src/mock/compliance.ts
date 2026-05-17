import { sleep } from "./_helpers";
import type {
  ComplianceCategory,
  ComplianceCertificate,
  ComplianceStatus,
  ID,
} from "./types";

const todayMs = Date.now();
const day = 86_400_000;

function within(days: number) {
  return new Date(todayMs + days * day).toISOString();
}
function ago(days: number) {
  return new Date(todayMs - days * day).toISOString();
}

function statusOf(expiresOn: string): ComplianceStatus {
  const diff = (new Date(expiresOn).getTime() - todayMs) / day;
  if (diff < 0) return "expired";
  if (diff < 30) return "expiring";
  if (diff < 90) return "due-renewal";
  return "valid";
}

const SEED: Array<Omit<ComplianceCertificate, "status">> = [
  {
    id: "cert_fire",
    category: "fire-safety",
    name: "Fire-safety NOC",
    issuingAuthority: "State Fire Services Dept.",
    issuedOn: ago(330),
    expiresOn: within(35),
    owner: "Facilities",
    artifactName: "fire-noc-2025.pdf",
    costAnnual: 25000,
    renewalLeadDays: 60,
    notes: "Includes hydrant pressure test certificate.",
  },
  {
    id: "cert_building",
    category: "building",
    name: "Building stability certificate",
    issuingAuthority: "Municipal Corp. — Structural Cell",
    issuedOn: ago(800),
    expiresOn: within(120),
    owner: "Facilities",
    costAnnual: 18000,
    renewalLeadDays: 45,
  },
  {
    id: "cert_electrical",
    category: "electrical",
    name: "Electrical safety inspection",
    issuingAuthority: "Chief Electrical Inspector",
    issuedOn: ago(95),
    expiresOn: within(270),
    owner: "Facilities",
    costAnnual: 8000,
  },
  {
    id: "cert_fssai",
    category: "fssai",
    name: "FSSAI — kitchen / cafeteria licence",
    issuingAuthority: "FSSAI",
    issuedOn: ago(180),
    expiresOn: within(185),
    owner: "Cafeteria",
    costAnnual: 7500,
  },
  {
    id: "cert_lift_a",
    category: "lift",
    name: "Lift safety certificate — A-block",
    issuingAuthority: "State Lift Inspectorate",
    issuedOn: ago(360),
    expiresOn: within(5),
    owner: "Facilities",
    notes: "URGENT — renew before expiry to avoid sealing.",
  },
  {
    id: "cert_lift_b",
    category: "lift",
    name: "Lift safety certificate — B-block",
    issuingAuthority: "State Lift Inspectorate",
    issuedOn: ago(85),
    expiresOn: within(280),
    owner: "Facilities",
  },
  {
    id: "cert_water",
    category: "water",
    name: "Water-quality test report (boarding wing)",
    issuingAuthority: "State Pollution Control Board (panel-empanelled lab)",
    issuedOn: ago(75),
    expiresOn: within(15),
    owner: "Facilities",
    notes: "Quarterly cadence.",
  },
  {
    id: "cert_bus_1",
    category: "transport",
    name: "Bus 01 — RTO fitness + PUC",
    issuingAuthority: "Regional Transport Office",
    issuedOn: ago(60),
    expiresOn: within(300),
    owner: "Transport",
  },
  {
    id: "cert_bus_2",
    category: "transport",
    name: "Bus 04 — RTO fitness + PUC",
    issuingAuthority: "Regional Transport Office",
    issuedOn: ago(180),
    expiresOn: within(-10),
    owner: "Transport",
    notes: "EXPIRED. Vehicle must not be plied until renewed.",
  },
  {
    id: "cert_ins_fire",
    category: "insurance",
    name: "Fire & burglary policy — premises",
    issuingAuthority: "United India Insurance",
    issuedOn: ago(200),
    expiresOn: within(160),
    owner: "Treasurer",
    costAnnual: 145000,
  },
  {
    id: "cert_ins_group",
    category: "insurance",
    name: "Group health cover — staff",
    issuingAuthority: "Star Health",
    issuedOn: ago(45),
    expiresOn: within(320),
    owner: "Treasurer",
    costAnnual: 480000,
  },
  {
    id: "cert_ins_vehicle",
    category: "insurance",
    name: "Vehicle insurance — fleet (8 buses)",
    issuingAuthority: "ICICI Lombard",
    issuedOn: ago(100),
    expiresOn: within(265),
    owner: "Transport",
    costAnnual: 320000,
  },
  {
    id: "cert_cbse",
    category: "affiliation",
    name: "CBSE affiliation renewal",
    issuingAuthority: "Central Board of Secondary Education",
    issuedOn: ago(720),
    expiresOn: within(425),
    owner: "Principal",
    costAnnual: 95000,
  },
  {
    id: "cert_labour",
    category: "labour",
    name: "Shops & Establishment registration",
    issuingAuthority: "Labour Dept.",
    issuedOn: ago(540),
    expiresOn: within(550),
    owner: "Treasurer",
  },
  {
    id: "cert_env",
    category: "environment",
    name: "STP — consent to operate",
    issuingAuthority: "State Pollution Control Board",
    issuedOn: ago(180),
    expiresOn: within(185),
    owner: "Facilities",
    notes: "Required when on-site sewage treatment is operated.",
  },
];

const certificates: ComplianceCertificate[] = SEED.map((c) => ({
  ...c,
  status: statusOf(c.expiresOn),
}));

export const CATEGORY_LABEL: Record<ComplianceCategory, string> = {
  "fire-safety": "Fire safety",
  building: "Building",
  electrical: "Electrical",
  fssai: "FSSAI",
  water: "Water",
  lift: "Lift",
  transport: "Transport",
  insurance: "Insurance",
  affiliation: "Affiliation",
  labour: "Labour",
  environment: "Environment",
};

export const STATUS_TONE: Record<ComplianceStatus, "muted" | "teal" | "amber" | "sage" | "rose"> = {
  valid: "sage",
  "due-renewal": "muted",
  expiring: "amber",
  expired: "rose",
  "in-progress": "teal",
};

export async function listCompliance(): Promise<ComplianceCertificate[]> {
  await sleep(80);
  return [...certificates];
}

export async function startRenewal(id: ID): Promise<void> {
  await sleep(140);
  const c = certificates.find((x) => x.id === id);
  if (c) c.status = "in-progress";
}

export function complianceSummary(list: ComplianceCertificate[]) {
  return {
    valid: list.filter((c) => c.status === "valid").length,
    dueSoon: list.filter((c) => c.status === "due-renewal").length,
    expiring: list.filter((c) => c.status === "expiring").length,
    expired: list.filter((c) => c.status === "expired").length,
    inProgress: list.filter((c) => c.status === "in-progress").length,
  };
}
