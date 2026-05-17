import type { GradeLevel, ID } from "./types";
import { sleep, chance } from "./_helpers";
import { store } from "./seed";

export type PromotionOutcome = "promote" | "retain" | "graduate" | "transfer-out";

export type PromotionEntry = {
  studentId: ID;
  fromGradeLevel: GradeLevel;
  fromSectionId: ID;
  outcome: PromotionOutcome;
  /** Where they go next. Undefined for graduate/transfer-out. */
  toGradeLevel?: GradeLevel;
  toSectionId?: ID;
  /** Optional internal note */
  note?: string;
};

const GRADE_ORDER: GradeLevel[] = [
  "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12",
];

function nextGrade(g: GradeLevel): GradeLevel | undefined {
  const i = GRADE_ORDER.indexOf(g);
  if (i < 0 || i === GRADE_ORDER.length - 1) return undefined;
  return GRADE_ORDER[i + 1];
}

/**
 * Build a draft promotion plan based on current students. Default outcome is
 * "promote" for everyone; ~6% are retained based on a deterministic chance.
 * Grade 12 graduates automatically.
 */
export async function listPromotionPlan(): Promise<PromotionEntry[]> {
  await sleep(120);
  const plan: PromotionEntry[] = [];
  for (let i = 0; i < store.students.length; i++) {
    const s = store.students[i]!;
    const retainSeed = chance(s.id.length + i * 11);
    const isRetained = retainSeed < 0.06; // ~6%

    if (s.gradeLevel === "12") {
      plan.push({
        studentId: s.id,
        fromGradeLevel: s.gradeLevel,
        fromSectionId: s.sectionId,
        outcome: "graduate",
      });
      continue;
    }

    if (isRetained) {
      plan.push({
        studentId: s.id,
        fromGradeLevel: s.gradeLevel,
        fromSectionId: s.sectionId,
        outcome: "retain",
        toGradeLevel: s.gradeLevel, // same grade
        toSectionId: s.sectionId, // default same section; admin can re-assign
      });
      continue;
    }

    // Default promotion to next grade
    const nxtGrade = nextGrade(s.gradeLevel);
    const nxtSection =
      store.sections.find((sec) => sec.gradeLevel === nxtGrade)?.id ?? s.sectionId;
    plan.push({
      studentId: s.id,
      fromGradeLevel: s.gradeLevel,
      fromSectionId: s.sectionId,
      outcome: "promote",
      toGradeLevel: nxtGrade,
      toSectionId: nxtSection,
    });
  }
  return plan;
}

/**
 * Commit the plan — mutate the in-memory store. Graduates are removed from
 * the active roster (in a real system they'd be moved to an Alumni table).
 * Retained/promoted students get their grade and section updated.
 */
export async function commitPromotions(
  plan: PromotionEntry[],
  signedOffBy: ID,
): Promise<{ moved: number; graduated: number; held: number }> {
  await sleep(220);
  let moved = 0;
  let graduated = 0;
  let held = 0;

  // Filter graduates out, update others
  const remaining: typeof store.students = [];
  for (const s of store.students) {
    const entry = plan.find((p) => p.studentId === s.id);
    if (!entry) {
      remaining.push(s);
      continue;
    }
    if (entry.outcome === "graduate" || entry.outcome === "transfer-out") {
      graduated++;
      continue;
    }
    if (entry.outcome === "retain") {
      // Same grade but possibly different section
      if (entry.toSectionId && entry.toSectionId !== s.sectionId) {
        s.sectionId = entry.toSectionId;
      }
      held++;
      remaining.push(s);
      continue;
    }
    // promote
    if (entry.toGradeLevel) s.gradeLevel = entry.toGradeLevel;
    if (entry.toSectionId) s.sectionId = entry.toSectionId;
    moved++;
    remaining.push(s);
  }

  store.students.length = 0;
  store.students.push(...remaining);

  // Append an audit-log style announcement (low-noise)
  void signedOffBy;

  return { moved, graduated, held };
}

export const OUTCOME_LABEL: Record<PromotionOutcome, string> = {
  promote: "Promote",
  retain: "Retain",
  graduate: "Graduate",
  "transfer-out": "Transfer out",
};

export function sectionsForGrade(grade: GradeLevel | undefined) {
  if (!grade) return [];
  return store.sections.filter((s) => s.gradeLevel === grade);
}

export function eligibleNextGrade(current: GradeLevel): GradeLevel | undefined {
  return nextGrade(current);
}
