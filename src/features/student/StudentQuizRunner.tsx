import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCheck,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  getQuiz,
  listAttemptsForStudent,
  recordNavAway,
  saveAnswer,
  submitAttempt,
} from "@/mock/quizzes";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Quiz, QuizAttempt, QuizQuestion } from "@/mock/types";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

type LocalAnswers = Record<string, string[]>;

export default function StudentQuizRunner() {
  const { quizId } = useParams<{ quizId: string }>();
  const [search] = useSearchParams();
  const attemptId = search.get("attempt") ?? "";
  const navigate = useNavigate();
  const user = useCurrentUser();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [answers, setAnswers] = useState<LocalAnswers>({});
  const [idx, setIdx] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Load quiz + attempt
  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;
    (async () => {
      const q = await getQuiz(quizId);
      const atts = await listAttemptsForStudent(quizId, user.id);
      const att = atts.find((a) => a.id === attemptId) ?? atts.find((a) => a.status === "in-progress");
      if (cancelled) return;
      setQuiz(q ?? null);
      setAttempt(att ?? null);
      // Hydrate local answers
      const hydrated: LocalAnswers = {};
      for (const a of att?.answers ?? []) hydrated[a.questionId] = [...a.choiceIds];
      setAnswers(hydrated);
    })();
    return () => {
      cancelled = true;
    };
  }, [quizId, user.id, attemptId]);

  // Timer
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const expires = attempt ? new Date(attempt.expiresAt).getTime() : 0;
  const msLeft = Math.max(0, expires - now);
  const minLeft = Math.floor(msLeft / 60_000);
  const secLeft = Math.floor((msLeft % 60_000) / 1000);
  const totalMs = quiz ? quiz.durationMinutes * 60_000 : 1;
  const timerPct = Math.max(0, Math.min(1, msLeft / totalMs));
  const timerTone = timerPct > 0.5 ? "sage" : timerPct > 0.2 ? "amber" : "rose";

  // Auto-submit on expiry
  const autoSubmittedRef = useRef(false);
  useEffect(() => {
    if (!attempt || !quiz) return;
    if (msLeft <= 0 && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      void doSubmit(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [msLeft, attempt, quiz]);

  // Timer milestone announcement (a11y polite)
  const lastAnnouncementRef = useRef<number | null>(null);
  const milestoneMessage = useMemo(() => {
    if (msLeft <= 0) return "Time is up. Submitting…";
    const totalSec = Math.ceil(msLeft / 1000);
    const milestones = [30 * 60, 10 * 60, 5 * 60, 60, 30, 0];
    const m = milestones.find((ms) => totalSec === ms);
    if (m == null) return "";
    if (lastAnnouncementRef.current === m) return "";
    lastAnnouncementRef.current = m;
    if (m === 0) return "Time is up.";
    if (m === 30) return "30 seconds remaining.";
    if (m === 60) return "1 minute remaining.";
    return `${m / 60} minutes remaining.`;
  }, [msLeft]);

  // Tab-blur tracking (record only — no penalty)
  useEffect(() => {
    if (!attempt) return;
    const handler = () => {
      if (document.visibilityState === "hidden") {
        void recordNavAway(attempt.id);
      }
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [attempt]);

  // Move focus to the prompt on question change
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: false });
  }, [idx]);

  // Persist answer
  const persist = useCallback(
    async (questionId: string, choiceIds: string[]) => {
      if (!attempt) return;
      setSaveState("saving");
      await saveAnswer(attempt.id, { questionId, choiceIds });
      setSaveState("saved");
      setTimeout(() => setSaveState("idle"), 1500);
    },
    [attempt],
  );

  const onPick = useCallback(
    (q: QuizQuestion, choiceId: string) => {
      setAnswers((prev) => {
        const cur = prev[q.id] ?? [];
        let next: string[];
        if (q.kind === "single") {
          next = [choiceId];
        } else {
          next = cur.includes(choiceId)
            ? cur.filter((x) => x !== choiceId)
            : [...cur, choiceId];
        }
        void persist(q.id, next);
        return { ...prev, [q.id]: next };
      });
    },
    [persist],
  );

  const doSubmit = async (auto = false) => {
    if (!attempt || !quiz) return;
    setSubmitting(true);
    try {
      const submitted = await submitAttempt(attempt.id);
      if (!submitted) throw new Error("no attempt");
      toast({
        title: auto ? "Time up — submitted" : "Submitted",
        description:
          quiz.resultsPolicy === "immediate" || !quiz.resultsPolicy
            ? `${submitted.scorePoints}/${submitted.maxPoints}`
            : "Awaiting results from the teacher.",
      });
      navigate(`/student/quizzes/${quiz.id}/review?attempt=${submitted.id}`);
    } catch {
      toast({ title: "Couldn't submit", description: "Retry in a moment.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (!quiz || !attempt) {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <EmptyState
          title="Attempt not found"
          description="Return to the quiz to start a fresh attempt."
          action={
            <Button variant="outline" asChild>
              <Link to={`/student/quizzes/${quizId ?? ""}`}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const question = quiz.questions[idx]!;
  const selection = answers[question.id] ?? [];
  const answered = quiz.questions.filter((q) => (answers[q.id] ?? []).length > 0).length;
  const last = idx === quiz.questions.length - 1;

  return (
    <div className="min-h-dvh bg-cream paper-grain">
      {/* Sticky header with progress + timer */}
      <header
        role="banner"
        className="sticky top-0 z-30 border-b border-border/70 bg-background/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            to={`/student/quizzes/${quiz.id}`}
            className="ornament inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Exit
          </Link>
          <div className="hidden flex-1 sm:block">
            <p className="font-display text-sm tracking-tight">{quiz.title}</p>
          </div>
          <div className="flex items-center gap-3 sm:ml-auto">
            <span className="text-xs font-mono tabular-nums text-muted-foreground">
              Q{idx + 1} of {quiz.questions.length}
            </span>
            <Timer tone={timerTone} min={minLeft} sec={secLeft} pct={timerPct} />
          </div>
        </div>
        {/* Progress bar */}
        <div
          className="h-1 w-full bg-muted/50"
          aria-hidden
        >
          <div
            className="h-1 bg-teal-deep transition-all"
            style={{ width: `${((idx + 1) / quiz.questions.length) * 100}%` }}
          />
        </div>
      </header>

      {/* Live regions */}
      <div role="status" aria-live="polite" className="sr-only">
        {milestoneMessage}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {saveState === "saved" ? "Saved." : ""}
      </div>

      <main
        id="quiz-main"
        className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12"
        tabIndex={-1}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted">
              {question.kind === "single" ? "Pick one" : "Pick all that apply"}
            </Badge>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {question.points} {question.points === 1 ? "point" : "points"}
            </span>
          </div>

          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-xl leading-tight tracking-tight focus:outline-none sm:text-2xl md:text-3xl"
          >
            {question.prompt}
          </h2>

          {question.kind === "single" ? (
            <RadioGroup
              value={selection[0]}
              onValueChange={(v) => onPick(question, v)}
              aria-label={`Choices for: ${question.prompt}`}
              className="mt-3"
            >
              {(question.choices ?? []).map((c) => (
                <RadioGroupItem key={c.id} value={c.id}>
                  {c.label}
                </RadioGroupItem>
              ))}
            </RadioGroup>
          ) : (
            <div role="group" aria-label={`Choices for: ${question.prompt}`} className="mt-3 space-y-1.5">
              {(question.choices ?? []).map((c) => {
                const checked = selection.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className={cn(
                      "flex items-start gap-3 rounded-md border p-3 text-sm transition-colors cursor-pointer focus-within:ring-2 focus-within:ring-ring",
                      checked
                        ? "border-teal-deep bg-teal/5"
                        : "border-border bg-card hover:bg-muted/40",
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() => onPick(question, c.id)}
                      aria-label={`Choice: ${c.label}`}
                      className="mt-0.5"
                    />
                    <span className="flex-1 leading-relaxed">{c.label}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Sticky footer */}
      <footer
        role="contentinfo"
        className="sticky bottom-0 z-30 border-t border-border/70 bg-card/95 backdrop-blur"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3 sm:px-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Prev
          </Button>
          <span className="hidden flex-1 items-center gap-2 text-xs text-muted-foreground sm:inline-flex">
            <SaveBadge state={saveState} />
            <span className="hidden md:inline">
              {answered}/{quiz.questions.length} answered
            </span>
          </span>
          {last ? (
            <Button
              variant="teal"
              onClick={() => setConfirmOpen(true)}
              className="ml-auto"
              disabled={submitting}
            >
              <CheckCheck className="h-4 w-4" /> Review & submit
            </Button>
          ) : (
            <Button
              variant="teal"
              onClick={() => setIdx((i) => Math.min(quiz.questions.length - 1, i + 1))}
              className="ml-auto"
            >
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </footer>

      {/* Submit confirmation */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit your attempt?</DialogTitle>
            <DialogDescription>
              Review your answers — you have {answered}/{quiz.questions.length} answered.
              {answered < quiz.questions.length
                ? " Unanswered questions count as zero."
                : " Looks complete."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
            {quiz.questions.map((q, i) => {
              const ans = (answers[q.id] ?? []).length > 0;
              return (
                <button
                  key={q.id}
                  onClick={() => {
                    setConfirmOpen(false);
                    setIdx(i);
                  }}
                  aria-label={`Go to question ${i + 1}, ${ans ? "answered" : "unanswered"}`}
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-md border text-sm font-mono tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    ans
                      ? "border-teal-deep bg-teal/10 text-teal-deep"
                      : "border-dashed border-border bg-card text-muted-foreground",
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-muted-foreground">
            {quiz.resultsPolicy === "immediate" || !quiz.resultsPolicy
              ? "Your score will be shown as soon as you submit."
              : "Your teacher will release scores after everyone has submitted."}
          </p>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Keep editing
            </Button>
            <Button variant="teal" onClick={() => doSubmit(false)} disabled={submitting}>
              <Check className="h-4 w-4" /> {submitting ? "Submitting…" : "Submit attempt"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {timerPct <= 0.1 && msLeft > 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-x-0 bottom-20 z-40 mx-auto w-full max-w-md px-4"
        >
          <Card className="border-rose/40 bg-rose/5">
            <CardContent className="flex items-center gap-3 p-3 text-sm">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-deep" />
              <span className="text-rose-deep">
                Less than {Math.max(1, Math.ceil(msLeft / 60_000))} minute left — finish up.
              </span>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}

function Timer({
  tone,
  min,
  sec,
  pct,
}: {
  tone: "sage" | "amber" | "rose";
  min: number;
  sec: number;
  pct: number;
}) {
  const ringColor =
    tone === "sage" ? "stroke-sage-deep" : tone === "amber" ? "stroke-amber-deep" : "stroke-rose-deep";
  const textColor =
    tone === "sage" ? "text-sage-deep" : tone === "amber" ? "text-amber-deep" : "text-rose-deep";
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 font-mono text-sm tabular-nums", textColor)}
      aria-label={`Time remaining: ${min} minutes ${sec} seconds`}
    >
      <span className="relative grid h-7 w-7 place-items-center">
        <svg viewBox="0 0 24 24" className="absolute inset-0 -rotate-90" aria-hidden>
          <circle cx="12" cy="12" r="10" className="stroke-muted" strokeWidth="2" fill="none" />
          <circle
            cx="12"
            cy="12"
            r="10"
            className={cn(ringColor, "transition-[stroke-dashoffset] duration-1000")}
            strokeWidth="2"
            fill="none"
            strokeDasharray={2 * Math.PI * 10}
            strokeDashoffset={2 * Math.PI * 10 * (1 - pct)}
          />
        </svg>
        <Clock className="h-3 w-3" />
      </span>
      <span>
        {String(min).padStart(2, "0")}:{String(sec).padStart(2, "0")}
      </span>
    </span>
  );
}

function SaveBadge({ state }: { state: "idle" | "saving" | "saved" }) {
  if (state === "saving")
    return (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" /> saving
      </span>
    );
  if (state === "saved")
    return (
      <span className="inline-flex items-center gap-1 text-sage-deep">
        <ShieldCheck className="h-3 w-3" /> saved
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground/80">
      <ShieldCheck className="h-3 w-3" /> autosave on
    </span>
  );
}
