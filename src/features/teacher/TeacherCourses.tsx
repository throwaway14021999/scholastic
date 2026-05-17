import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, BookOpen, Users, Video } from "lucide-react";
import { store, subjectById } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { CreateCourseDialog } from "./CreateCourseDialog";

export default function TeacherCourses() {
  const user = useCurrentUser();
  const teacher = store.teachers.find((t) => t.id === user.id) ?? store.teachers[0]!;
  const [createOpen, setCreateOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  void refreshKey;
  const myCourses = store.courses.filter((c) => c.teacherId === teacher.id);
  const otherCourses = store.courses.filter((c) => c.teacherId !== teacher.id).slice(0, 6);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Courses"
        title="Your teaching shelf"
        description="Modules, lessons, and live sessions — composable like a book."
        actions={
          <Button variant="teal" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New course
          </Button>
        }
      />

      <CreateCourseDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={() => setRefreshKey((k) => k + 1)}
      />

      <section className="space-y-4">
        <h2 className="font-display text-lg tracking-tight">Yours · {myCourses.length}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {myCourses.map((c) => {
            const subject = subjectById(c.subjectId);
            return (
              <Card key={c.id} className="overflow-hidden">
                <div
                  className="h-24 w-full"
                  style={{
                    background: `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))`,
                  }}
                  aria-hidden
                />
                <CardContent className="space-y-3 p-5">
                  <div>
                    <p className="ornament text-[11px]">{subject?.code}</p>
                    <p className="font-display text-lg tracking-tight">{c.title}</p>
                  </div>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3" /> {c.lessonsCount} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" /> {c.sectionIds.length} sections
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Video className="h-3 w-3" /> 4 live
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/teacher/courses/${c.id}`}>Open</Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={`/teacher/courses/${c.id}`}>Edit syllabus</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-lg tracking-tight">School library — share-ready</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {otherCourses.map((c) => {
            const subject = subjectById(c.subjectId);
            return (
              <Card key={c.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      aria-hidden
                      className="h-10 w-10 rounded-md"
                      style={{ background: subject?.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {subject?.name} · {c.lessonsCount} lessons
                      </p>
                    </div>
                    <Badge variant="muted">co-teach</Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
