import type { Assignment, AssignmentStatus, ID } from "./types";
import { sleep } from "./_helpers";
import { store, studentsInSection } from "./seed";

type AssignmentCreateInput = {
  title: string;
  courseId: ID;
  sectionId: ID;
  dueAt: string;
  points: number;
  description: string;
  status?: AssignmentStatus;
};

let counter = store.assignments.length;

export async function listAssignments(filter?: {
  courseId?: ID;
  sectionId?: ID;
  status?: AssignmentStatus;
}): Promise<Assignment[]> {
  await sleep(80);
  return store.assignments.filter((a) => {
    if (filter?.courseId && a.courseId !== filter.courseId) return false;
    if (filter?.sectionId && a.sectionId !== filter.sectionId) return false;
    if (filter?.status && a.status !== filter.status) return false;
    return true;
  });
}

export async function createAssignment(input: AssignmentCreateInput): Promise<Assignment> {
  await sleep(160);
  counter++;
  const expected = studentsInSection(input.sectionId).length;
  const assignment: Assignment = {
    id: `a_${counter.toString().padStart(3, "0")}`,
    title: input.title,
    courseId: input.courseId,
    sectionId: input.sectionId,
    dueAt: input.dueAt,
    postedAt: new Date().toISOString(),
    points: input.points,
    description: input.description,
    status: input.status ?? "open",
    submissionCount: 0,
    expectedCount: expected,
  };
  store.assignments.unshift(assignment);
  return assignment;
}

export async function updateAssignment(
  id: ID,
  input: Partial<AssignmentCreateInput>,
): Promise<Assignment | undefined> {
  await sleep(120);
  const i = store.assignments.findIndex((a) => a.id === id);
  if (i < 0) return undefined;
  store.assignments[i] = { ...store.assignments[i]!, ...input };
  return store.assignments[i];
}

export async function deleteAssignment(id: ID): Promise<void> {
  await sleep(100);
  const i = store.assignments.findIndex((a) => a.id === id);
  if (i >= 0) store.assignments.splice(i, 1);
}
