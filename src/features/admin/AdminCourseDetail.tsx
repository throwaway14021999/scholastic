import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  PlayCircle,
  Users,
  Video,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { store, sectionById, subjectById, teacherById, studentsInSection } from "@/mock/seed";
import { initials } from "@/lib/utils";

export default function AdminCourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();
  const course = useMemo(
    () => store.courses.find((c) => c.id === courseId),
    [courseId],
  );

  const subject = course ? subjectById(course.subjectId) : undefined;
  const teacher = course ? teacherById(course.teacherId) : undefined;

  const enrolled = useMemo(() => {
    if (!course) return [] as ReturnType<typeof studentsInSection>;
    return course.sectionIds.flatMap((sid) => studentsInSection(sid));
  }, [course]);

  const courseAssignments = useMemo(() => {
    if (!courseId) return [];
    return store.assignments.filter((a) => a.courseId === courseId);
  }, [courseId]);

  const courseGrades = useMemo(() => {
    const aIds = new Set(courseAssignments.map((a) => a.id));
    return store.grades.filter((g) => g.assignmentId && aIds.has(g.assignmentId));
  }, [courseAssignments]);

  const stats = useMemo(() => {
    const earned = courseGrades.reduce((s, g) => s + g.scorePoints, 0);
    const max = courseGrades.reduce((s, g) => s + g.maxPoints, 0) || 1;
    const avg = courseGrades.length ? earned / max : null;
    const lessons = course ? store.lessons.filter((l) => l.courseId === course.id) : [];
    const completed = lessons.filter((l) => l.isCompleted).length;
    const completion = lessons.length ? completed / lessons.length : 0;
    const onTrack = courseGrades.length
      ? new Set(
          courseGrades
            .filter((g) => g.scorePoints / g.maxPoints >= 0.6)
            .map((g) => g.studentId),
        ).size
      : 0;
    return { avg, completion, lessonsCount: lessons.length, completed, onTrack };
  }, [course, courseGrades]);

  const sessionsForCourse = useMemo(() => {
    if (!course) return [];
    return store.classSessions
      .filter(
        (s) =>
          s.subjectId === course.subjectId &&
          course.sectionIds.includes(s.sectionId),
      )
      .slice(0, 6);
  }, [course]);

  if (!course) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/admin/courses">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <EmptyState title="Course not found" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Admin", to: "/admin" },
          { label: "Courses", to: "/admin/courses" },
          { label: course.title },
        ]}
      />

      <header
        className="rounded-xl border border-border/70 p-5 sm:p-6"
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
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-[15px]">
              {course.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {teacher ? (
                <Badge variant="muted">
                  <Avatar className="-ml-0.5 h-4 w-4">
                    <AvatarFallback
                      className="text-[8px]"
                      style={{ backgroundColor: teacher.avatarColor }}
                    >
                      {initials(teacher.name)}
                    </AvatarFallback>
                  </Avatar>
                  {teacher.name}
                </Badge>
              ) : null}
              {course.sectionIds.map((sid) => (
                <Badge key={sid} variant="muted">
                  {sectionById(sid)?.name}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-3.5 w-3.5" /> Compliance pack
            </Button>
            <Button variant="teal" size="sm" asChild>
              <Link to={`/teacher/courses/${course.id}`}>
                Open as teacher <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Enrolled"
          value={enrolled.length}
          icon={<Users className="h-4 w-4" />}
          hint={`${course.sectionIds.length} section${course.sectionIds.length === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Class average"
          value={stats.avg != null ? `${Math.round(stats.avg * 100)}%` : "—"}
          trend={
            stats.avg != null
              ? {
                  value:
                    stats.avg >= 0.85 ? "strong" : stats.avg >= 0.6 ? "steady" : "watch",
                  tone:
                    stats.avg >= 0.85 ? "sage" : stats.avg >= 0.6 ? "muted" : "amber",
                }
              : undefined
          }
        />
        <StatCard
          label="Completion"
          value={`${Math.round(stats.completion * 100)}%`}
          hint={`${stats.completed}/${stats.lessonsCount} lessons`}
        />
        <StatCard
          label="Assignments live"
          value={courseAssignments.length}
          trend={{
            value: `${courseGrades.length} graded items`,
            tone: "muted",
          }}
        />
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="enrollment">Enrollment · {enrolled.length}</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          <TabsTrigger value="audit">Audit</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Course at a glance</CardTitle>
              <CardDescription>What admins ask about first.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <Row label="Subject">{subject?.name}</Row>
              <Separator />
              <Row label="Lead teacher">{teacher?.name}</Row>
              <Separator />
              <Row label="Sections">{course.sectionIds.map((sid) => sectionById(sid)?.name).join(", ")}</Row>
              <Separator />
              <Row label="Compliance">
                <Badge variant="sage">RTE-aligned</Badge>
                <Badge variant="muted" className="ml-1">CBSE</Badge>
              </Row>
              <Separator />
              <Row label="Materials">
                <Badge variant="muted">video</Badge>
                <Badge variant="muted" className="ml-1">text</Badge>
                <Badge variant="muted" className="ml-1">live</Badge>
              </Row>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">Recent sessions</CardTitle>
              <CardDescription>Tied to this subject + course sections.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {sessionsForCourse.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sessions yet.</p>
              ) : (
                sessionsForCourse.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-md border border-border/70 p-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{s.topic ?? "Lesson"}</p>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {sectionById(s.sectionId)?.name} · Room {s.room}
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {format(new Date(s.start), "MMM d HH:mm")}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="enrollment">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Student</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell">Section</TableHead>
                    <TableHead scope="col">Progress</TableHead>
                    <TableHead scope="col" className="text-right">Average</TableHead>
                    <TableHead className="w-8" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrolled.slice(0, 30).map((s, i) => {
                    const seed = s.id.length + i;
                    const progress = 25 + ((seed * 17) % 70);
                    const my = courseGrades.filter((g) => g.studentId === s.id);
                    const earned = my.reduce((acc, g) => acc + g.scorePoints, 0);
                    const max = my.reduce((acc, g) => acc + g.maxPoints, 0) || 1;
                    const pct = my.length ? earned / max : null;
                    return (
                      <TableRow key={s.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback
                                className="text-[10px]"
                                style={{ backgroundColor: s.avatarColor }}
                              >
                                {initials(s.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{s.name}</p>
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground sm:hidden">
                                {sectionById(s.sectionId)?.name}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant="muted">{sectionById(s.sectionId)?.name}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={progress} className="w-24" />
                            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                              {progress}%
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {pct != null ? (
                            <Badge variant={pct >= 0.85 ? "sage" : pct >= 0.6 ? "muted" : "rose"}>
                              {Math.round(pct * 100)}%
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" asChild>
                            <Link
                              to={`/admin/students/${s.id}`}
                              aria-label={`Open ${s.name}`}
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle as="h2" className="text-lg">Grade distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { letter: "A (90+)", count: Math.round(courseGrades.length * 0.18) },
                  { letter: "B (80–89)", count: Math.round(courseGrades.length * 0.32) },
                  { letter: "C (70–79)", count: Math.round(courseGrades.length * 0.28) },
                  { letter: "D (60–69)", count: Math.round(courseGrades.length * 0.14) },
                  { letter: "F (<60)", count: Math.round(courseGrades.length * 0.08) },
                ].map((g) => (
                  <div key={g.letter} className="grid grid-cols-[80px_1fr_40px] items-center gap-2 text-sm">
                    <span className="font-mono text-xs text-muted-foreground">{g.letter}</span>
                    <Progress value={(g.count / Math.max(1, courseGrades.length)) * 100} />
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">{g.count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle as="h2" className="text-lg flex items-center gap-2">
                  <ClipboardList className="h-4 w-4" /> Assignments overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {courseAssignments.slice(0, 6).map((a) => (
                  <div
                    key={a.id}
                    className="grid grid-cols-[1fr_auto] items-center gap-2 rounded-md border border-border/70 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {sectionById(a.sectionId)?.name} · {a.points} pts · {a.submissionCount}/{a.expectedCount}
                      </p>
                    </div>
                    <Badge
                      variant={
                        a.status === "graded"
                          ? "sage"
                          : a.status === "submitted"
                          ? "teal"
                          : "muted"
                      }
                    >
                      {a.status}
                    </Badge>
                  </div>
                ))}
                {courseAssignments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No assignments yet.</p>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="curriculum">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Curriculum</CardTitle>
              <CardDescription>
                Read-only here. Use "Open as teacher" to edit content.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {store.modules
                .filter((m) => m.courseId === course.id)
                .sort((a, b) => a.order - b.order)
                .map((m) => {
                  const ms = store.lessons.filter((l) => l.moduleId === m.id);
                  return (
                    <div key={m.id} className="rounded-md border border-border/70 p-3">
                      <p className="font-display text-sm tracking-tight">
                        <span className="font-mono text-xs text-muted-foreground">
                          {String(m.order).padStart(2, "0")} —
                        </span>{" "}
                        {m.title}
                      </p>
                      <ul className="mt-1.5 space-y-0.5">
                        {ms.map((l) => (
                          <li
                            key={l.id}
                            className="flex items-center gap-2 text-xs text-muted-foreground"
                          >
                            {l.isCompleted ? (
                              <CheckCircle2 className="h-3 w-3 text-sage-deep" />
                            ) : l.kind === "live" ? (
                              <Video className="h-3 w-3" />
                            ) : l.kind === "video" ? (
                              <PlayCircle className="h-3 w-3" />
                            ) : (
                              <BookOpen className="h-3 w-3" />
                            )}
                            {l.title} · {l.durationMinutes}m
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Audit trail</CardTitle>
              <CardDescription>
                Sensitive changes to this course — content, enrollment, grades.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  who: "Ms. Aishwarya Menon",
                  what: "Edited Module 3 — Worked examples",
                  when: "yesterday, 16:42",
                },
                {
                  who: "Dr. Priya Mehta (admin)",
                  what: "Added section 10-B to course",
                  when: "3 days ago",
                },
                {
                  who: "Ms. Aishwarya Menon",
                  what: "Adjusted grade for student s_0014 on assignment a_004",
                  when: "5 days ago",
                  flag: "grade-change",
                },
              ].map((e, i) => (
                <div
                  key={i}
                  className="grid grid-cols-1 gap-1 rounded-md border border-border/70 p-3 sm:grid-cols-[1fr_auto]"
                >
                  <div>
                    <p className="text-sm font-medium">{e.what}</p>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {e.who} · {e.when}
                    </p>
                  </div>
                  {e.flag ? <Badge variant="amber">{e.flag}</Badge> : null}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

void Calendar;
