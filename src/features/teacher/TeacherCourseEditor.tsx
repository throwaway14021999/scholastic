import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Download,
  GripVertical,
  Heart,
  Mail,
  PenLine,
  Plus,
  Sparkles,
  TrendingDown,
  Trash,
  Users,
  Video,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  addLesson,
  addModule,
  archiveCourse,
  deleteLesson,
  deleteModule,
  getCourse,
  listLessons,
  listModules,
  updateCourse,
  updateLesson,
  updateModule,
} from "@/mock/courses";
import { sectionById, store, studentsInSection, subjectById } from "@/mock/seed";
import type { Course, Lesson, LessonKind, Module, Student } from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { AssignmentComposer } from "./AssignmentComposer";

export default function TeacherCourseEditor() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [moduleEditor, setModuleEditor] = useState<{ open: boolean; id?: string }>({ open: false });
  const [lessonEditor, setLessonEditor] = useState<{
    open: boolean;
    moduleId?: string;
    lesson?: Lesson;
  }>({ open: false });
  const [meta, setMeta] = useState({ title: "", description: "" });
  const [assignmentComposerOpen, setAssignmentComposerOpen] = useState(false);

  const enrolledStudents = useMemo(() => {
    if (!course) return [] as Student[];
    return course.sectionIds.flatMap((sid) => studentsInSection(sid));
  }, [course]);

  const courseAssignments = useMemo(() => {
    if (!courseId) return [];
    return store.assignments.filter((a) => a.courseId === courseId);
  }, [courseId]);

  const courseGrades = useMemo(() => {
    if (!courseAssignments.length) return [];
    const aIds = new Set(courseAssignments.map((a) => a.id));
    return store.grades.filter((g) => g.assignmentId && aIds.has(g.assignmentId));
  }, [courseAssignments]);

  const refresh = useCallback(async () => {
    if (!courseId) return;
    const [c, m, l] = await Promise.all([
      getCourse(courseId),
      listModules(courseId),
      listLessons(courseId),
    ]);
    if (c) {
      setCourse(c);
      setMeta({ title: c.title, description: c.description });
    }
    setModules(m);
    setLessons(l);
  }, [courseId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onSaveMeta = async () => {
    if (!course) return;
    await updateCourse(course.id, { title: meta.title, description: meta.description });
    toast({ title: "Saved" });
    refresh();
  };

  const onArchive = async () => {
    if (!course) return;
    if (!confirm("Archive this course? Students will lose access immediately.")) return;
    await archiveCourse(course.id);
    toast({ title: "Course archived" });
  };

  if (!course) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/teacher/courses">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <EmptyState title="Course not found" />
      </div>
    );
  }

  const subject = subjectById(course.subjectId);

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Teacher", to: "/teacher" },
          { label: "Courses", to: "/teacher/courses" },
          { label: course.title },
        ]}
      />

      <header
        className="rounded-xl border border-border/70 p-5 sm:p-6"
        style={{
          background: `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))`,
        }}
      >
        <p className="ornament text-[11px]">{subject?.code} · editor</p>
        <h1 className="mt-1 font-display text-2xl tracking-tight sm:text-3xl">{course.title}</h1>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          {course.modulesCount} modules · {course.lessonsCount} lessons · {course.sectionIds.length} section
          {course.sectionIds.length === 1 ? "" : "s"}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {course.sectionIds.map((sid) => (
            <Badge key={sid} variant="muted">
              {sectionById(sid)?.name}
            </Badge>
          ))}
        </div>
      </header>

      <Tabs defaultValue="curriculum">
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
          <TabsTrigger value="roster">Roster · {enrolledStudents.length}</TabsTrigger>
          <TabsTrigger value="assignments">Assignments · {courseAssignments.length}</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="meta">Details</TabsTrigger>
        </TabsList>

        <TabsContent value="curriculum" className="space-y-4">
          {modules.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="h-4 w-4" />}
              title="No modules yet"
              description="A module is a chapter. Add one to start grouping lessons."
              action={
                <Button variant="teal" size="sm" onClick={() => setModuleEditor({ open: true })}>
                  <Plus className="h-4 w-4" /> Add module
                </Button>
              }
            />
          ) : (
            <>
              {modules.map((m) => {
                const ms = lessons.filter((l) => l.moduleId === m.id).sort((a, b) => a.order - b.order);
                return (
                  <Card key={m.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <GripVertical className="mt-1 h-4 w-4 cursor-grab text-muted-foreground" />
                          <div>
                            <CardTitle as="h2" className="text-lg">
                              <span className="font-mono text-sm text-muted-foreground">
                                {String(m.order).padStart(2, "0")} —
                              </span>{" "}
                              {m.title}
                            </CardTitle>
                            <CardDescription>{ms.length} lessons</CardDescription>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Rename module"
                            onClick={() => setModuleEditor({ open: true, id: m.id })}
                          >
                            <PenLine className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete module"
                            onClick={async () => {
                              if (!confirm(`Delete module "${m.title}" and its ${ms.length} lessons?`)) return;
                              await deleteModule(m.id);
                              toast({ title: "Module deleted" });
                              refresh();
                            }}
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {ms.map((l) => (
                        <LessonRow
                          key={l.id}
                          lesson={l}
                          onEdit={() => setLessonEditor({ open: true, moduleId: m.id, lesson: l })}
                          onDelete={async () => {
                            if (!confirm(`Delete lesson "${l.title}"?`)) return;
                            await deleteLesson(l.id);
                            toast({ title: "Lesson deleted" });
                            refresh();
                          }}
                        />
                      ))}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full justify-start text-muted-foreground"
                        onClick={() => setLessonEditor({ open: true, moduleId: m.id })}
                      >
                        <Plus className="h-3.5 w-3.5" /> Add lesson
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
              <Button variant="outline" onClick={() => setModuleEditor({ open: true })}>
                <Plus className="h-4 w-4" /> Add module
              </Button>
            </>
          )}
        </TabsContent>

        <TabsContent value="roster" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <CardTitle as="h2" className="flex items-center gap-2">
                    <Users className="h-4 w-4" /> Enrolled
                  </CardTitle>
                  <CardDescription>
                    Combined from {course.sectionIds.length} section
                    {course.sectionIds.length === 1 ? "" : "s"}. Open any student for their record.
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-3.5 w-3.5" /> Export
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Student</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell">Section</TableHead>
                    <TableHead scope="col">Progress</TableHead>
                    <TableHead scope="col" className="text-right">Avg.</TableHead>
                    <TableHead scope="col" className="hidden md:table-cell text-right">
                      Last seen
                    </TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrolledStudents.slice(0, 30).map((s, i) => {
                    const seed = s.id.length + i;
                    const progress = 25 + ((seed * 17) % 70);
                    const myGrades = courseGrades.filter((g) => g.studentId === s.id);
                    const earned = myGrades.reduce((acc, g) => acc + g.scorePoints, 0);
                    const max = myGrades.reduce((acc, g) => acc + g.maxPoints, 0) || 1;
                    const pct = earned / max;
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
                          {myGrades.length ? (
                            <Badge variant={pct >= 0.85 ? "sage" : pct >= 0.6 ? "muted" : "rose"}>
                              {Math.round(pct * 100)}%
                            </Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-right text-xs text-muted-foreground">
                          {seed % 4 === 0 ? "today" : seed % 4 === 1 ? "yesterday" : `${(seed % 9) + 2}d ago`}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="icon" aria-label="Email">
                              <Mail className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label="Kudos">
                              <Heart className="h-3.5 w-3.5 text-rose-deep" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="assignments" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Linked to this course across all sections.
            </p>
            <Button variant="teal" size="sm" onClick={() => setAssignmentComposerOpen(true)}>
              <Plus className="h-4 w-4" /> New assignment
            </Button>
          </div>
          {courseAssignments.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-4 w-4" />}
              title="No assignments yet"
              description="Compose the first one — multi-section publishing is built in."
              action={
                <Button variant="teal" size="sm" onClick={() => setAssignmentComposerOpen(true)}>
                  <Plus className="h-4 w-4" /> New assignment
                </Button>
              }
            />
          ) : (
            <div className="space-y-2">
              {courseAssignments.map((a) => (
                <Card key={a.id}>
                  <CardContent className="grid grid-cols-1 items-center gap-3 p-4 md:grid-cols-[1.4fr_1fr_auto]">
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {sectionById(a.sectionId)?.name} · {a.points} pts · due{" "}
                        {format(new Date(a.dueAt), "MMM d")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          a.status === "graded"
                            ? "sage"
                            : a.status === "submitted"
                            ? "teal"
                            : a.status === "late"
                            ? "amber"
                            : "muted"
                        }
                      >
                        {a.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {a.submissionCount}/{a.expectedCount} submitted
                      </span>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/teacher/assignments/${a.id}`}>Open</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <CourseAnalytics
            students={enrolledStudents}
            grades={courseGrades}
            modules={modules}
            lessons={lessons}
          />
        </TabsContent>

        <TabsContent value="meta" className="space-y-4">
          <Card>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-1.5">
                <Label htmlFor="m-title">Title</Label>
                <Input
                  id="m-title"
                  value={meta.title}
                  onChange={(e) => setMeta((s) => ({ ...s, title: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-desc">Description</Label>
                <textarea
                  id="m-desc"
                  value={meta.description}
                  onChange={(e) => setMeta((s) => ({ ...s, description: e.target.value }))}
                  className="min-h-[120px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                />
              </div>
              <Separator />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button variant="ghost" size="sm" onClick={onArchive}>
                  <Trash className="h-3.5 w-3.5" /> Archive course
                </Button>
                <Button variant="teal" size="sm" onClick={onSaveMeta}>
                  Save details
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AssignmentComposer
        open={assignmentComposerOpen}
        onOpenChange={setAssignmentComposerOpen}
        defaultCourseId={course.id}
        onSaved={refresh}
      />

      {moduleEditor.open ? (
        <ModuleEditorDialog
          courseId={course.id}
          existing={modules.find((m) => m.id === moduleEditor.id)}
          onClose={() => setModuleEditor({ open: false })}
          onSaved={() => {
            setModuleEditor({ open: false });
            refresh();
          }}
        />
      ) : null}

      {lessonEditor.open ? (
        <LessonEditorDialog
          moduleId={lessonEditor.moduleId!}
          existing={lessonEditor.lesson}
          onClose={() => setLessonEditor({ open: false })}
          onSaved={() => {
            setLessonEditor({ open: false });
            refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function CourseAnalytics({
  students,
  grades,
  modules,
  lessons,
}: {
  students: Student[];
  grades: typeof store.grades;
  modules: Module[];
  lessons: Lesson[];
}) {
  const avgGrade = useMemo(() => {
    if (grades.length === 0) return null;
    const earned = grades.reduce((s, g) => s + g.scorePoints, 0);
    const max = grades.reduce((s, g) => s + g.maxPoints, 0) || 1;
    return earned / max;
  }, [grades]);

  const struggling = useMemo(() => {
    const map = new Map<string, { earned: number; max: number }>();
    for (const g of grades) {
      const cur = map.get(g.studentId) ?? { earned: 0, max: 0 };
      cur.earned += g.scorePoints;
      cur.max += g.maxPoints;
      map.set(g.studentId, cur);
    }
    return Array.from(map.entries())
      .map(([id, v]) => ({ id, pct: v.earned / (v.max || 1), points: v.earned, max: v.max }))
      .filter((x) => x.pct < 0.7)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 5);
  }, [grades]);

  const lessonsCompleted = lessons.filter((l) => l.isCompleted).length;
  const completionRate = lessons.length ? lessonsCompleted / lessons.length : 0;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Class average"
          value={avgGrade != null ? `${Math.round(avgGrade * 100)}%` : "—"}
          trend={
            avgGrade != null
              ? {
                  value:
                    avgGrade >= 0.85 ? "strong" : avgGrade >= 0.6 ? "steady" : "needs help",
                  tone: avgGrade >= 0.85 ? "sage" : avgGrade >= 0.6 ? "muted" : "amber",
                }
              : undefined
          }
        />
        <StatCard
          label="Completion"
          value={`${Math.round(completionRate * 100)}%`}
          hint={`${lessonsCompleted}/${lessons.length} lessons`}
        />
        <StatCard
          label="Enrolled"
          value={students.length}
          hint={`${modules.length} modules`}
        />
        <StatCard
          label="Struggling — needs you"
          value={struggling.length}
          trend={{
            value: struggling.length ? "private list below" : "all on track",
            tone: struggling.length ? "amber" : "sage",
          }}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-teal-deep" /> Module mastery
          </CardTitle>
          <CardDescription>
            Aggregate of assignments and quizzes graded within each module's window.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {modules.map((m, i) => {
            const seed = m.id.length + i;
            const mastery = 55 + ((seed * 11) % 40);
            return (
              <div
                key={m.id}
                className="grid grid-cols-[1fr_180px_60px] items-center gap-3 text-sm"
              >
                <span className="truncate">
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(m.order).padStart(2, "0")} —
                  </span>{" "}
                  {m.title}
                </span>
                <Progress value={mastery} />
                <Badge
                  variant={mastery >= 80 ? "sage" : mastery >= 65 ? "muted" : "rose"}
                  className="justify-self-end tabular-nums"
                >
                  {mastery}%
                </Badge>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className={cn(struggling.length === 0 && "border-sage/30 bg-sage/5")}>
        <CardHeader>
          <CardTitle as="h2" className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-amber-deep" /> Students worth a quiet check-in
          </CardTitle>
          <CardDescription>
            Private to you. Course average under 70% — pair with the next class for a one-minute
            conversation, not a flag.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {struggling.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing flagged — class is tracking together.
            </p>
          ) : (
            struggling.map((s) => {
              const student = students.find((x) => x.id === s.id);
              if (!student) return null;
              return (
                <div
                  key={s.id}
                  className="grid grid-cols-[28px_1fr_auto] items-center gap-3 rounded-md border border-border/70 p-3"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback
                      className="text-[10px]"
                      style={{ backgroundColor: student.avatarColor }}
                    >
                      {initials(student.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{student.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {sectionById(student.sectionId)?.name} · {s.points} of {s.max} pts
                    </p>
                  </div>
                  <Badge variant={s.pct < 0.5 ? "rose" : "amber"}>
                    {Math.round(s.pct * 100)}%
                  </Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </>
  );
}

function LessonRow({
  lesson,
  onEdit,
  onDelete,
}: {
  lesson: Lesson;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const Icon = lesson.kind === "video" ? Video : lesson.kind === "live" ? Video : BookOpen;
  return (
    <div className="grid grid-cols-[28px_1fr_auto] items-center gap-3 rounded-md border border-border/70 p-2.5">
      <span className="grid h-7 w-7 place-items-center rounded-md bg-muted text-foreground/70">
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{lesson.title}</p>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
          {lesson.kind} · {lesson.durationMinutes} min
        </p>
      </div>
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" aria-label="Edit lesson" onClick={onEdit}>
          <PenLine className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Delete lesson" onClick={onDelete}>
          <Trash className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

function ModuleEditorDialog({
  courseId,
  existing,
  onClose,
  onSaved,
}: {
  courseId: string;
  existing?: Module;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      if (existing) {
        await updateModule(existing.id, title);
        toast({ title: "Module updated" });
      } else {
        await addModule(courseId, title || "Untitled module");
        toast({ title: "Module added" });
      }
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{existing ? "Rename module" : "New module"}</DialogTitle>
          <DialogDescription>
            Modules group related lessons. Think "Chapter 3 — Quadratics."
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="mod-title">Title</Label>
          <Input
            id="mod-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Functions and graphs"
            autoFocus
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="teal" onClick={onSave} disabled={saving || title.trim().length < 2}>
            {saving ? "Saving…" : existing ? "Save" : "Add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LessonEditorDialog({
  moduleId,
  existing,
  onClose,
  onSaved,
}: {
  moduleId: string;
  existing?: Lesson;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(existing?.title ?? "");
  const [kind, setKind] = useState<LessonKind>(existing?.kind ?? "video");
  const [duration, setDuration] = useState(existing?.durationMinutes ?? 12);
  const [description, setDescription] = useState(existing?.description ?? "");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      if (existing) {
        await updateLesson(existing.id, { title, kind, durationMinutes: duration, description });
        toast({ title: "Lesson updated" });
      } else {
        await addLesson(moduleId, { title, kind, durationMinutes: duration, description });
        toast({ title: "Lesson added" });
      }
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{existing ? "Edit lesson" : "Add lesson"}</DialogTitle>
          <DialogDescription>
            Pick the format students should expect. Video lessons render with a player; text
            lessons render as readable prose.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="l-title">Title</Label>
            <Input
              id="l-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Completing the square"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={kind} onValueChange={(v) => setKind(v as LessonKind)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="l-duration">Duration (min)</Label>
              <Input
                id="l-duration"
                type="number"
                inputMode="numeric"
                min={1}
                max={120}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) || 1)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="l-desc">Description</Label>
            <textarea
              id="l-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What students will leave knowing."
              className="min-h-[80px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="teal"
            onClick={onSave}
            disabled={saving || title.trim().length < 2}
            className={cn(saving && "opacity-50")}
          >
            {saving ? "Saving…" : existing ? "Save" : "Add"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
