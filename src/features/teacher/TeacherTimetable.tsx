import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Printer } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WeeklyTimetable } from "@/components/timetable/WeeklyTimetable";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { listSessionsForTeacher } from "@/mock/timetable";
import { store, sectionById, subjectById } from "@/mock/seed";
import type { ClassSession } from "@/mock/types";

export default function TeacherTimetable() {
  const user = useCurrentUser();
  const teacher = useMemo(
    () => store.teachers.find((t) => t.id === user.id) ?? store.teachers[0]!,
    [user.id],
  );
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [selected, setSelected] = useState<ClassSession | null>(null);

  useEffect(() => {
    listSessionsForTeacher(teacher.id).then(setSessions);
  }, [teacher.id]);

  const free = useMemo(() => {
    // 5 weekdays × 6 periods = 30 cells; subtract sessions for this teacher
    return 30 - sessions.length;
  }, [sessions]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={`Week of ${format(new Date(), "MMM d, yyyy")}`}
        title="Your teaching week"
        description={`${sessions.length} classes · ${free} free period${free === 1 ? "" : "s"} for prep, marking, and coffee.`}
        actions={
          <Button variant="outline" size="sm" className="hidden sm:inline-flex">
            <Printer className="h-4 w-4" /> Print
          </Button>
        }
      />

      <Card>
        <CardContent className="p-3 sm:p-5">
          <WeeklyTimetable
            sessions={sessions}
            cellMode="section"
            onCellClick={(s) => s.id && setSelected(s)}
            emptyHint="No classes scheduled this week — ask the registrar."
          />
        </CardContent>
      </Card>

      {selected ? (
        <Card>
          <CardContent className="space-y-2 p-5">
            <p className="ornament text-xs">Selected</p>
            <p className="font-display text-xl tracking-tight">
              {subjectById(selected.subjectId)?.name} ·{" "}
              <span className="font-normal text-muted-foreground">
                {sectionById(selected.sectionId)?.name}
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              {format(new Date(selected.start), "EEE, MMM d HH:mm")} – {format(new Date(selected.end), "HH:mm")} · Room {selected.room}
            </p>
            {selected.topic ? (
              <p className="text-sm">
                <Badge variant="muted">topic</Badge> {selected.topic}
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
