import { format, isToday } from "date-fns";
import { Link } from "react-router-dom";
import { Calendar, Video } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { store, subjectById } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function StudentLive() {
  const user = useCurrentUser();
  const student = store.students.find((s) => s.id === user.id) ?? store.students[0]!;
  const sessions = store.classSessions
    .filter((s) => s.sectionId === student.sectionId)
    .slice(0, 6);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Live lectures"
        title="Today's live sessions"
        description="Join one tap before the bell — chat archived, captions on by default, recording stored for review."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sessions.map((s) => {
          const subject = subjectById(s.subjectId);
          const start = new Date(s.start);
          const isLive = +start <= Date.now() && Date.now() <= +new Date(s.end);
          return (
            <Card key={s.id} className="overflow-hidden">
              <div
                className="h-24"
                style={{ background: `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))` }}
                aria-hidden
              />
              <CardContent className="space-y-2 p-5">
                <div className="flex items-center justify-between">
                  <p className="ornament text-[11px]">{subject?.code}</p>
                  {isLive ? <Badge variant="rose">live</Badge> : null}
                </div>
                <p className="font-display text-lg tracking-tight">{subject?.name}</p>
                <p className="text-xs text-muted-foreground">
                  <Calendar className="mr-1 inline h-3 w-3" />
                  {isToday(start) ? "Today" : format(start, "EEE")} · {format(start, "HH:mm")}
                </p>
                <Button variant={isLive ? "teal" : "outline"} size="sm" asChild className="w-full">
                  <Link to="#">
                    <Video className="h-3.5 w-3.5" />
                    {isLive ? "Join now" : "Remind me"}
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
