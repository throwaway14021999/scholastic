import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Sparkles,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  getQuiz,
  listAttemptsForStudent,
} from "@/mock/quizzes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Quiz, QuizAttempt, QuizQuestion } from "@/mock/types";
import { cn } from "@/lib/utils";

export default function StudentQuizReview() {
  const { quizId } = useParams<{ quizId: string }>();
  const [search] = useSearchParams();
  const attemptId = search.get("attempt") ?? "";
  const user = useCurrentUser();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;
    (async () => {
      const q = await getQuiz(quizId);
      const atts = await listAttemptsForStudent(quizId, user.id);
      if (cancelled) return;
      setQuiz(q ?? null);
      setAttempt(atts.find((a) => a.id === attemptId) ?? atts[atts.length - 1] ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [quizId, user.id, attemptId]);

  const pct = useMemo(() => {
    if (!attempt?.scorePoints || !attempt?.maxPoints) return null;
    return attempt.scorePoints / attempt.maxPoints;
  }, [attempt]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4" aria-busy="true">
        <div className="h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (!quiz || !attempt) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          to="/student/courses"
          className="ornament inline-flex items-center gap-1 text-sm hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Courses
        </Link>
        <EmptyState title="Attempt not found" />
      </div>
    );
  }

  const released = attempt.status === "graded";
  const correctCount = released
    ? quiz.questions.filter((q) => isExactlyCorrect(q, attempt.answers.find((a) => a.questionId === q.id)?.choiceIds ?? []))
        .length
    : 0;
  const attemptsAttempted = quiz.attemptsAllowed; // simplification

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Breadcrumb
        items={[
          { label: "Student", to: "/student" },
          { label: "Quizzes", to: "/student/quizzes" },
          { label: quiz.title, to: `/student/quizzes/${quiz.id}` },
          { label: "Review" },
        ]}
      />

      {/* Score banner */}
      <Card
        className={cn(
          released
            ? pct != null && pct >= 0.85
              ? "border-sage/40 bg-sage/5"
              : pct != null && pct >= 0.6
              ? "border-teal/30 bg-teal/5"
              : "border-amber/40 bg-amber/5"
            : "border-border",
        )}
      >
        <CardContent className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="ornament text-xs">{quiz.title}</p>
            {released ? (
              <>
                <p className="mt-1 font-display text-4xl tracking-tight tabular-nums">
                  {attempt.scorePoints}
                  <span className="ml-1 text-xl text-muted-foreground">/{attempt.maxPoints}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  <Sparkles className="mr-1 inline h-3 w-3" />
                  {correctCount} of {quiz.questions.length} questions fully correct ·{" "}
                  {pct != null ? Math.round(pct * 100) : "—"}%
                </p>
              </>
            ) : (
              <>
                <p className="mt-1 font-display text-2xl tracking-tight">Awaiting results</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your teacher will release scores once everyone has submitted. We'll show your
                  full review the moment they do.
                </p>
              </>
            )}
            <p className="mt-1 text-[11px] text-muted-foreground">
              Submitted {attempt.submittedAt ? format(new Date(attempt.submittedAt), "EEE MMM d, HH:mm") : "—"}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            {released ? <Badge variant="sage">graded</Badge> : <Badge variant="muted">awaiting</Badge>}
            <div className="flex gap-2">
              {attemptsAttempted ? (
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/student/quizzes/${quiz.id}`}>
                    <ArrowLeft className="h-3.5 w-3.5" /> Past attempts
                  </Link>
                </Button>
              ) : null}
              <Button variant="teal" size="sm" asChild>
                <Link to={`/student/quizzes/${quiz.id}`}>
                  Try again <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {released ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Score by question</CardTitle>
              <CardDescription>How many of the available points you earned for each question.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quiz.questions.map((q, i) => {
                const ans = attempt.answers.find((a) => a.questionId === q.id)?.choiceIds ?? [];
                const correct = isExactlyCorrect(q, ans);
                const partial = isPartiallyCorrect(q, ans);
                return (
                  <div key={q.id} className="grid grid-cols-[36px_1fr_140px] items-center gap-2 text-sm">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-border bg-card font-mono text-xs text-muted-foreground">
                      {i + 1}
                    </span>
                    <span className="line-clamp-1 text-muted-foreground">{q.prompt}</span>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={
                          correct
                            ? 100
                            : partial
                            ? 50
                            : 0
                        }
                      />
                      <Badge variant={correct ? "sage" : partial ? "amber" : "rose"}>
                        {correct ? "correct" : partial ? "partial" : "incorrect"}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">Walk through</CardTitle>
              <CardDescription>Your answer · correct answer · explanation (when provided).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {quiz.questions.map((q, i) => {
                const ans = attempt.answers.find((a) => a.questionId === q.id)?.choiceIds ?? [];
                const correctIds = new Set(q.correctAnswerIds ?? []);
                return (
                  <div key={q.id} className="space-y-3">
                    <div>
                      <p className="ornament text-[11px]">Question {i + 1} · {q.points} pts</p>
                      <p className="mt-1 font-display text-lg leading-snug tracking-tight">
                        {q.prompt}
                      </p>
                    </div>
                    <ul className="space-y-1.5">
                      {(q.choices ?? []).map((c) => {
                        const chose = ans.includes(c.id);
                        const isCorrect = correctIds.has(c.id);
                        const tone = isCorrect
                          ? "correct"
                          : chose
                          ? "wrong"
                          : "neutral";
                        return (
                          <li
                            key={c.id}
                            className={cn(
                              "flex items-start gap-2 rounded-md border p-2.5 text-sm",
                              tone === "correct" && "border-sage/40 bg-sage/5",
                              tone === "wrong" && "border-rose/40 bg-rose/5",
                              tone === "neutral" && "border-border bg-card",
                            )}
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "mt-0.5 grid h-4 w-4 place-items-center rounded-full",
                                tone === "correct" && "bg-sage text-white",
                                tone === "wrong" && "bg-rose text-white",
                                tone === "neutral" && "border border-input bg-card",
                              )}
                            >
                              {tone === "correct" ? (
                                <Check className="h-3 w-3" />
                              ) : tone === "wrong" ? (
                                <X className="h-3 w-3" />
                              ) : null}
                            </span>
                            <span className="flex-1">{c.label}</span>
                            <span className="text-[10px] uppercase tracking-wider">
                              {chose ? (
                                isCorrect ? (
                                  <span className="text-sage-deep">your pick · correct</span>
                                ) : (
                                  <span className="text-rose-deep">your pick</span>
                                )
                              ) : isCorrect ? (
                                <span className="text-sage-deep">correct</span>
                              ) : (
                                ""
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    {q.explanation ? (
                      <div className="rounded-md border border-border/70 bg-muted/40 p-3 text-sm">
                        <p className="ornament text-[11px]">Why</p>
                        <p className="mt-1">{q.explanation}</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="p-6">
            <EmptyState
              icon={<Award className="h-4 w-4" />}
              title="We'll show this when results land"
              description="Per-question review opens once your teacher releases scores."
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function isExactlyCorrect(q: QuizQuestion, given: string[]) {
  const correctSet = new Set(q.correctAnswerIds ?? []);
  if (given.length !== correctSet.size) return false;
  return given.every((g) => correctSet.has(g));
}

function isPartiallyCorrect(q: QuizQuestion, given: string[]) {
  const correctSet = new Set(q.correctAnswerIds ?? []);
  if (given.length === 0) return false;
  if (isExactlyCorrect(q, given)) return false;
  return given.some((g) => correctSet.has(g));
}

// Reserve future hooks
void CheckCircle2;
