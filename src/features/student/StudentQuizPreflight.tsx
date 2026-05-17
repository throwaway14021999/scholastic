import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { format, formatDistanceToNow, isAfter } from "date-fns";
import {
  ArrowLeft,
  Award,
  CheckCheck,
  Clock,
  Hourglass,
  Info,
  Play,
  Shield,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  getQuiz,
  listAttemptsForStudent,
  startAttempt,
} from "@/mock/quizzes";
import { subjectById, store } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Quiz, QuizAttempt } from "@/mock/types";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

export default function StudentQuizPreflight() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const user = useCurrentUser();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;
    (async () => {
      const [q, a] = await Promise.all([
        getQuiz(quizId),
        listAttemptsForStudent(quizId, user.id),
      ]);
      if (cancelled) return;
      setQuiz(q ?? null);
      setAttempts(a);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [quizId, user.id]);

  const inProgress = attempts.find((a) => a.status === "in-progress");
  const submitted = attempts.filter((a) => a.status !== "in-progress");
  const attemptsLeft = quiz ? quiz.attemptsAllowed - attempts.length + (inProgress ? 1 : 0) : 0;
  const lastSubmitted = submitted[submitted.length - 1];
  const bestScore = useMemo(() => {
    if (!submitted.length) return null;
    return submitted.reduce(
      (best, a) =>
        (a.scorePoints ?? 0) > (best.scorePoints ?? 0) ? a : best,
      submitted[0]!,
    );
  }, [submitted]);

  const subject = quiz ? subjectById(store.courses.find((c) => c.id === quiz.courseId)?.subjectId ?? "") : undefined;

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4" aria-busy="true">
        <div className="h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-lg bg-muted/60" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          to="/student/courses"
          className="ornament inline-flex items-center gap-1 text-sm hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Courses
        </Link>
        <EmptyState title="Quiz not found" description="The link may have expired or the quiz was unpublished." />
      </div>
    );
  }

  const scheduled = quiz.scheduledFor ? new Date(quiz.scheduledFor) : null;
  const notYetOpen = scheduled && isAfter(scheduled, new Date());
  const closesAt = quiz.closesAt ? new Date(quiz.closesAt) : null;
  const closed = closesAt && isAfter(new Date(), closesAt);
  const noAttemptsLeft = attemptsLeft <= 0 && !inProgress;
  const cannotStart = notYetOpen || closed || noAttemptsLeft;

  const onBegin = async () => {
    if (!accepted) return;
    setStarting(true);
    try {
      if (inProgress) {
        navigate(`/student/quizzes/${quiz.id}/take?attempt=${inProgress.id}`);
        return;
      }
      const att = await startAttempt(quiz.id, user.id);
      navigate(`/student/quizzes/${quiz.id}/take?attempt=${att.id}`);
    } catch (e) {
      toast({
        title: "Couldn't start",
        description: e instanceof Error ? e.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Breadcrumb
        items={[
          { label: "Student", to: "/student" },
          { label: "Quizzes", to: "/student/quizzes" },
          { label: quiz.title },
        ]}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {subject ? <Badge variant="muted">{subject.code}</Badge> : null}
          <Badge variant="teal">Quiz</Badge>
          {inProgress ? <Badge variant="amber">Resume in progress</Badge> : null}
        </div>
        <h1 className="font-display text-3xl tracking-tight md:text-4xl">{quiz.title}</h1>
        {quiz.description ? (
          <p className="max-w-prose text-[15px] leading-relaxed text-muted-foreground">
            {quiz.description}
          </p>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Before you begin</CardTitle>
          <CardDescription>Read once; you won't need to during the quiz.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Fact
              icon={<Hourglass className="h-4 w-4 text-teal-deep" />}
              label="Time limit"
              value={`${quiz.durationMinutes} min`}
              hint="The timer starts when you tap Begin."
            />
            <Fact
              icon={<Award className="h-4 w-4 text-teal-deep" />}
              label="Questions"
              value={`${quiz.questions.length}`}
              hint={`${quiz.questions.reduce((s, q) => s + q.points, 0)} total points`}
            />
            <Fact
              icon={<CheckCheck className="h-4 w-4 text-teal-deep" />}
              label="Attempts allowed"
              value={`${quiz.attemptsAllowed}`}
              hint={`You have ${Math.max(0, attemptsLeft)} ${attemptsLeft === 1 ? "left" : "remaining"}`}
            />
            <Fact
              icon={<Sparkles className="h-4 w-4 text-teal-deep" />}
              label="Results"
              value={
                quiz.resultsPolicy === "immediate"
                  ? "Immediate"
                  : quiz.resultsPolicy === "after-all-submit"
                  ? "After all submit"
                  : "Teacher-released"
              }
              hint={
                quiz.resultsPolicy === "immediate"
                  ? "Score shown the second you submit."
                  : "Your teacher will release scores together."
              }
            />
          </div>

          <Separator />

          <div className="space-y-2 rounded-md border border-border/70 bg-muted/40 p-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-foreground" />
              <span className="font-medium text-foreground">Calm mode</span>
            </p>
            <p>
              Once you tap Begin, navigation chrome disappears and you'll see one question at a
              time. Your answers save automatically. If you close the tab, your draft waits for
              you here.
            </p>
            <p className="text-foreground">
              We don't watch your camera, don't lock your browser, and don't track tab switches as
              cheating. We expect honesty and respect your focus.
            </p>
          </div>

          {/* Honor pledge */}
          <label
            className={cn(
              "flex items-start gap-3 rounded-md border p-3 text-sm transition-colors",
              accepted ? "border-teal-deep bg-teal/5" : "border-border bg-card",
            )}
          >
            <Checkbox
              checked={accepted}
              onCheckedChange={(c) => setAccepted(!!c)}
              aria-label="Accept honor pledge"
              className="mt-0.5"
            />
            <span className="flex-1 leading-relaxed">
              {quiz.honorPledge ??
                "I confirm this work is my own and I will not share questions with classmates until the quiz closes."}
            </span>
          </label>

          {notYetOpen ? (
            <Notice
              tone="muted"
              icon={<Clock className="h-4 w-4" />}
              text={`Not open yet — opens ${formatDistanceToNow(scheduled!, { addSuffix: true })}.`}
            />
          ) : null}
          {closed ? (
            <Notice
              tone="muted"
              icon={<Info className="h-4 w-4" />}
              text="This quiz is closed. Review past attempts below if you have any."
            />
          ) : null}
          {noAttemptsLeft && !closed ? (
            <Notice
              tone="amber"
              icon={<Info className="h-4 w-4" />}
              text="No attempts left."
            />
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-muted-foreground">
              Begin disabled until the pledge is acknowledged.
            </span>
            <Button
              variant="teal"
              size="lg"
              disabled={!accepted || cannotStart || starting}
              onClick={onBegin}
            >
              <Play className="h-4 w-4" />
              {starting
                ? "Opening…"
                : inProgress
                ? "Resume attempt"
                : "Begin attempt"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {submitted.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle as="h2">Past attempts</CardTitle>
            <CardDescription>
              {bestScore && bestScore.scorePoints != null
                ? `Best so far: ${bestScore.scorePoints}/${bestScore.maxPoints} (${Math.round((bestScore.scorePoints / Math.max(1, bestScore.maxPoints ?? 1)) * 100)}%)`
                : "Awaiting results."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {submitted.map((a, i) => (
              <div
                key={a.id}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-md border border-border/70 p-3"
              >
                <div>
                  <p className="text-sm">
                    Attempt {i + 1} ·{" "}
                    <span className="font-mono text-xs text-muted-foreground">
                      {a.submittedAt ? format(new Date(a.submittedAt), "MMM d, HH:mm") : "—"}
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {a.navAwayCount ? `${a.navAwayCount} tab switch${a.navAwayCount === 1 ? "" : "es"}` : ""}
                  </p>
                </div>
                <Badge
                  variant={
                    a.status === "graded"
                      ? a.scorePoints != null &&
                        a.maxPoints != null &&
                        a.scorePoints / a.maxPoints >= 0.7
                        ? "sage"
                        : "amber"
                      : "muted"
                  }
                >
                  {a.status === "graded" && a.scorePoints != null
                    ? `${a.scorePoints}/${a.maxPoints}`
                    : "awaiting results"}
                </Badge>
                {a.status === "graded" ? (
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={`/student/quizzes/${quiz.id}/review?attempt=${a.id}`}>
                      Review
                    </Link>
                  </Button>
                ) : (
                  <span />
                )}
              </div>
            ))}
            <p className="pt-1 text-[11px] text-muted-foreground">
              Lastly recorded {lastSubmitted ? format(new Date(lastSubmitted.submittedAt ?? lastSubmitted.startedAt), "EEE MMM d HH:mm") : "—"}.
            </p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function Fact({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-md border border-border/70 bg-card p-3">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <p className="mt-1 font-display text-xl tracking-tight">{value}</p>
      {hint ? <p className="text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Notice({
  tone,
  icon,
  text,
}: {
  tone: "muted" | "amber" | "rose" | "sage";
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-md border p-3 text-sm",
        tone === "amber" && "border-amber/30 bg-amber/5 text-amber-deep",
        tone === "rose" && "border-rose/30 bg-rose/5 text-rose-deep",
        tone === "sage" && "border-sage/30 bg-sage/5 text-sage-deep",
        tone === "muted" && "border-border bg-muted/40 text-muted-foreground",
      )}
    >
      {icon}
      <span>{text}</span>
    </div>
  );
}
