import type {
  ID,
  Quiz,
  QuizAttempt,
  QuizAnswer,
  QuizAttemptStatus,
  QuizQuestion,
  QuizResultsPolicy,
  QuizStatus,
} from "./types";
import { sleep } from "./_helpers";
import { store, studentsInSection } from "./seed";

let quizCounter = store.quizzes.length;
let attemptCounter = 0;
const attempts: QuizAttempt[] = [];

// ---------- Sample quiz (rich MCQ) -------------------------------------------

function buildSampleQuiz(): Quiz | null {
  const subjects = store.subjects;
  const math = subjects.find((s) => s.code === "MATH");
  const course = store.courses.find((c) => c.subjectId === math?.id) ?? store.courses[0];
  if (!course) return null;

  const questions: QuizQuestion[] = [
    {
      id: "sq_q1",
      prompt: "What is the solution to 3x + 7 = 22?",
      kind: "single",
      points: 1,
      choices: [
        { id: "sq_q1_a", label: "x = 3" },
        { id: "sq_q1_b", label: "x = 5" },
        { id: "sq_q1_c", label: "x = 7" },
        { id: "sq_q1_d", label: "x = 15" },
      ],
      correctAnswerIds: ["sq_q1_b"],
      explanation: "Subtract 7 from both sides (3x = 15), then divide by 3 (x = 5).",
      order: 1,
    },
    {
      id: "sq_q2",
      prompt: "Which of these expressions are equivalent to (x + 3)² ?",
      kind: "multi",
      points: 2,
      choices: [
        { id: "sq_q2_a", label: "x² + 6x + 9" },
        { id: "sq_q2_b", label: "x² + 9" },
        { id: "sq_q2_c", label: "(x + 3)(x + 3)" },
        { id: "sq_q2_d", label: "x² + 3x + 9" },
      ],
      correctAnswerIds: ["sq_q2_a", "sq_q2_c"],
      explanation:
        "FOIL gives x² + 6x + 9. The factored form (x + 3)(x + 3) is identical to the squared form.",
      order: 2,
    },
    {
      id: "sq_q3",
      prompt: "If f(x) = 2x − 5, what is f(4)?",
      kind: "single",
      points: 1,
      choices: [
        { id: "sq_q3_a", label: "−3" },
        { id: "sq_q3_b", label: "3" },
        { id: "sq_q3_c", label: "8" },
        { id: "sq_q3_d", label: "13" },
      ],
      correctAnswerIds: ["sq_q3_b"],
      explanation: "f(4) = 2(4) − 5 = 8 − 5 = 3.",
      order: 3,
    },
    {
      id: "sq_q4",
      prompt: "Which is the quadratic formula?",
      kind: "single",
      points: 1,
      choices: [
        { id: "sq_q4_a", label: "x = (−b ± √(b² − 4ac)) / 2a" },
        { id: "sq_q4_b", label: "x = (b ± √(4ac − b²)) / 2a" },
        { id: "sq_q4_c", label: "x = (−b ± √(b² + 4ac)) / 2a" },
        { id: "sq_q4_d", label: "x = (b ± √(b² − 4ac)) / a" },
      ],
      correctAnswerIds: ["sq_q4_a"],
      order: 4,
    },
    {
      id: "sq_q5",
      prompt: "Which numbers are solutions to x² − 9 = 0?",
      kind: "multi",
      points: 2,
      choices: [
        { id: "sq_q5_a", label: "3" },
        { id: "sq_q5_b", label: "−3" },
        { id: "sq_q5_c", label: "9" },
        { id: "sq_q5_d", label: "−9" },
      ],
      correctAnswerIds: ["sq_q5_a", "sq_q5_b"],
      explanation: "x² = 9 means x = ±3. Both signs work.",
      order: 5,
    },
    {
      id: "sq_q6",
      prompt: "The slope of the line through (1, 2) and (4, 11) is:",
      kind: "single",
      points: 1,
      choices: [
        { id: "sq_q6_a", label: "1/3" },
        { id: "sq_q6_b", label: "3" },
        { id: "sq_q6_c", label: "9" },
        { id: "sq_q6_d", label: "13" },
      ],
      correctAnswerIds: ["sq_q6_b"],
      explanation: "slope = (11 − 2) / (4 − 1) = 9 / 3 = 3.",
      order: 6,
    },
    {
      id: "sq_q7",
      prompt: "Which of the following are linear equations?",
      kind: "multi",
      points: 2,
      choices: [
        { id: "sq_q7_a", label: "y = 2x + 1" },
        { id: "sq_q7_b", label: "y = x²" },
        { id: "sq_q7_c", label: "3x + 4y = 12" },
        { id: "sq_q7_d", label: "y = 1/x" },
      ],
      correctAnswerIds: ["sq_q7_a", "sq_q7_c"],
      order: 7,
    },
    {
      id: "sq_q8",
      prompt: "If 2x = 14, then 4x equals:",
      kind: "single",
      points: 1,
      choices: [
        { id: "sq_q8_a", label: "7" },
        { id: "sq_q8_b", label: "14" },
        { id: "sq_q8_c", label: "28" },
        { id: "sq_q8_d", label: "56" },
      ],
      correctAnswerIds: ["sq_q8_c"],
      explanation: "If x = 7, then 4x = 28.",
      order: 8,
    },
  ];

  const sectionId = course.sectionIds[0];
  quizCounter++;
  const quiz: Quiz = {
    id: "qz_sample",
    title: "Algebra basics — check-in",
    description:
      "A short MCQ to surface where you are with linear equations, factoring, and slope. Take it once; we'll show your score immediately.",
    courseId: course.id,
    sectionId,
    durationMinutes: 15,
    questionIds: questions.map((q) => q.id),
    questions,
    attemptsAllowed: 2,
    attemptsPolicy: "best",
    resultsPolicy: "immediate",
    status: "published",
    shuffleQuestions: false,
    shuffleChoices: true,
    honorPledge:
      "I confirm this work is my own and I will not share questions with classmates until the quiz closes.",
    scheduledFor: new Date(Date.now() - 86_400_000).toISOString(),
    closesAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
  };
  return quiz;
}

