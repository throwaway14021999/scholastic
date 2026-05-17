import { useMemo } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Clock } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { store, subjectById } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function StudentCourses() {
  const user = useCurrentUser();
  const student = store.students.find((s) => s.id === user.id) ?? store.students[0]!;

  const courses = useMemo(
    () => store.courses.filter((c) => c.sectionIds.includes(student.sectionId)),
    [student.sectionId],
  );

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Courses"
        title="Your library this term"
        description="Each course is a small book — sit with it for twenty minutes a day."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => {
          const subject = subjectById(c.subjectId);
          const progress = Math.round(((c.lessonsCount > 0 ? 2 : 0) / Math.max(1, c.lessonsCount)) * 100);
          return (
            <Link
              key={c.id}
              to={`/student/courses/${c.id}`}
              className="group block overflow-hidden rounded-lg border border-border/70 bg-card transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div
                className="relative h-28"
                style={{
                  background: `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))`,
                }}
                aria-hidden
              >
                <span className="absolute right-3 top-3 rounded-full bg-cream/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-foreground">
                  {subject?.code}
                </span>
              </div>
              <Card>
                <CardContent className="space-y-3 p-5">
                  <p className="font-display text-base tracking-tight">{c.title}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3" /> {c.lessonsCount} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> 6 hrs left
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <Progress value={progress} />
                    <span className="text-xs tabular-nums text-muted-foreground">{progress}%</span>
                  </div>
                  {progress >= 80 ? <Badge variant="sage">on track</Badge> : null}
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
