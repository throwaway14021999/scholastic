import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format, isAfter } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  PlayCircle,
  Pin,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import { store, subjectById, teacherById } from "@/mock/seed";
import { SubmitAssignmentDialog } from "./SubmitAssignmentDialog";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Assignment, Lesson } from "@/mock/types";
import { cn, initials } from "@/lib/utils";

export default function StudentCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const user = useCurrentUser();
  const student = useMemo(
    () => store.students.find((s) => s.id === user.id) ?? store.students[0]!,
    [user.id],
  );

  const course = store.courses.find((c) => c.id === courseId);
  const subject = course ? subjectById(course.subjectId) : undefined;
  const teacher = course ? teacherById(course.teacherId) : undefined;

  const modules = useMemo(
    () => store.modules.filter((m) => m.courseId === courseId).sort((a, b) => a.order - b.order),
    [courseId],
  );
  const lessons = useMemo(
    () =>
      store.lessons
        .filter((l) => l.courseId === courseId)
        .sort((a, b) => a.order - b.order),
    [courseId],
  );

  // Pick the first not-completed lesson as "current"
  const defaultActiveId = useMemo(() => {
    const next = lessons.find((l) => !l.isCompleted) ?? lessons[0];
    return next?.id ?? "";
  }, [lessons]);
  const [activeLessonId, setActiveLessonId] = useState<string>(defaultActiveId);
  const activeLesson = lessons.find((l) => l.id === activeLessonId) ?? lessons[0];

  const completed = lessons.filter((l) => l.isCompleted).length;
  const progress = lessons.length > 0 ? (completed / lessons.length) * 100 : 0;

  const assignments = useMemo(
    () =>
      store.assignments.filter(
        (a) => a.courseId === courseId && a.sectionId === student.sectionId,
      ),
    [courseId, student.sectionId],
  );

  const quizzes = useMemo(
    () => store.quizzes.filter((q) => q.courseId === courseId),
    [courseId],
  );

  const myGrades = useMemo(
    () =>
      store.grades.filter(
        (g) =>
          g.studentId === student.id &&
          g.assignmentId &&
          assignments.some((a) => a.id === g.assignmentId),
      ),
    [student.id, assignments],
  );

  const [submitTarget, setSubmitTarget] = useState<Assignment | null>(null);

  if (!course) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/student/courses">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <EmptyState title="Course not found" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/student/courses"
        className="ornament inline-flex items-center gap-1 text-sm hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" /> Courses
      </Link>

      {/* Header card with hero treatment */}
      <header
        className="rounded-xl border border-border/70 p-5 sm:p-7"
        style={{
          background: `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))`,
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="ornament text-[11px] sm:text-xs">
              {subject?.code} · {course.modulesCount} modules · {course.lessonsCount} lessons
            </p>
            <h1 className="mt-1 font-display text-[26px] leading-tight tracking-tight sm:text-3xl md:text-4xl">
              {course.title}
            </h1>
            <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-muted-foreground sm:text-[15px]">
              {course.description}
            </p>
            {teacher ? (
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span
                  aria-hidden
                  className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-medium text-foreground/70"
                  style={{ background: teacher.avatarColor }}
                >
                  {initials(teacher.name)}
                </span>
                <span>
                  Taught by <span className="text-foreground">{teacher.name}</span>
                </span>
              </div>
            ) : null}
          </div>
          <div className="md:w-[260px]">
            <div className="flex items-baseline justify-between">
              <p className="ornament text-xs">Your progress</p>
              <p className="font-mono text-sm tabular-nums">
                {completed}/{lessons.length}
              </p>
            </div>
            <Progress value={progress} className="mt-1.5" />
            <p className="mt-1 text-[11px] text-muted-foreground">
              {progress >= 80
                ? "On track for the term — keep going."
                : progress >= 40
                ? "Steady. A 20-minute session a day will compound."
                : "Just getting started. Try the first lesson today."}
            </p>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {/* Player card */}
          <Card className="overflow-hidden">
            <div
              className="relative grid aspect-video place-items-center"
              style={{
                background:
                  "radial-gradient(60% 80% at 20% 0%, hsl(var(--teal)/0.25), transparent 60%), radial-gradient(70% 60% at 100% 100%, hsl(var(--ink)/0.5), hsl(var(--ink)/0.92))",
              }}
            >
              <div className="text-center">
                <PlayCircle className="mx-auto h-12 w-12 text-cream/80 sm:h-14 sm:w-14" />
                <p className="mt-3 font-display text-lg text-cream sm:text-xl">
                  {activeLesson?.title}
                </p>
                <p className="text-xs text-cream/70 sm:text-sm">
                  {activeLesson?.kind === "video"
                    ? "Video lesson"
                    : activeLesson?.kind === "live"
                    ? "Live session — joins next Friday 11:00"
                    : "Reading lesson"}
                </p>
              </div>
            </div>
            <CardContent className="space-y-3 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="teal">{activeLesson?.kind ?? "video"}</Badge>
                <span className="text-xs text-muted-foreground">
                  <Clock className="mr-1 inline h-3 w-3" /> {activeLesson?.durationMinutes} min
                </span>
                {activeLesson?.isCompleted ? (
                  <Badge variant="sage">
                    <CheckCircle2 className="h-3 w-3" /> completed
                  </Badge>
                ) : null}
              </div>
              <p className="font-display text-lg tracking-tight sm:text-xl">
                {activeLesson?.title}
              </p>
              <p className="text-sm text-muted-foreground">{activeLesson?.description}</p>
              {activeLesson && !activeLesson.isCompleted ? (
                <Progress value={(activeLesson.progress ?? 0) * 100} />
              ) : null}
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="teal">
                  <PlayCircle className="h-4 w-4" />
                  {activeLesson?.isCompleted ? "Watch again" : "Continue"}
                </Button>
                <Button variant="outline">
                  <CheckCircle2 className="h-4 w-4" /> Mark complete
                </Button>
                <Button variant="ghost" size="sm">
                  <Pin className="h-3.5 w-3.5" /> Bookmark
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tabs: Lessons (mobile) · Assignments · Quizzes · Grades · Resources · Discussion */}
          <Tabs defaultValue="assignments">
            <TabsList className="w-full overflow-x-auto">
              <TabsTrigger value="lessons" className="lg:hidden">
                Lessons
              </TabsTrigger>
              <TabsTrigger value="assignments">
                Assignments · {assignments.length}
              </TabsTrigger>
              <TabsTrigger value="quizzes">Quizzes · {quizzes.length}</TabsTrigger>
              <TabsTrigger value="grades">Grades</TabsTrigger>
              <TabsTrigger value="resources">Resources</TabsTrigger>
              <TabsTrigger value="discussion">Discussion</TabsTrigger>
            </TabsList>

            <TabsContent value="lessons">
              <ModuleList
                modules={modules}
                lessons={lessons}
                activeLessonId={activeLessonId}
                onPick={setActiveLessonId}
              />
            </TabsContent>

            <TabsContent value="assignments" className="space-y-3">
              {assignments.length === 0 ? (
                <EmptyState title="No assignments yet" />
              ) : (
                assignments.map((a) => (
                  <AssignmentRow
                    key={a.id}
                    a={a}
                    onSubmit={() => setSubmitTarget(a)}
                  />
                ))
              )}
            </TabsContent>

            <TabsContent value="quizzes" className="space-y-3">
              {quizzes.length === 0 ? (
                <EmptyState title="No quizzes scheduled" />
              ) : (
                quizzes.map((q) => (
                  <Card key={q.id}>
                    <CardContent className="grid grid-cols-1 items-start gap-3 p-4 md:grid-cols-[1fr_auto] md:items-center">
                      <div>
                        <p className="text-sm font-medium">{q.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {q.questionIds.length} questions · {q.durationMinutes} min · {q.attemptsAllowed} attempt
                          {q.attemptsAllowed === 1 ? "" : "s"}
                          {q.scheduledFor ? (
                            <>
                              {" · "}
                              {isAfter(new Date(q.scheduledFor), new Date())
                                ? `scheduled for ${format(new Date(q.scheduledFor), "MMM d, HH:mm")}`
                                : "available now"}
                            </>
                          ) : null}
                        </p>
                      </div>
                      <div className="flex gap-2 md:justify-end">
                        <Button variant="outline" size="sm">
                          Preview
                        </Button>
                        <Button
                          variant="teal"
                          size="sm"
                          disabled={!!q.scheduledFor && isAfter(new Date(q.scheduledFor), new Date())}
                        >
                          Start quiz
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="grades" className="space-y-4">
              <CourseGradeSummary grades={myGrades} assignmentCount={assignments.length} />
              <Card>
                <CardContent className="p-0">
                  <ul className="divide-y divide-border/60">
                    {myGrades.length === 0 ? (
                      <li className="p-4 text-sm text-muted-foreground">
                        Nothing graded yet for this course.
                      </li>
                    ) : (
                      myGrades.map((g) => {
                        const a = assignments.find((x) => x.id === g.assignmentId);
                        const pct = g.scorePoints / g.maxPoints;
                        return (
                          <li
                            key={`${g.studentId}-${g.assignmentId}`}
                            className="grid grid-cols-[1fr_auto] items-center gap-3 p-4"
                          >
                            <div>
                              <p className="text-sm font-medium">{a?.title ?? "Assignment"}</p>
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                Graded {format(new Date(g.gradedAt), "MMM d")}
                                {g.comment ? ` · "${g.comment}"` : ""}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono tabular-nums text-sm">
                                {g.scorePoints}/{g.maxPoints}
                              </span>
                              <Badge variant={pct >= 0.85 ? "sage" : pct >= 0.6 ? "muted" : "rose"}>
                                {g.letter ?? `${Math.round(pct * 100)}%`}
                              </Badge>
                            </div>
                          </li>
                        );
                      })
                    )}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="resources">
              <Card>
                <CardContent className="space-y-2 p-4">
                  {[
                    { name: "Worksheet 2.1 — Practice problems", kind: "PDF" },
                    { name: "Cheatsheet — Common identities", kind: "PDF" },
                    { name: "Recommended review playlist", kind: "External" },
                    { name: "Slide deck — Unit 2", kind: "PPTX" },
                  ].map((r) => (
                    <div
                      key={r.name}
                      className="flex items-center justify-between rounded-md border border-border/70 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{r.name}</span>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="h-3.5 w-3.5" /> {r.kind}
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="discussion">
              <Card>
                <CardContent className="space-y-3 p-5">
                  <div className="space-y-2">
                    <p className="ornament text-[11px]">Pinned by teacher</p>
                    <div className="rounded-md border border-border/70 bg-card p-3">
                      <p className="text-sm font-medium">
                        Q: Why do extraneous roots appear after squaring both sides?
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Ms. Aishwarya · 3 days ago · 12 replies
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="ornament text-[11px]">Class thread</p>
                    <div className="rounded-md border border-border/70 p-3">
                      <p className="text-sm">
                        I'm stuck on Practice set 3 — is there a shortcut for problem 7?
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">Aanya · 2h ago · 3 replies</p>
                    </div>
                    <div className="rounded-md border border-border/70 p-3">
                      <p className="text-sm">
                        Recording link for yesterday's class please?
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">Vivaan · 1h ago · 1 reply</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full">
                    Start a new thread
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right sidebar — visible on lg+ */}
        <aside className="hidden space-y-3 lg:block">
          <p className="ornament text-[11px]">Modules</p>
          <ModuleList
            modules={modules}
            lessons={lessons}
            activeLessonId={activeLessonId}
            onPick={setActiveLessonId}
            compact
          />
          <Card>
            <CardContent className="space-y-2 p-4">
              <p className="ornament text-[11px]">
                <Sparkles className="mr-1 inline h-3 w-3" /> Tip
              </p>
              <p className="text-sm">
                You learn fastest with one short session every day, not one long one on the weekend.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <SubmitAssignmentDialog
        assignment={submitTarget}
        open={!!submitTarget}
        onOpenChange={(o) => !o && setSubmitTarget(null)}
      />
    </div>
  );
}

function ModuleList({
  modules,
  lessons,
  activeLessonId,
  onPick,
  compact = false,
}: {
  modules: typeof store.modules;
  lessons: Lesson[];
  activeLessonId: string;
  onPick: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <div className="space-y-3">
      {modules.map((m) => {
        const ms = lessons.filter((l) => l.moduleId === m.id).sort((a, b) => a.order - b.order);
        const done = ms.filter((l) => l.isCompleted).length;
        return (
          <Card key={m.id}>
            <CardContent className={cn("p-3", compact ? "p-3" : "sm:p-4")}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-display text-sm tracking-tight">
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(m.order).padStart(2, "0")} —
                  </span>{" "}
                  {m.title}
                </p>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  {done}/{ms.length}
                </span>
              </div>
              <ul className="mt-2 space-y-1">
                {ms.map((l) => {
                  const active = l.id === activeLessonId;
                  const isDone = l.isCompleted;
                  return (
                    <li key={l.id}>
                      <button
                        onClick={() => onPick(l.id)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active ? "bg-muted/60 text-foreground" : "hover:bg-muted/30 text-muted-foreground",
                        )}
                        aria-current={active ? "true" : undefined}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sage-deep" />
                        ) : l.kind === "live" ? (
                          <Video className="h-3.5 w-3.5 shrink-0 text-teal-deep" />
                        ) : l.kind === "video" ? (
                          <PlayCircle className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="flex-1 truncate">{l.title}</span>
                        <span className="text-[10px] text-muted-foreground/80">{l.durationMinutes}m</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function AssignmentRow({ a, onSubmit }: { a: Assignment; onSubmit: () => void }) {
  const due = new Date(a.dueAt);
  const isLate = isAfter(new Date(), due) && a.status === "open";
  const submitted = a.status === "submitted" || a.status === "graded";
  return (
    <Card>
      <CardContent className="grid grid-cols-1 items-start gap-3 p-4 md:grid-cols-[1.4fr_1fr_auto] md:items-center">
        <div>
          <p className="text-sm font-medium">{a.title}</p>
          <p className="text-xs text-muted-foreground">
            {a.points} pts · due {format(due, "EEE MMM d, HH:mm")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {a.status === "graded" ? (
            <Badge variant="sage">graded</Badge>
          ) : submitted ? (
            <Badge variant="teal">submitted</Badge>
          ) : isLate ? (
            <Badge variant="amber">late — penalty applies</Badge>
          ) : (
            <Badge variant="muted">open</Badge>
          )}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="outline" size="sm">
            View brief
          </Button>
          {submitted ? null : (
            <Button variant="teal" size="sm" onClick={onSubmit}>
              <Upload className="h-3.5 w-3.5" /> Submit
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function CourseGradeSummary({
  grades,
  assignmentCount,
}: {
  grades: ReturnType<typeof store.grades.filter>;
  assignmentCount: number;
}) {
  const earned = grades.reduce((s, g) => s + g.scorePoints, 0);
  const max = grades.reduce((s, g) => s + g.maxPoints, 0) || 1;
  const pct = earned / max;
  const letter = pct >= 0.9 ? "A" : pct >= 0.8 ? "B" : pct >= 0.7 ? "C" : pct >= 0.6 ? "D" : "F";

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <StatCard
        label="Course average"
        value={grades.length ? `${Math.round(pct * 100)}%` : "—"}
        trend={
          grades.length
            ? { value: `Letter: ${letter}`, tone: pct >= 0.8 ? "sage" : pct >= 0.6 ? "muted" : "rose" }
            : undefined
        }
      />
      <StatCard
        label="Graded items"
        value={grades.length}
        hint={`of ${assignmentCount} assignment${assignmentCount === 1 ? "" : "s"}`}
      />
      <StatCard
        label="Best & worst"
        value={
          grades.length === 0
            ? "—"
            : `${Math.round(
                Math.max(...grades.map((g) => g.scorePoints / g.maxPoints)) * 100,
              )} / ${Math.round(
                Math.min(...grades.map((g) => g.scorePoints / g.maxPoints)) * 100,
              )}%`
        }
        hint="The shape of the term"
      />
    </div>
  );
}

// Tiny breadcrumb helper not used — placeholder for future structured navigation
void ArrowRight;
