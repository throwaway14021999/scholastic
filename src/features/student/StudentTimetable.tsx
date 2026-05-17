import { useEffect, useMemo, useState } from "react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WeeklyTimetable } from "@/components/timetable/WeeklyTimetable";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { listSessionsForSection } from "@/mock/timetable";
import { store, sectionById } from "@/mock/seed";
import type { ClassSession } from "@/mock/types";

export default function StudentTimetable() {
  const user = useCurrentUser();
  const student = useMemo(
    () => store.students.find((s) => s.id === user.id) ?? store.students[0]!,
    [user.id],
  );
  const [sessions, setSessions] = useState<ClassSession[]>([]);

  useEffect(() => {
    listSessionsForSection(student.sectionId).then(setSessions);
  }, [student.sectionId]);

  const section = sectionById(student.sectionId);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={section?.name}
        title="Your weekly timetable"
        description="Tap a class for room, teacher, and lesson topic."
        actions={<Badge variant="muted">{sessions.length} classes</Badge>}
      />

      <Card>
        <CardContent className="p-3 sm:p-5">
          <WeeklyTimetable sessions={sessions} cellMode="subject" />
        </CardContent>
      </Card>
    </div>
  );
}
