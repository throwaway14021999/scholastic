import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Download,
  FileText,
  MessageSquare,
  Pencil,
  Send,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { store, sectionById, courseById, subjectById, studentById, studentsInSection } from "@/mock/seed";
import {
  listSubmissionsForAssignment,
  updateSubmissionGrade,
  type Submission,
} from "@/mock/submissions";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

export default function TeacherAssignmentDetail() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const assignment = useMemo(
    () => store.assignments.find((a) => a.id === assignmentId),
    [assignmentId],
  );
  const [submissions, setSubmissions] = useState<Submission[] | null>(null);
  const [graderOpen, setGraderOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!assignmentId) return;
    let cancelled = false;
    listSubmissionsForAssignment(assignmentId).then((data) => {
      if (!cancelled) setSubmissions(data);
    });
    return () => {
      cancelled = true;
    };
  }, [assignmentId]);

  const course = assignment ? courseById(assignment.courseId) : undefined;
  const subject = course ? subjectById(course.subjectId) : undefined;
  const section = assignment ? sectionById(assignment.sectionId) : undefined;
  const expected = assignment ? studentsInSection(assignment.sectionId) : [];

  const stats = useMemo(() => {
    if (!submissions) return null;
    const submitted = submissions.filter((s) => s.status === "submitted").length;
    const late = submissions.filter((s) => s.status === "late").length;
    const missing = expected.length - submitted - late;
    const graded = submissions.filter((s) => s.scorePoints != null).length;
    const scored = submissions.filter((s) => s.scorePoints != null);
    const avg =
      scored.length > 0
        ? scored.reduce((a, s) => a + (s.scorePoints ?? 0), 0) / scored.length
        : 0;
    return { submitted, late, missing, graded, avg };
  }, [submissions, expected.length]);

  const activeStudent = graderOpen ? studentById(graderOpen) : undefined;
  const activeSubmission = submissions?.find((s) => s.studentId === graderOpen);

  const onSaveGrade = useCallback(
    async (studentId: string, score: number, feedback: string) => {
      if (!assignmentId) return;
      await updateSubmissionGrade(assignmentId, studentId, score, feedback);
      const fresh = await listSubmissionsForAssignment(assignmentId);
      setSubmissions(fresh);
      toast({ title: "Grade saved", description: `${score} / ${assignment?.points} for ${studentById(studentId)?.name}` });
      setGraderOpen(null);
    },
    [assignmentId, assignment?.points],
  );

  if (!assignment) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/teacher/assignments">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <EmptyState title="Assignment not found" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Teacher", to: "/teacher" },
          { label: "Assignments", to: "/teacher/assignments" },
          { label: assignment.title },
        ]}
      />

      <header className="flex flex-col gap-3 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted">{subject?.code}</Badge>
            <Badge variant="muted">{section?.name}</Badge>
            <Badge variant={assignment.status === "graded" ? "sage" : assignment.status === "submitted" ? "teal" : "amber"}>
              {assignment.status}
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl tracking-tight md:text-4xl">
            {assignment.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Posted {format(new Date(assignment.postedAt), "MMM d")} · due{" "}
            {format(new Date(assignment.dueAt), "EEE MMM d, HH:mm")} · {assignment.points} points
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            <Bell className="h-3.5 w-3.5" /> Nudge non-submitters
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button variant="teal" size="sm">
            <Pencil className="h-3.5 w-3.5" /> Edit
          </Button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Submitted"
          value={`${(stats?.submitted ?? 0) + (stats?.late ?? 0)}/${expected.length}`}
          trend={{
            value: `${stats?.late ?? 0} late`,
            tone: (stats?.late ?? 0) > 0 ? "amber" : "sage",
          }}
        />
        <StatCard
          label="Missing"
          value={stats?.missing ?? 0}
          trend={{
            value:
              (stats?.missing ?? 0) > 0
                ? "send nudge"
                : "everyone in",
            tone: (stats?.missing ?? 0) > 0 ? "amber" : "sage",
          }}
        />
        <StatCard
          label="Graded"
          value={`${stats?.graded ?? 0}/${(stats?.submitted ?? 0) + (stats?.late ?? 0)}`}
        />
        <StatCard
          label="Class average"
          value={
            stats && stats.graded > 0 ? `${Math.round(stats.avg)}/${assignment.points}` : "—"
          }
        />
      </div>

      <Tabs defaultValue="submissions">
        <TabsList>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
          <TabsTrigger value="rubric">Rubric</TabsTrigger>
          <TabsTrigger value="description">Description</TabsTrigger>
        </TabsList>

        <TabsContent value="submissions">
          <Card>
            <CardContent className="p-0">
              <ul className="divide-y divide-border/60" aria-label="Submissions">
                {expected.map((student) => {
                  const sub = submissions?.find((s) => s.studentId === student.id);
                  const status = sub?.status ?? "missing";
                  const score = sub?.scorePoints;
                  return (
                    <li
                      key={student.id}
                      className="grid grid-cols-[28px_36px_1fr_auto_auto] items-center gap-3 p-3"
                    >
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {student.rollNumber}
                      </span>
                      <Avatar className="h-8 w-8">
                        <AvatarFallback
                          className="text-[10px]"
                          style={{ backgroundColor: student.avatarColor }}
                        >
                          {initials(student.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{student.name}</p>
                        {sub?.submittedAt ? (
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            submitted {format(new Date(sub.submittedAt), "MMM d, HH:mm")}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2">
                        {status === "missing" ? (
                          <Badge variant="muted">missing</Badge>
                        ) : status === "late" ? (
                          <Badge variant="amber">late</Badge>
                        ) : (
                          <Badge variant="sage">submitted</Badge>
                        )}
                        {score != null ? (
                          <span className="font-mono text-sm tabular-nums">
                            {score}/{assignment.points}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex justify-end gap-2">
                        {status === "missing" ? (
                          <Button variant="ghost" size="sm">
                            <Send className="h-3.5 w-3.5" /> Remind
                          </Button>
                        ) : (
                          <Button
                            variant={score != null ? "outline" : "teal"}
                            size="sm"
                            onClick={() => setGraderOpen(student.id)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            {score != null ? "Edit grade" : "Grade"}
                          </Button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rubric">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Rubric — {assignment.points} points</CardTitle>
              <CardDescription>
                Sliders below open in the grader for each student.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { label: "Understanding of concepts", weight: 40 },
                { label: "Clarity of working / writing", weight: 30 },
                { label: "Application to a new problem", weight: 20 },
                { label: "Effort & presentation", weight: 10 },
              ].map((r) => (
                <div key={r.label} className="grid grid-cols-[1fr_60px] items-center gap-3 text-sm">
                  <span>{r.label}</span>
                  <Badge variant="muted" className="tabular-nums">{r.weight}%</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="description">
          <Card>
            <CardContent className="prose prose-stone max-w-none p-6">
              <p>{assignment.description}</p>
              <Separator className="my-4" />
              <p className="text-sm text-muted-foreground">
                Submission types accepted: file, photo, voice note. Late submissions
                accepted up to 48 hours with rubric penalty.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={!!graderOpen} onOpenChange={(open) => !open && setGraderOpen(null)}>
        <SheetContent className="sm:max-w-lg">
          {activeStudent ? (
            <GraderForm
              student={activeStudent}
              max={assignment.points}
              initial={activeSubmission?.scorePoints}
              initialFeedback={activeSubmission?.feedback ?? ""}
              onSave={onSaveGrade}
            />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function GraderForm({
  student,
  max,
  initial,
  initialFeedback,
  onSave,
}: {
  student: ReturnType<typeof studentById> & object;
  max: number;
  initial?: number;
  initialFeedback: string;
  onSave: (studentId: string, score: number, feedback: string) => Promise<void>;
}) {
  const [score, setScore] = useState<number>(initial ?? Math.round(max * 0.75));
  const [feedback, setFeedback] = useState(initialFeedback);
  const [saving, setSaving] = useState(false);
  const pct = score / max;

  return (
    <>
      <SheetHeader>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback style={{ backgroundColor: student.avatarColor }}>
              {initials(student.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <SheetTitle>{student.name}</SheetTitle>
            <SheetDescription>Grade for this assignment</SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="mt-6 space-y-5">
        <div>
          <div className="flex items-baseline justify-between">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Score</span>
            <span className="font-display text-3xl tracking-tight tabular-nums">
              {score}
              <span className="text-base text-muted-foreground">/{max}</span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={max}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="mt-2 w-full accent-teal-deep"
            aria-label={`Score out of ${max}`}
          />
          <div className="mt-1 flex items-baseline justify-between text-[11px] text-muted-foreground">
            <span>0</span>
            <span className={cn(pct >= 0.85 && "text-sage-deep", pct < 0.6 && "text-rose-deep")}>
              {pct >= 0.9 ? "A" : pct >= 0.8 ? "B" : pct >= 0.7 ? "C" : pct >= 0.6 ? "D" : "F"} ·{" "}
              {Math.round(pct * 100)}%
            </span>
            <span>{max}</span>
          </div>
        </div>

        <Separator />

        <div className="space-y-2">
          <label htmlFor="feedback" className="text-sm font-medium">
            Feedback (optional)
          </label>
          <textarea
            id="feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="One thing they did well, one thing to work on…"
            className="min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
          />
          <div className="flex flex-wrap gap-1">
            {[
              "Great improvement.",
              "Strong reasoning.",
              "Work on the steps shown.",
              "Re-read the question.",
            ].map((s) => (
              <button
                key={s}
                onClick={() => setFeedback((f) => (f ? `${f} ${s}` : s))}
                className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex justify-between">
          <Button variant="ghost" size="sm">
            <FileText className="h-3.5 w-3.5" /> Open submission
          </Button>
          <Button variant="ghost" size="sm">
            <MessageSquare className="h-3.5 w-3.5" /> Message parent
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant="teal"
            className="flex-1"
            onClick={async () => {
              setSaving(true);
              await onSave(student.id, score, feedback);
              setSaving(false);
            }}
            disabled={saving}
          >
            <CheckCheck className="h-4 w-4" /> {saving ? "Saving…" : "Save grade"}
          </Button>
        </div>
      </div>
    </>
  );
}
