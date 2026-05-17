import type {
  AdmissionApplicant,
  AdmissionDocument,
  AdmissionEvent,
  AdmissionSeason,
  AdmissionStage,
  GradeLevel,
  ID,
} from "./types";
import { chance, makeName, sleep } from "./_helpers";

const STAGE_ORDER: AdmissionStage[] = [
  "inquiry",
  "application",
  "assessment",
  "interview",
  "documents",
  "offered",
  "accepted",
  "enrolled",
];

const TERMINAL_STAGES: AdmissionStage[] = ["enrolled", "waitlist", "declined", "withdrawn"];

const DOC_TEMPLATE: Array<Omit<AdmissionDocument, "id" | "status">> = [
  { label: "Birth certificate", required: true },
  { label: "Address proof", required: true },
  { label: "Previous school report card", required: true },
  { label: "Transfer Certificate (TC)", required: true },
  { label: "Aadhaar / national ID — child", required: true },
  { label: "Aadhaar / national ID — guardian", required: true },
  { label: "Photographs (4 passport-size)", required: true },
  { label: "Income certificate (RTE only)", required: false },
  { label: "Medical / immunisation record", required: false },
];

const SOURCES: AdmissionApplicant["source"][] = ["walk-in", "web", "referral", "campaign", "siblings"];
const GRADES: GradeLevel[] = ["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"];
const AVATAR_COLORS = [
  "hsl(178 40% 70%)",
  "hsl(32 70% 78%)",
  "hsl(350 55% 80%)",
  "hsl(145 28% 68%)",
  "hsl(220 30% 78%)",
  "hsl(280 30% 80%)",
];

let applicantCounter = 0;
let eventCounter = 0;

const applicants: AdmissionApplicant[] = [];

const season: AdmissionSeason = {
  id: "admit_2026",
  label: "2026/27 — Pre-K to Grade 11",
  status: "open",
  opensOn: "2025-11-01",
  closesOn: "2026-03-31",
  seatsByGrade: {
    K: 48,
    "1": 24,
    "2": 12,
    "3": 12,
    "4": 12,
    "5": 12,
    "6": 24,
    "7": 12,
    "8": 12,
    "9": 24,
    "10": 8,
    "11": 16,
  },
  rteQuotaPct: 25,
};

function nameMaker(seed: number) {
  return makeName(seed * 17 + 23);
}

function genDocs(stage: AdmissionStage, seed: number): AdmissionDocument[] {
  return DOC_TEMPLATE.map((d, i) => {
    const r = chance(seed * 19 + i);
    let status: AdmissionDocument["status"] = "missing";
    if (stage === "documents" || stage === "offered" || stage === "accepted" || stage === "enrolled") {
      status = r < 0.7 ? "verified" : r < 0.9 ? "received" : "missing";
    } else if (stage === "interview" || stage === "assessment") {
      status = r < 0.4 ? "received" : "missing";
    } else {
      status = "missing";
    }
    return {
      id: `doc_${seed}_${i}`,
      label: d.label,
      required: d.required,
      status,
      receivedOn:
        status !== "missing"
          ? new Date(Date.now() - (seed % 30) * 86_400_000).toISOString()
          : undefined,
    };
  });
}

