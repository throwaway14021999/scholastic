import type { ID } from "./types";
import { chance } from "./_helpers";
import { sleep } from "./_helpers";
import { store, studentsInSection } from "./seed";

export type SubmissionStatus = "submitted" | "missing" | "late";
export type Submission = {
  studentId: ID;
  assignmentId: ID;
  status: SubmissionStatus;
  submittedAt?: string;
  scorePoints?: number;
  feedback?: string;
  attachments?: { name: string; sizeKb: number }[];
};

const submissions = new Map<string, Submission>(); // key: assignmentId|studentId

function seedKey(aId: ID, sId: ID) {
  return `${aId}|${sId}`;
}

function ensureSeed(assignmentId: ID) {
  const a = store.assignments.find((x) => x.id === assignmentId);
  if (!a) return;
  if ([...submissions.keys()].some((k) => k.startsWith(`${assignmentId}|`))) return;
  const students = studentsInSection(a.sectionId);
  const dueMs = new Date(a.dueAt).getTime();
  for (let i = 0; i < students.length; i++) {
    const s = students[i]!;
    const seed = (a.id.length + s.id.length + i) * 7;
    const c = chance(seed);
    let status: SubmissionStatus = "missing";
    let submittedAt: string | undefined;
    if (a.status === "graded" || a.status === "submitted") {
      if (c < 0.85) {
        status = c < 0.75 ? "submitted" : "late";
        submittedAt = new Date(dueMs - (c < 0.5 ? 86_400_000 : -3_600_000)).toISOString();
      }
    } else if (c < 0.4) {
      status = c < 0.3 ? "submitted" : "late";
      submittedAt = new Date(dueMs - 7_200_000).toISOString();
    }
    const scorePoints =
      a.status === "graded" && status !== "missing"
        ? Math.round(a.points * (0.55 + chance(seed + 1) * 0.45))
        : undefined;
    submissions.set(seedKey(a.id, s.id), {
      assignmentId: a.id,
      studentId: s.id,
      status,
      submittedAt,
      scorePoints,
    });
  }
}

export async function listSubmissionsForAssignment(assignmentId: ID): Promise<Submission[]> {
  await sleep(100);
  ensureSeed(assignmentId);
  return [...submissions.values()].filter((s) => s.assignmentId === assignmentId);
}

export async function updateSubmissionGrade(
  assignmentId: ID,
  studentId: ID,
  scorePoints: number,
  feedback?: string,
) {
  await sleep(120);
  ensureSeed(assignmentId);
  const key = seedKey(assignmentId, studentId);
  const prev = submissions.get(key);
  if (!prev) return;
  submissions.set(key, { ...prev, scorePoints, feedback, status: prev.status === "missing" ? "submitted" : prev.status });
}

export async function recordSubmission(
  assignmentId: ID,
  studentId: ID,
  attachments?: Submission["attachments"],
) {
  await sleep(180);
  ensureSeed(assignmentId);
  const key = seedKey(assignmentId, studentId);
  const a = store.assignments.find((x) => x.id === assignmentId);
  const isLate = !!a && Date.now() > new Date(a.dueAt).getTime();
  submissions.set(key, {
    studentId,
    assignmentId,
    status: isLate ? "late" : "submitted",
    submittedAt: new Date().toISOString(),
    attachments,
  });
  return submissions.get(key)!;
}
