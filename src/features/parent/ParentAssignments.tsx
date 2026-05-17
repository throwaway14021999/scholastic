import { format } from "date-fns";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store, courseById } from "@/mock/seed";

export default function ParentAssignments() {
  const kid = store.students[2]!;
  const all = store.assignments.filter((a) => a.sectionId === kid.sectionId);
  const open = all.filter((a) => a.status === "open" || a.status === "late");
  const submitted = all.filter((a) => a.status === "submitted");
  const graded = all.filter((a) => a.status === "graded");

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={`${kid.name} · assignments`}
        title="What's on the desk this week"
        description="You don't need to micromanage — but you can see at a glance."
      />

      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open">Open · {open.length}</TabsTrigger>
          <TabsTrigger value="submitted">Submitted · {submitted.length}</TabsTrigger>
          <TabsTrigger value="graded">Graded · {graded.length}</TabsTrigger>
        </TabsList>
        {(
          [
            ["open", open],
            ["submitted", submitted],
            ["graded", graded],
          ] as const
        ).map(([key, list]) => (
          <TabsContent key={key} value={key} className="space-y-3">
            {list.map((a) => {
              const course = courseById(a.courseId);
              return (
                <Card key={a.id}>
                  <CardContent className="grid grid-cols-1 items-center gap-3 p-4 md:grid-cols-[1.4fr_1fr_auto]">
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {course?.title} · {a.points} pts
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Due {format(new Date(a.dueAt), "EEE, MMM d")}
                    </div>
                    <div className="flex justify-end gap-2">
                      {a.status === "graded" ? (
                        <Badge variant="sage">B+ — 22/25</Badge>
                      ) : a.status === "submitted" ? (
                        <Badge variant="muted">awaiting grade</Badge>
                      ) : a.status === "late" ? (
                        <Badge variant="amber">late</Badge>
                      ) : (
                        <Badge variant="muted">open</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
