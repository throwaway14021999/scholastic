import { useMemo, useState } from "react";
import { format, isWithinInterval, addDays, startOfDay, endOfDay } from "date-fns";
import { FileText, Clock, Upload } from "lucide-react";
import { SubmitAssignmentDialog } from "./SubmitAssignmentDialog";
import type { Assignment } from "@/mock/types";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { store, courseById, subjectById } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function StudentDue() {
  const user = useCurrentUser();
  const student = store.students.find((s) => s.id === user.id) ?? store.students[0]!;
  const [submitTarget, setSubmitTarget] = useState<Assignment | null>(null);

  const items = useMemo(() => {
    const now = new Date();
    const all = store.assignments.filter((a) => a.sectionId === student.sectionId);
    const today: typeof all = [];
    const week: typeof all = [];
    const later: typeof all = [];
    for (const a of all) {
      const d = new Date(a.dueAt);
      if (isWithinInterval(d, { start: startOfDay(now), end: endOfDay(now) })) today.push(a);
      else if (d >= now && d < addDays(now, 7)) week.push(a);
      else if (d >= now) later.push(a);
    }
    return { today, week, later };
  }, [student.sectionId]);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Due"
        title="What's due"
        description="Three quiet buckets. Tap to submit a photo, document, or voice note."
      />

      <Section title="Today" items={items.today} tone="amber" onSubmit={setSubmitTarget} />
      <Section title="This week" items={items.week} tone="teal" onSubmit={setSubmitTarget} />
      <Section title="Later" items={items.later} tone="muted" onSubmit={setSubmitTarget} />

      <SubmitAssignmentDialog
        assignment={submitTarget}
        open={!!submitTarget}
        onOpenChange={(o) => !o && setSubmitTarget(null)}
      />
    </div>
  );
}

function Section({
  title,
  items,
  tone,
  onSubmit,
}: {
  title: string;
  items: ReturnType<typeof Array.prototype.slice>;
  tone: "amber" | "teal" | "muted";
  onSubmit: (a: Assignment) => void;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-display text-lg tracking-tight">{title}</h2>
        <Badge variant={tone}>{items.length}</Badge>
      </div>
      {items.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-sm text-muted-foreground">
            Nothing here.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {items.map((a: typeof store.assignments[number]) => {
            const course = courseById(a.courseId);
            const subject = course ? subjectById(course.subjectId) : undefined;
            return (
              <Card key={a.id}>
                <CardContent className="grid grid-cols-1 items-center gap-3 p-4 md:grid-cols-[1.6fr_1fr_auto]">
                  <div className="flex items-start gap-3">
                    <div
                      aria-hidden
                      className="mt-0.5 grid h-9 w-9 place-items-center rounded-md text-white"
                      style={{ background: subject?.color }}
                    >
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {subject?.name} · {a.points} pts
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Due {format(new Date(a.dueAt), "EEE, MMM d HH:mm")}</span>
                  </div>
                  <div className="flex gap-2 md:justify-end">
                    <Button variant="outline" size="sm">View</Button>
                    <Button variant="teal" size="sm" onClick={() => onSubmit(a)}>
                      <Upload className="h-3.5 w-3.5" /> Submit
                    </Button>
                  </div>
                </CardContent>
                <Separator />
                <div className="px-4 py-2.5">
                  <Progress value={a.status === "submitted" ? 100 : 0} />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
