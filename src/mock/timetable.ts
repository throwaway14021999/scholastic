import type { ClassSession, ID } from "./types";
import { sleep } from "./_helpers";
import { store } from "./seed";

let counter = store.classSessions.length;

export async function listSessionsForSection(sectionId: ID): Promise<ClassSession[]> {
  await sleep(80);
  return store.classSessions
    .filter((s) => s.sectionId === sectionId)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
}

export async function listSessionsForTeacher(teacherId: ID): Promise<ClassSession[]> {
  await sleep(80);
  return store.classSessions
    .filter((s) => s.teacherId === teacherId)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));
}

export async function createSession(input: Omit<ClassSession, "id">): Promise<ClassSession> {
  await sleep(140);
  counter++;
  // Conflict check: teacher in two places at once
  const overlapping = store.classSessions.find(
    (s) =>
      s.teacherId === input.teacherId &&
      !(new Date(s.end) <= new Date(input.start) || new Date(s.start) >= new Date(input.end)),
  );
  if (overlapping) {
    throw new Error(`Conflict: teacher already scheduled during this slot (${overlapping.id})`);
  }
  const session: ClassSession = {
    id: `cs_${counter.toString().padStart(4, "0")}`,
    ...input,
  };
  store.classSessions.push(session);
  return session;
}

export async function updateSession(
  id: ID,
  input: Partial<Omit<ClassSession, "id">>,
): Promise<ClassSession | undefined> {
  await sleep(120);
  const i = store.classSessions.findIndex((s) => s.id === id);
  if (i < 0) return undefined;
  store.classSessions[i] = { ...store.classSessions[i]!, ...input };
  return store.classSessions[i];
}

export async function deleteSession(id: ID): Promise<void> {
  await sleep(100);
  const i = store.classSessions.findIndex((s) => s.id === id);
  if (i >= 0) store.classSessions.splice(i, 1);
}

export function detectConflicts(): Array<{ a: ClassSession; b: ClassSession }> {
  const out: Array<{ a: ClassSession; b: ClassSession }> = [];
  const sessions = store.classSessions;
  for (let i = 0; i < sessions.length; i++) {
    for (let j = i + 1; j < sessions.length; j++) {
      const a = sessions[i]!;
      const b = sessions[j]!;
      if (a.teacherId !== b.teacherId && a.room !== b.room) continue;
      if (
        new Date(a.end) <= new Date(b.start) ||
        new Date(a.start) >= new Date(b.end)
      )
        continue;
      out.push({ a, b });
    }
  }
  return out;
}
