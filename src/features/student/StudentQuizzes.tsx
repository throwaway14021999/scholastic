import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format, isAfter, formatDistanceToNow } from "date-fns";
import {
  Award,
  ChevronRight,
  Clock,
  FileText,
  Hourglass,
  PlayCircle,
  RotateCw,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { listAttemptsForStudent, listQuizzes } from "@/mock/quizzes";
import { courseById, sectionById, subjectById, store } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Quiz, QuizAttempt } from "@/mock/types";

type Tab = "available" | "completed" | "upcoming";

export default function StudentQuizzes() {
  const user = useCurrentUser();
  const student = useMemo(
    () => store.students.find((s) => s.id === user.id) ?? store.students[0]!,
    [user.id],
  );

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Record<string, QuizAttempt[]>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await listQuizzes();
      // Filter to quizzes in student's section's courses
      const myCourses = store.courses.filter((c) =>
        c.sectionIds.includes(student.sectionId),
      );
      const myCourseIds = new Set(myCourses.map((c) => c.id));
      const mine = list.filter(
        (q) =>
          myCourseIds.has(q.courseId) &&
          (!q.sectionId || q.sectionId === student.sectionId),
      );
      // Always include the sample quiz for the demo
      const sample = list.find((q) => q.id === "qz_sample");
      const merged = sample && !mine.some((m) => m.id === sample.id) ? [sample, ...mine] : mine;
      if (cancelled) return;
      setQuizzes(merged);
      const all: Record<string, QuizAttempt[]> = {};
      await Promise.all(
        merged.map(async (q) => {
          all[q.id] = await listAttemptsForStudent(q.id, user.id);
        }),
      );
      if (!cancelled) setAttempts(all);
    })();
    return () => {
      cancelled = true;
    };
  }, [student.sectionId, user.id]);

  const grouped = useMemo(() => {
    const now = new Date();
    const upcoming: Quiz[] = [];
    const available: Quiz[] = [];
    const completed: Quiz[] = [];
    for (const q of quizzes) {
      const myAttempts = attempts[q.id] ?? [];
      const noAttemptsLeft = myAttempts.length >= q.attemptsAllowed;
      const closed = q.closesAt ? isAfter(now, new Date(q.closesAt)) : false;
      const notOpenYet = q.scheduledFor ? isAfter(new Date(q.scheduledFor), now) : false;
      if (notOpenYet) upcoming.push(q);
      else if (noAttemptsLeft || closed) completed.push(q);
      else available.push(q);
    }
    return { available, completed, upcoming };
  }, [quizzes, attempts]);

  const totalAvailable = grouped.available.length;
  const totalCompleted = grouped.completed.length;
  const bestAvg = useMemo(() => {
    const allGraded = Object.values(attempts)
      .flat()
      .filter((a) => a.status === "graded" && a.scorePoints != null && a.maxPoints);
    if (allGraded.length === 0) return null;
    const scores = allGraded.map((a) => (a.scorePoints! / a.maxPoints!) * 100);
    return Math.round(scores.reduce((s, n) => s + n, 0) / scores.length);
  }, [attempts]);

  const [tab, setTab] = useState<Tab>("available");

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Quizzes"
        title="MCQ quizzes"
        description="Multiple choice. Auto-graded. Calm one-question-at-a-time interface — no panic, no proctoring."
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard label="Available" value={totalAvailable} icon={<Award className="h-4 w-4" />} />
        <StatCard label="Upcoming" value={grouped.upcoming.length} />
        <StatCard
          label="Completed"
          value={totalCompleted}
          trend={{ value: "this term", tone: "muted" }}
        />
        <StatCard
          label="Your average"
          value={bestAvg != null ? `${bestAvg}%` : "—"}
          trend={
            bestAvg != null
              ? {
                  value: bestAvg >= 85 ? "strong" : bestAvg >= 60 ? "steady" : "review",
                  tone: bestAvg >= 85 ? "sage" : bestAvg >= 60 ? "muted" : "amber",
                }
              : undefined
          }
        />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList>
          <TabsTrigger value="available">Available · {grouped.available.length}</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming · {grouped.upcoming.length}</TabsTrigger>
          <TabsTrigger value="completed">Completed · {grouped.completed.length}</TabsTrigger>
        </TabsList>

        {(["available", "upcoming", "completed"] as const).map((k) => (
          <TabsContent key={k} value={k} className="space-y-3">
            {grouped[k].length === 0 ? (
              <EmptyState
                icon={<Award className="h-4 w-4" />}
                title={
                  k === "available"
                    ? "No quizzes available right now"
                    : k === "upcoming"
                    ? "Nothing scheduled"
                    : "Nothing taken yet"
                }
                description="Quizzes from your enrolled courses appear here."
              />
            ) : (
              grouped[k].map((q) => (
                <QuizCard
                  key={q.id}
                  q={q}
                  attempts={attempts[q.id] ?? []}
                />
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function QuizCard({ q, attempts }: { q: Quiz; attempts: QuizAttempt[] }) {
  const course = courseById(q.courseId);
  const subject = course ? subjectById(course.subjectId) : undefined;
  const totalPoints = q.questions.reduce((s, x) => s + x.points, 0);
  const inProgress = attempts.find((a) => a.status === "in-progress");
  const graded = attempts.filter((a) => a.status === "graded");
  const best = graded.reduce<QuizAttempt | null>(
    (b, a) =>
      a.scorePoints != null && a.maxPoints && (!b || (a.scorePoints / a.maxPoints) > (b.scorePoints! / b.maxPoints!))
        ? a
        : b,
    null,
  );
  const attemptsLeft = q.attemptsAllowed - attempts.length;
  const scheduled = q.scheduledFor ? new Date(q.scheduledFor) : null;
  const notOpenYet = scheduled && isAfter(scheduled, new Date());

  return (
    <Card className="overflow-hidden">
      <CardContent className="grid grid-cols-1 items-center gap-4 p-4 md:grid-cols-[1.6fr_1fr_auto]">
        <div className="flex items-start gap-3">
          <div
            aria-hidden
            className="grid h-10 w-10 shrink-0 place-items-center rounded-md text-white"
            style={{ background: subject?.color ?? "hsl(178 60% 30%)" }}
          >
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-medium">{q.title}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge variant="muted">
                <FileText className="h-3 w-3" /> {q.questions.length} q · {totalPoints} pts
              </Badge>
              <Badge variant="muted">
                <Clock className="h-3 w-3" /> {q.durationMinutes} min
              </Badge>
              {subject ? <Badge variant="muted">{subject.code}</Badge> : null}
              {q.sectionId ? (
                <Badge variant="muted">{sectionById(q.sectionId)?.name}</Badge>
              ) : null}
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          {notOpenYet && scheduled ? (
            <p className="inline-flex items-center gap-1">
              <Hourglass className="h-3 w-3" /> Opens {formatDistanceToNow(scheduled, { addSuffix: true })}
            </p>
          ) : inProgress ? (
            <Badge variant="amber">Resume attempt</Badge>
          ) : graded.length > 0 ? (
            <>
              <Badge
                variant={
                  best && best.scorePoints && best.maxPoints && best.scorePoints / best.maxPoints >= 0.85
                    ? "sage"
                    : best && best.scorePoints && best.maxPoints && best.scorePoints / best.maxPoints >= 0.6
                    ? "muted"
                    : "rose"
                }
              >
                Best {best?.scorePoints}/{best?.maxPoints}
              </Badge>
              <p className="mt-1">
                {attempts.length}/{q.attemptsAllowed} attempts used ·{" "}
                {attemptsLeft > 0 ? `${attemptsLeft} left` : "no attempts left"}
              </p>
            </>
          ) : (
            <p>
              {q.attemptsAllowed} attempt{q.attemptsAllowed === 1 ? "" : "s"} ·{" "}
              {q.resultsPolicy === "immediate"
                ? "immediate results"
                : "teacher-released"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {inProgress ? (
            <Button variant="teal" size="sm" asChild>
              <Link to={`/student/quizzes/${q.id}/take?attempt=${inProgress.id}`}>
                <RotateCw className="h-3.5 w-3.5" /> Resume
              </Link>
            </Button>
          ) : attemptsLeft > 0 && !notOpenYet ? (
            <Button variant="teal" size="sm" asChild>
              <Link to={`/student/quizzes/${q.id}`}>
                <PlayCircle className="h-3.5 w-3.5" /> {attempts.length === 0 ? "Start" : "Try again"}
              </Link>
            </Button>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link to={`/student/quizzes/${q.id}`}>
                Open <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          )}
          {graded.length > 0 ? (
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/student/quizzes/${q.id}/review?attempt=${graded[graded.length - 1]!.id}`}>
                Review
              </Link>
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
