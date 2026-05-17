import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format, isAfter } from "date-fns";
import { Award, Plus } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { courseById, sectionById } from "@/mock/seed";
import { listAssignments } from "@/mock/assignments";
import type { Assignment } from "@/mock/types";
import { AssignmentComposer } from "./AssignmentComposer";

export default function TeacherAssignments() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tab, setTab] = useState<"open" | "submitted" | "graded">("open");
  const [composerOpen, setComposerOpen] = useState(false);
  const [editing, setEditing] = useState<Assignment | null>(null);

  const refresh = useCallback(() => {
    listAssignments().then(setAssignments);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const grouped = useMemo(() => {
    return {
      open: assignments.filter((a) => a.status === "open"),
      submitted: assignments.filter((a) => a.status === "submitted"),
      graded: assignments.filter((a) => a.status === "graded"),
    };
  }, [assignments]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Assignments"
        title="What you've assigned"
        description="Multi-section publishing, rubric-aware grading, gentle nudges to late submitters."
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link to="/teacher/quizzes/new">
                <Award className="h-4 w-4" /> New MCQ quiz
              </Link>
            </Button>
            <Button
              variant="teal"
              size="sm"
              onClick={() => {
                setEditing(null);
                setComposerOpen(true);
              }}
            >
              <Plus className="h-4 w-4" /> New assignment
            </Button>
          </>
        }
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="open">Open · {grouped.open.length}</TabsTrigger>
          <TabsTrigger value="submitted">To grade · {grouped.submitted.length}</TabsTrigger>
          <TabsTrigger value="graded">Graded · {grouped.graded.length}</TabsTrigger>
        </TabsList>
        {(["open", "submitted", "graded"] as const).map((k) => (
          <TabsContent key={k} value={k} className="space-y-3">
            {grouped[k].length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-sm text-muted-foreground">
                  Nothing here.
                </CardContent>
              </Card>
            ) : (
              grouped[k].map((a) => (
                <AssignmentRow
                  key={a.id}
                  a={a}
                  onEdit={() => {
                    setEditing(a);
                    setComposerOpen(true);
                  }}
                />
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>

      <AssignmentComposer
        open={composerOpen}
        onOpenChange={setComposerOpen}
        editing={editing}
        onSaved={refresh}
      />
    </div>
  );
}

function AssignmentRow({ a, onEdit }: { a: Assignment; onEdit: () => void }) {
  const course = courseById(a.courseId);
  const section = sectionById(a.sectionId);
  const due = new Date(a.dueAt);
  const isLate = isAfter(new Date(), due) && a.status !== "graded";
  const ratio = (a.submissionCount ?? 0) / (a.expectedCount ?? 1);

  return (
    <Card>
      <CardContent className="grid grid-cols-1 items-start gap-4 p-4 md:grid-cols-[1.6fr_1fr_auto] md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{a.title}</p>
            <Badge variant="muted">{section?.name}</Badge>
            <Badge variant="muted">{course?.title.split("—")[0]?.trim()}</Badge>
            {isLate ? <Badge variant="amber">past due</Badge> : null}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Posted {format(new Date(a.postedAt), "MMM d")} · {a.points} pts · due {format(due, "MMM d, HH:mm")}
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between text-xs text-muted-foreground">
            <span>Submissions</span>
            <span className="font-mono tabular-nums">
              {a.submissionCount}/{a.expectedCount}
            </span>
          </div>
          <Progress value={ratio * 100} />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onEdit}>
            Edit
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/teacher/assignments/${a.id}`}>View</Link>
          </Button>
          <Button variant="teal" size="sm" asChild>
            <Link to={`/teacher/assignments/${a.id}`}>
              {a.status === "submitted" ? "Grade" : "Open"}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
