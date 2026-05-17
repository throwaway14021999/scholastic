import { sleep, chance } from "./_helpers";
import { store } from "./seed";
import type { ID, ReportCardEntry } from "./types";

const STRENGTHS_BANK = [
  "asks thoughtful questions in discussions",
  "consistently completes homework on time",
  "supports classmates during group work",
  "shows strong reasoning in problem-solving",
  "writes with clarity and original voice",
  "applies feedback the next time around",
  "remains curious about new topics",
  "demonstrates resilience after a setback",
  "leads quietly by example",
  "brings creative angles to projects",
];

const GROWTH_BANK = [
  "could deepen revision habits before tests",
  "would benefit from showing all working in math",
  "could contribute more to large-group discussions",
  "would benefit from a steadier pace on long-form writing",
  "could broaden reading outside the syllabus",
  "could strengthen note-taking during lectures",
  "would benefit from earlier starts on longer assignments",
];

// Lightweight deterministic templating that resembles a board-style narrative comment.
function templateComment(e: ReportCardEntry): string {
  const honorific =
    e.behaviorTone === "concern" ? "" : e.termAverage >= 80 ? "an outstanding term" : e.termAverage >= 65 ? "a solid, focused term" : "a steady term";
  const first =
    e.behaviorTone === "concern"
      ? `${firstName(e.studentName)} has had an uneven term — engagement and consistency need work.`
      : `${firstName(e.studentName)} has had ${honorific}.`;
  const strengthsLine =
    e.strengths.length > 0
      ? ` ${capitalize(genderPronoun(e.studentName))} ${e.strengths[0]}, and ${e.strengths[1] ?? "applies effort consistently"}.`
      : "";
  const growthLine =
    e.growth.length > 0
      ? ` In the coming term, ${firstName(e.studentName)} ${e.growth[0]}.`
      : "";
  const attendanceLine =
    e.attendancePct < 85
      ? ` Attendance at ${e.attendancePct}% is a concern; regular presence will help consolidate learning.`
      : e.attendancePct >= 95
      ? ` Attendance has been exemplary at ${e.attendancePct}%.`
      : "";
  const closing =
    e.behaviorTone === "concern"
      ? " We will work alongside the family to support the next term."
      : e.termAverage >= 80
      ? " We look forward to the next term with confidence."
      : " A focused next term will bring further progress.";
  return `${first}${strengthsLine}${growthLine}${attendanceLine}${closing}`.replace(/\s+/g, " ").trim();
}

function firstName(full: string) {
  return full.split(" ")[0] ?? full;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function genderPronoun(name: string) {
  // mock pronoun — kept neutral by default; alternates for variety
  const seed = name.charCodeAt(0) + name.length;
  return seed % 2 === 0 ? "she" : "he";
}

const cache: Map<ID, ReportCardEntry[]> = new Map();

function buildEntriesForSection(sectionId: ID): ReportCardEntry[] {
  const section = store.sections.find((s) => s.id === sectionId);
  if (!section) return [];
  const students = store.students.filter((s) => s.sectionId === sectionId);
  return students.map((s, i) => {
    const seed = i + section.name.charCodeAt(0);
    const termAverage = Math.round(58 + chance(seed) * 38);
    const attendancePct = Math.round(82 + chance(seed * 3) * 17);
    const tone: ReportCardEntry["behaviorTone"] =
      termAverage >= 78 ? "positive" : termAverage <= 62 ? "concern" : "neutral";
    const strengths = [
      STRENGTHS_BANK[seed % STRENGTHS_BANK.length]!,
      STRENGTHS_BANK[(seed * 3) % STRENGTHS_BANK.length]!,
    ];
    const growth = [GROWTH_BANK[(seed * 5) % GROWTH_BANK.length]!];
    return {
      studentId: s.id,
      studentName: s.name,
      termAverage,
      attendancePct,
      behaviorTone: tone,
      strengths,
      growth,
      status: "blank" as const,
    };
  });
}

export async function listReportCards(sectionId: ID): Promise<ReportCardEntry[]> {
  await sleep(80);
  if (!cache.has(sectionId)) cache.set(sectionId, buildEntriesForSection(sectionId));
  return [...cache.get(sectionId)!];
}

export async function generateDraft(sectionId: ID, studentId: ID): Promise<ReportCardEntry | undefined> {
  await sleep(280); // mock AI latency
  const list = cache.get(sectionId);
  if (!list) return undefined;
  const e = list.find((x) => x.studentId === studentId);
  if (!e) return undefined;
  e.aiDraft = templateComment(e);
  e.teacherComment = e.teacherComment ?? e.aiDraft;
  e.generatedAt = new Date().toISOString();
  e.aiTokensUsed = Math.round(120 + chance(e.studentName.length) * 50);
  e.status = e.teacherComment === e.aiDraft ? "drafted" : "edited";
  return { ...e };
}

export async function generateAllDrafts(sectionId: ID): Promise<ReportCardEntry[]> {
  await sleep(680);
  const list = cache.get(sectionId);
  if (!list) return [];
  list.forEach((e) => {
    if (!e.aiDraft) {
      e.aiDraft = templateComment(e);
      e.teacherComment = e.aiDraft;
      e.generatedAt = new Date().toISOString();
      e.aiTokensUsed = Math.round(120 + chance(e.studentName.length) * 50);
      e.status = "drafted";
    }
  });
  return [...list];
}

export async function saveComment(sectionId: ID, studentId: ID, comment: string): Promise<void> {
  await sleep(120);
  const list = cache.get(sectionId);
  if (!list) return;
  const e = list.find((x) => x.studentId === studentId);
  if (!e) return;
  e.teacherComment = comment;
  e.status = comment === e.aiDraft ? "drafted" : comment.trim().length === 0 ? "blank" : "edited";
}

export async function sendToReview(sectionId: ID, studentId: ID): Promise<void> {
  await sleep(140);
  const list = cache.get(sectionId);
  if (!list) return;
  const e = list.find((x) => x.studentId === studentId);
  if (!e) return;
  e.status = "hod-review";
}

export async function releaseAll(sectionId: ID): Promise<number> {
  await sleep(280);
  const list = cache.get(sectionId);
  if (!list) return 0;
  let n = 0;
  list.forEach((e) => {
    if (e.status === "hod-review" || e.status === "edited" || e.status === "drafted") {
      e.status = "released";
      e.releasedAt = new Date().toISOString();
      n++;
    }
  });
  return n;
}

// Reading-statistics helper — used by header. Compares teacherComment vs aiDraft tokens
export function editStats(entries: ReportCardEntry[]) {
  const drafted = entries.filter((e) => e.aiDraft);
  if (drafted.length === 0) return { editedPct: 0, avgWords: 0 };
  let editedTokens = 0;
  let totalTokens = 0;
  drafted.forEach((e) => {
    const a = (e.aiDraft ?? "").split(/\s+/);
    const t = (e.teacherComment ?? "").split(/\s+/);
    const max = Math.max(a.length, t.length);
    let diff = 0;
    for (let i = 0; i < max; i++) {
      if (a[i] !== t[i]) diff++;
    }
    editedTokens += diff;
    totalTokens += max;
  });
  const editedPct = totalTokens > 0 ? Math.round((editedTokens / totalTokens) * 100) : 0;
  const avgWords = Math.round(
    drafted.reduce((s, e) => s + (e.teacherComment?.split(/\s+/).length ?? 0), 0) / drafted.length,
  );
  return { editedPct, avgWords };
}