function seedApplicants() {
  if (applicants.length > 0) return;
  const targetByStage: Record<AdmissionStage, number> = {
    inquiry: 18,
    application: 14,
    assessment: 11,
    interview: 8,
    documents: 9,
    offered: 6,
    accepted: 5,
    enrolled: 12,
    waitlist: 4,
    declined: 3,
    withdrawn: 2,
  };

  for (const stage of Object.keys(targetByStage) as AdmissionStage[]) {
    const n = targetByStage[stage];
    for (let i = 0; i < n; i++) {
      applicantCounter++;
      const seed = applicantCounter;
      const gradeIdx = (seed * 7) % GRADES.length;
      const grade = GRADES[gradeIdx]!;
      const childName = nameMaker(seed);
      const guardianFirst = makeName(seed * 11 + 71).split(" ")[0]!;
      const guardianLast = childName.split(" ").pop()!;
      const guardianRelation = chance(seed) < 0.55 ? "mother" : chance(seed + 1) < 0.7 ? "father" : "guardian";
      const inquiriedOn = new Date(
        Date.now() - ((seed % 90) + 5) * 86_400_000,
      ).toISOString();
      const isRTE = chance(seed * 3) < 0.18;
      const sibling = chance(seed * 5) < 0.22;
      const assessmentScore =
        stage === "assessment" || stage === "interview" || stage === "documents" || stage === "offered" || stage === "accepted" || stage === "enrolled"
          ? Math.round(55 + (chance(seed * 9) * 45))
          : undefined;
      const dobYearsAgo = 4 + GRADES.indexOf(grade);
      const dob = new Date(Date.now() - dobYearsAgo * 365 * 86_400_000)
        .toISOString()
        .slice(0, 10);

      eventCounter++;
      const events: AdmissionEvent[] = [
        {
          id: `evt_${eventCounter}`,
          at: inquiriedOn,
          by: "office",
          kind: "stage-change",
          body: "Inquiry recorded.",
        },
      ];
      // Add a few more events for later-stage applicants
      const stageIdx = STAGE_ORDER.indexOf(stage);
      for (let s = 1; s <= Math.max(0, stageIdx); s++) {
        eventCounter++;
        events.push({
          id: `evt_${eventCounter}`,
          at: new Date(
            new Date(inquiriedOn).getTime() + s * 4 * 86_400_000,
          ).toISOString(),
          by: "office",
          kind: "stage-change",
          body: `Moved to ${STAGE_ORDER[s]}`,
        });
      }

      applicants.push({
        id: `app_${seed.toString().padStart(4, "0")}`,
        childName,
        childGender: chance(seed * 2) < 0.5 ? "f" : "m",
        childDob: dob,
        appliedForGrade: grade,
        guardianName: `${guardianFirst} ${guardianLast}`,
        guardianRelation,
        guardianEmail: `${guardianFirst.toLowerCase()}.${guardianLast.toLowerCase()}@example.com`,
        guardianPhone: `+91-9${(8000000 + seed * 31) % 100000000}`,
        stage,
        source: SOURCES[seed % SOURCES.length]!,
        inquiriedOn,
        priorSchool: stage !== "inquiry" ? `Prior school ${(seed % 7) + 1}` : undefined,
        priorBoard: stage !== "inquiry" ? (seed % 3 === 0 ? "ICSE" : "CBSE") : undefined,
        rteQuotaApplicant: isRTE,
        siblingInSchool: sibling,
        assessmentScore,
        assessmentDate:
          stage === "assessment" || stageIdx > STAGE_ORDER.indexOf("assessment")
            ? new Date(
                new Date(inquiriedOn).getTime() + 10 * 86_400_000,
              ).toISOString()
            : undefined,
        interviewDate:
          stageIdx >= STAGE_ORDER.indexOf("interview")
            ? new Date(
                new Date(inquiriedOn).getTime() + 14 * 86_400_000,
              ).toISOString()
            : undefined,
        interviewNotes:
          stageIdx >= STAGE_ORDER.indexOf("interview")
            ? "Comfortable engagement; good fit for inquiry-based section."
            : undefined,
        offerLetterSentOn:
          stageIdx >= STAGE_ORDER.indexOf("offered")
            ? new Date(
                new Date(inquiriedOn).getTime() + 22 * 86_400_000,
              ).toISOString()
            : undefined,
        acceptedOn:
          stageIdx >= STAGE_ORDER.indexOf("accepted")
            ? new Date(
                new Date(inquiriedOn).getTime() + 24 * 86_400_000,
              ).toISOString()
            : undefined,
        enrolledOn:
          stage === "enrolled"
            ? new Date(
                new Date(inquiriedOn).getTime() + 30 * 86_400_000,
              ).toISOString()
            : undefined,
        feePaid: stage === "accepted" || stage === "enrolled" ? 25000 : 0,
        feeDue: stage === "offered" ? 25000 : 0,
        documents: genDocs(stage, seed),
        events,
        notes: undefined,
        avatarColor: AVATAR_COLORS[seed % AVATAR_COLORS.length]!,
      });
    }
  }
}

seedApplicants();

// ---------------- API --------------------------------------------------------

export const STAGE_LABEL: Record<AdmissionStage, string> = {
  inquiry: "Inquiry",
  application: "Application",
  assessment: "Assessment",
  interview: "Interview",
  documents: "Documents",
  offered: "Offer sent",
  accepted: "Accepted",
  enrolled: "Enrolled",
  waitlist: "Waitlist",
  declined: "Declined",
  withdrawn: "Withdrawn",
};

export const STAGE_TONE: Record<AdmissionStage, "muted" | "teal" | "amber" | "sage" | "rose"> = {
  inquiry: "muted",
  application: "muted",
  assessment: "teal",
  interview: "teal",
  documents: "amber",
  offered: "amber",
  accepted: "sage",
  enrolled: "sage",
  waitlist: "muted",
  declined: "rose",
  withdrawn: "muted",
};