// Replace the first quiz with the sample one (or add it)
const sample = buildSampleQuiz();
if (sample) {
  const i = store.quizzes.findIndex((q) => q.id === sample.id);
  if (i >= 0) store.quizzes[i] = sample;
  else store.quizzes.unshift(sample);
}

// ---------- API --------------------------------------------------------------

export async function listQuizzesForCourse(courseId: ID): Promise<Quiz[]> {
  await sleep(80);
  return store.quizzes.filter((q) => q.courseId === courseId);
}

export async function listQuizzes(): Promise<Quiz[]> {
  await sleep(80);
  return [...store.quizzes];
}

export async function getQuiz(id: ID): Promise<Quiz | undefined> {
  await sleep(60);
  return store.quizzes.find((q) => q.id === id);
}

export async function createQuiz(input: Omit<Quiz, "id">): Promise<Quiz> {
  await sleep(180);
  quizCounter++;
  const id = `qz_${quizCounter.toString().padStart(3, "0")}`;
  const quiz: Quiz = { id, ...input };
  store.quizzes.unshift(quiz);
  return quiz;
}

export async function updateQuiz(id: ID, patch: Partial<Omit<Quiz, "id">>): Promise<Quiz | undefined> {
  await sleep(120);
  const i = store.quizzes.findIndex((q) => q.id === id);
  if (i < 0) return undefined;
  store.quizzes[i] = { ...store.quizzes[i]!, ...patch };
  return store.quizzes[i];
}

export async function deleteQuiz(id: ID): Promise<void> {
  await sleep(120);
  const i = store.quizzes.findIndex((q) => q.id === id);
  if (i >= 0) store.quizzes.splice(i, 1);
}

export async function publishQuiz(id: ID, status: QuizStatus = "published"): Promise<Quiz | undefined> {
  return updateQuiz(id, { status });
}

// ---------- Attempts ---------------------------------------------------------

export async function listAttemptsForQuiz(quizId: ID): Promise<QuizAttempt[]> {
  await sleep(80);
  return attempts.filter((a) => a.quizId === quizId);
}

export async function listAttemptsForStudent(quizId: ID, studentId: ID): Promise<QuizAttempt[]> {
  await sleep(60);
  return attempts.filter((a) => a.quizId === quizId && a.studentId === studentId);
}

