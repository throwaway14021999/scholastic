import type {
  AttendanceRecord,
  AttendanceReasonCode,
  AttendanceStatus,
  ID,
} from "./types";
import { sleep } from "./_helpers";
import { store, studentsInSection } from "./seed";

export type SaveRecord = {
  studentId: ID;
  status: AttendanceStatus;
  reason?: AttendanceReasonCode;
  note?: string;
  lateMinutes?: number;
  leftEarlyAt?: string;
};

export async function listClassesForTeacherToday(teacherId: ID) {
  await sleep(120);
  return store.classSessions.filter((s) => s.teacherId === teacherId);
}

export async function getAttendanceForSession(sessionId: ID): Promise<AttendanceRecord[]> {
  await sleep(80);
  return store.attendance.filter((r) => r.classSessionId === sessionId);
}

export async function saveAttendanceForSession(sessionId: ID, records: SaveRecord[]) {
  await sleep(220);
  // Remove existing records for the session then re-add
  const filtered = store.attendance.filter((r) => r.classSessionId !== sessionId);
  const fresh: AttendanceRecord[] = records.map((r) => ({
    studentId: r.studentId,
    classSessionId: sessionId,
    status: r.status,
    reason: r.reason,
    note: r.note,
    lateMinutes: r.lateMinutes,
    leftEarlyAt: r.leftEarlyAt,
    recordedAt: new Date().toISOString(),
  }));
  store.attendance.length = 0;
  store.attendance.push(...filtered, ...fresh);
  return { savedCount: fresh.length };
}

export async function getStudentsForSession(sessionId: ID) {
  await sleep(80);
  const session = store.classSessions.find((s) => s.id === sessionId);
  if (!session) return [];
  return studentsInSection(session.sectionId);
}

/**
 * Carry-over: get attendance for the same student set from the previous session
 * of the same section today. Used to surface "Aarav was absent in homeroom" hints.
 */
export async function carriedOverFor(sessionId: ID): Promise<Map<ID, AttendanceRecord>> {
  await sleep(60);
  const session = store.classSessions.find((s) => s.id === sessionId);
  if (!session) return new Map();
  const earlier = store.classSessions
    .filter(
      (s) =>
        s.sectionId === session.sectionId &&
        new Date(s.start) < new Date(session.start),
    )
    .sort((a, b) => +new Date(b.start) - +new Date(a.start));
  const out = new Map<ID, AttendanceRecord>();
  for (const earlierSession of earlier) {
    const records = store.attendance.filter((r) => r.classSessionId === earlierSession.id);
    for (const r of records) {
      if (!out.has(r.studentId)) out.set(r.studentId, r);
    }
    if (out.size >= studentsInSection(session.sectionId).length) break;
  }
  return out;
}

export async function submitParentExplanation(
  studentId: ID,
  classSessionId: ID,
  note: string,
): Promise<AttendanceRecord> {
  await sleep(140);
  const existing = store.attendance.find(
    (r) => r.studentId === studentId && r.classSessionId === classSessionId,
  );
  if (existing) {
    existing.parentExplanation = { note, submittedAt: new Date().toISOString() };
    return existing;
  }
  // No record yet — create one in "absent" state with explanation pending
  const rec: AttendanceRecord = {
    studentId,
    classSessionId,
    status: "absent",
    parentExplanation: { note, submittedAt: new Date().toISOString() },
    recordedAt: new Date().toISOString(),
  };
  store.attendance.push(rec);
  return rec;
}

export const REASON_LABELS: Record<AttendanceReasonCode, string> = {
  sick: "Sick",
  family: "Family",
  doctor: "Doctor / appointment",
  traffic: "Late traffic / transport",
  "school-event": "School event",
  unexplained: "Unexplained",
};

/**
 * Quick "late arrival" patch — upgrades the student's status to late for the
 * given session without disturbing other marks. Used by the teacher's
 * late-arrival workflow when a student walks in mid-period.
 */
export async function markLateArrival(
  studentId: ID,
  classSessionId: ID,
  minutesLate: number,
  reason?: AttendanceReasonCode,
  note?: string,
): Promise<AttendanceRecord> {
  await sleep(140);
  const existing = store.attendance.find(
    (r) => r.studentId === studentId && r.classSessionId === classSessionId,
  );
  if (existing) {
    existing.status = "late";
    existing.lateMinutes = minutesLate;
    if (reason) existing.reason = reason;
    if (note) existing.note = note;
    existing.recordedAt = new Date().toISOString();
    return existing;
  }
  const rec: AttendanceRecord = {
    studentId,
    classSessionId,
    status: "late",
    lateMinutes: minutesLate,
    reason,
    note,
    recordedAt: new Date().toISOString(),
  };
  store.attendance.push(rec);
  return rec;
}

/**
 * "Yesterday's absent in homeroom" — surface in the teacher's hub so they
 * know who to expect missing today and which kids are flagged.
 */
export async function carryOverHintsForTeacher(teacherId: ID) {
  await sleep(80);
  const sessions = store.classSessions.filter(
    (s) =>
      s.teacherId === teacherId &&
      new Date(s.start).getTime() > Date.now() - 12 * 60 * 60_000 &&
      new Date(s.start).getTime() > Date.now(),
  );
  const hints = new Map<
    ID,
    { sessionId: ID; absentEarlier: number; lateEarlier: number; accommodationsCount: number }
  >();
  for (const session of sessions) {
    const sectionId = session.sectionId;
    const sectionStudents = studentsInSection(sectionId);
    const earlierSessions = store.classSessions
      .filter(
        (s) =>
          s.sectionId === sectionId &&
          new Date(s.start).getTime() < new Date(session.start).getTime() &&
          new Date(s.start).toDateString() === new Date(session.start).toDateString(),
      )
      .map((s) => s.id);
    const records = store.attendance.filter((r) =>
      earlierSessions.includes(r.classSessionId),
    );
    const absentIds = new Set(records.filter((r) => r.status === "absent").map((r) => r.studentId));
    const lateIds = new Set(records.filter((r) => r.status === "late").map((r) => r.studentId));
    const accommodationsCount = sectionStudents.filter((s) => s.accommodations.length).length;
    hints.set(session.id, {
      sessionId: session.id,
      absentEarlier: absentIds.size,
      lateEarlier: lateIds.size,
      accommodationsCount,
    });
  }
  return hints;
}