export const PIPELINE_STAGES: AdmissionStage[] = [
  "inquiry",
  "application",
  "assessment",
  "interview",
  "documents",
  "offered",
  "accepted",
  "enrolled",
];

export async function listApplicants(): Promise<AdmissionApplicant[]> {
  await sleep(80);
  return [...applicants];
}

export async function getApplicant(id: ID): Promise<AdmissionApplicant | undefined> {
  await sleep(60);
  return applicants.find((a) => a.id === id);
}

export async function createInquiry(input: {
  childName: string;
  childGender: "f" | "m" | "x";
  childDob: string;
  appliedForGrade: GradeLevel;
  guardianName: string;
  guardianRelation: "mother" | "father" | "guardian";
  guardianEmail: string;
  guardianPhone: string;
  source: AdmissionApplicant["source"];
  rteQuotaApplicant?: boolean;
  siblingInSchool?: boolean;
  notes?: string;
}): Promise<AdmissionApplicant> {
  await sleep(160);
  applicantCounter++;
  eventCounter++;
  const id = `app_${applicantCounter.toString().padStart(4, "0")}`;
  const now = new Date().toISOString();
  const applicant: AdmissionApplicant = {
    id,
    ...input,
    stage: "inquiry",
    inquiriedOn: now,
    documents: genDocs("inquiry", applicantCounter),
    events: [
      {
        id: `evt_${eventCounter}`,
        at: now,
        by: "office",
        kind: "stage-change",
        body: `Inquiry recorded via ${input.source}`,
      },
    ],
    avatarColor: AVATAR_COLORS[applicantCounter % AVATAR_COLORS.length]!,
    feePaid: 0,
  };
  applicants.unshift(applicant);
  return applicant;
}

export async function advanceStage(
  id: ID,
  next: AdmissionStage,
  note?: string,
): Promise<AdmissionApplicant | undefined> {
  await sleep(140);
  const i = applicants.findIndex((a) => a.id === id);
  if (i < 0) return undefined;
  const cur = applicants[i]!;
  eventCounter++;
  cur.stage = next;
  cur.events = [
    ...cur.events,
    {
      id: `evt_${eventCounter}`,
      at: new Date().toISOString(),
      by: "office",
      kind: "stage-change",
      body: note ?? `Moved to ${STAGE_LABEL[next]}`,
    },
  ];
  if (next === "offered") cur.offerLetterSentOn = new Date().toISOString();
  if (next === "accepted") cur.acceptedOn = new Date().toISOString();
  if (next === "enrolled") cur.enrolledOn = new Date().toISOString();
  return cur;
}

export async function appendNote(id: ID, body: string, by = "office"): Promise<void> {
  await sleep(100);
  const cur = applicants.find((a) => a.id === id);
  if (!cur) return;
  eventCounter++;
  cur.events = [
    ...cur.events,
    {
      id: `evt_${eventCounter}`,
      at: new Date().toISOString(),
      by,
      kind: "note",
      body,
    },
  ];
}

export async function markDocument(
  applicantId: ID,
  docId: ID,
  status: AdmissionDocument["status"],
): Promise<void> {
  await sleep(100);
  const cur = applicants.find((a) => a.id === applicantId);
  if (!cur) return;
  const d = cur.documents.find((x) => x.id === docId);
  if (!d) return;
  d.status = status;
  if (status !== "missing") d.receivedOn = new Date().toISOString();
  eventCounter++;
  cur.events = [
    ...cur.events,
    {
      id: `evt_${eventCounter}`,
      at: new Date().toISOString(),
      by: "office",
      kind: "doc",
      body: `${d.label} — ${status}`,
    },
  ];
}

export async function getSeason(): Promise<AdmissionSeason> {
  await sleep(40);
  return season;
}

// Funnel summary
export function pipelineCounts(list: AdmissionApplicant[]) {
  const out: Record<AdmissionStage, number> = {
    inquiry: 0,
    application: 0,
    assessment: 0,
    interview: 0,
    documents: 0,
    offered: 0,
    accepted: 0,
    enrolled: 0,
    waitlist: 0,
    declined: 0,
    withdrawn: 0,
  };
  for (const a of list) out[a.stage]++;
  return out;
}

// Sources roll-up
export function sourceCounts(list: AdmissionApplicant[]) {
  const out: Record<AdmissionApplicant["source"], number> = {
    "walk-in": 0,
    web: 0,
    referral: 0,
    campaign: 0,
    siblings: 0,
  };
  for (const a of list) out[a.source]++;
  return out;
}

void TERMINAL_STAGES;