export async function startAttempt(quizId: ID, studentId: ID): Promise<QuizAttempt> {
  await sleep(140);
  const quiz = store.quizzes.find((q) => q.id === quizId);
  if (!quiz) throw new Error("Quiz not found");
  // Check attempts allowed
  const prior = attempts.filter((a) => a.quizId === quizId && a.studentId === studentId);
  if (prior.length >= quiz.attemptsAllowed) {
    throw new Error("No attempts left");
  }
  attemptCounter++;
  const id = `att_${attemptCounter.toString().padStart(4, "0")}`;
  // Look up student accommodations for extended time
  const student = store.students.find((s) => s.id === studentId);
  const hasExtended = !!student?.accommodations.some((a) => a.toLowerCase().includes("extended"));
  const multiplier = hasExtended ? 1.5 : 1;
  const durationMs = quiz.durationMinutes * 60_000 * multiplier;
  const startedAt = new Date().toISOString();
  const expiresAt = new Date(Date.now() + durationMs).toISOString();
  const attempt: QuizAttempt = {
    id,
    quizId,
    studentId,
    startedAt,
    expiresAt,
    answers: [],
    status: "in-progress",
    maxPoints: quiz.questions.reduce((s, q) => s + q.points, 0),
    navAwayCount: 0,
  };
  attempts.push(attempt);
  return attempt;
}

export async function saveAnswer(attemptId: ID, answer: QuizAnswer): Promise<void> {
  await sleep(40);
  const att = attempts.find((a) => a.id === attemptId);
  if (!att) return;
  const i = att.answers.findIndex((x) => x.questionId === answer.questionId);
  if (i >= 0) att.answers[i] = answer;
  else att.answers.push(answer);
}

export async function recordNavAway(attemptId: ID): Promise<void> {
  await sleep(20);
  const att = attempts.find((a) => a.id === attemptId);
  if (!att) return;
  att.navAwayCount = (att.navAwayCount ?? 0) + 1;
}

export async function submitAttempt(attemptId: ID): Promise<QuizAttempt | undefined> {
  await sleep(160);
  const att = attempts.find((a) => a.id === attemptId);
  if (!att) return undefined;
  const quiz = store.quizzes.find((q) => q.id === att.quizId);
  if (!quiz) return undefined;
  // Auto-grade MCQ
  let earned = 0;
  for (const q of quiz.questions) {
    const answer = att.answers.find((x) => x.questionId === q.id);
    if (!answer) continue;
    const correctSet = new Set(q.correctAnswerIds ?? []);
    const givenSet = new Set(answer.choiceIds);
    if (q.kind === "single") {
      // Exact match on the single correct choice
      const onlyCorrect =
        givenSet.size === 1 &&
        [...givenSet][0] !== undefined &&
        correctSet.has([...givenSet][0]!);
      if (onlyCorrect) earned += q.points;
    } else if (q.kind === "multi") {
      // Partial credit: (correct selected − incorrect selected) / correct count, clamped 0..1
      const correctSelected = [...givenSet].filter((id) => correctSet.has(id)).length;
      const incorrectSelected = [...givenSet].filter((id) => !correctSet.has(id)).length;
      const ratio = Math.max(
        0,
        (correctSelected - incorrectSelected) / Math.max(1, correctSet.size),
      );
      earned += Math.round(q.points * ratio * 10) / 10;
    }
  }
  att.scorePoints = earned;
  att.submittedAt = new Date().toISOString();
  att.status =
    quiz.resultsPolicy === "immediate" || quiz.resultsPolicy === undefined
      ? "graded"
      : "submitted";
  return att;
}

export async function overrideScore(
  attemptId: ID,
  newScore: number,
  reason: string,
): Promise<void> {
  await sleep(140);
  const att = attempts.find((a) => a.id === attemptId);
  if (!att) return;
  att.overrideScore = newScore;
  att.overrideReason = reason;
  att.scorePoints = newScore;
  att.status = "graded";
}

export async function releaseResults(quizId: ID, policy: QuizResultsPolicy): Promise<void> {
  await sleep(140);
  await updateQuiz(quizId, { resultsPolicy: policy });
  if (policy === "immediate" || policy === "teacher-released") {
    for (const a of attempts.filter((x) => x.quizId === quizId && x.status === "submitted")) {
      a.status = "graded";
    }
  }
}

// Item analysis for teacher analytics
export function itemAnalysisFor(quizId: ID) {
  const quiz = store.quizzes.find((q) => q.id === quizId);
  if (!quiz) return [];
  const submitted = attempts.filter((a) => a.quizId === quizId && a.status !== "in-progress");
  return quiz.questions.map((q) => {
    const correctSet = new Set(q.correctAnswerIds ?? []);
    let n = 0;
    let correct = 0;
    const choiceCounts: Record<string, number> = {};
    for (const att of submitted) {
      const ans = att.answers.find((x) => x.questionId === q.id);
      if (!ans) continue;
      n++;
      for (const cid of ans.choiceIds) {
        choiceCounts[cid] = (choiceCounts[cid] ?? 0) + 1;
      }
      const ok =
        ans.choiceIds.length === correctSet.size &&
        ans.choiceIds.every((c) => correctSet.has(c));
      if (ok) correct++;
    }
    return {
      question: q,
      n,
      correct,
      pctCorrect: n > 0 ? correct / n : 0,
      choiceCounts,
    };
  });
}

// Test seed: drop in a few fake attempts so analytics & student review look real
function seedFakeAttempts() {
  if (!sample) return;
  const sec = sample.sectionId ? studentsInSection(sample.sectionId) : store.students.slice(0, 15);
  for (let i = 0; i < Math.min(12, sec.length); i++) {
    const s = sec[i]!;
    attemptCounter++;
    const startedAt = new Date(Date.now() - (i + 1) * 60 * 60_000).toISOString();
    const submittedAt = new Date(Date.now() - (i + 1) * 60 * 60_000 + 9 * 60_000).toISOString();
    const expiresAt = new Date(Date.now() - (i + 1) * 60 * 60_000 + 15 * 60_000).toISOString();
    // Generate answers with varying accuracy
    const answers: QuizAnswer[] = sample.questions.map((q, qi) => {
      const correct = q.correctAnswerIds ?? [];
      const seed = (s.id.length + qi) * 7;
      const accurate = (seed * 13 + i * 3) % 100 < 70;
      let choiceIds: string[] = [];
      if (q.kind === "single") {
        if (accurate) {
          choiceIds = [correct[0]!];
        } else {
          const wrong = (q.choices ?? []).find((c) => !correct.includes(c.id));
          if (wrong) choiceIds = [wrong.id];
        }
      } else {
        // multi: include some correct + maybe a wrong
        if (accurate) choiceIds = [...correct];
        else {
          const half = Math.floor(correct.length / 2);
          choiceIds = correct.slice(0, half);
          const wrong = (q.choices ?? []).find((c) => !correct.includes(c.id));
          if (wrong) choiceIds.push(wrong.id);
        }
      }
      return { questionId: q.id, choiceIds };
    });
    const att: QuizAttempt = {
      id: `att_${attemptCounter.toString().padStart(4, "0")}`,
      quizId: sample.id,
      studentId: s.id,
      startedAt,
      submittedAt,
      expiresAt,
      answers,
      maxPoints: sample.questions.reduce((acc, q) => acc + q.points, 0),
      status: "graded",
      navAwayCount: i % 5 === 0 ? 1 : 0,
    };
    // Auto-grade
    let earned = 0;
    for (const q of sample.questions) {
      const a = att.answers.find((x) => x.questionId === q.id)!;
      const correctSet = new Set(q.correctAnswerIds ?? []);
      const givenSet = new Set(a.choiceIds);
      if (q.kind === "single") {
        const ok = givenSet.size === 1 && correctSet.has([...givenSet][0]!);
        if (ok) earned += q.points;
      } else {
        const corr = [...givenSet].filter((x) => correctSet.has(x)).length;
        const incorr = [...givenSet].filter((x) => !correctSet.has(x)).length;
        const ratio = Math.max(0, (corr - incorr) / Math.max(1, correctSet.size));
        earned += Math.round(q.points * ratio * 10) / 10;
      }
    }
    att.scorePoints = earned;
    attempts.push(att);
  }
}

seedFakeAttempts();

void Promise.resolve();
export type { QuizAttemptStatus };
