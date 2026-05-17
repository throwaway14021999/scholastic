import { useMemo } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  MessageSquare,
  Video,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { store, sectionById, subjectById } from "@/mock/seed";
import { initials } from "@/lib/utils";

export default function TeacherToday() {
  const user = useCurrentUser();
  const teacher = useMemo(
    () => store.teachers.find((t) => t.id === user.id) ?? store.teachers[0]!,
    [user.id],
  );
  const todaysSessions = useMemo(
    () =>
      store.classSessions
        .filter((s) => s.teacherId === teacher.id)
        .sort((a, b) => +new Date(a.start) - +new Date(b.start))
        .slice(0, 6),
    [teacher.id],
  );

  const stats = useMemo(() => {
    const taught = store.attendance.filter(
      (a) =>
        todaysSessions.some(
          (s) =>
            s.id === a.classSessionId && new Date(s.end).getTime() < Date.now(),
        ),
    );
    return {
      periodsLeft: todaysSessions.filter((s) => new Date(s.start) > new Date()).length,
      attendanceTaken: new Set(taught.map((a) => a.classSessionId)).size,
      assignments: store.assignments.filter(
        (a) => store.courses.find((c) => c.id === a.courseId)?.teacherId === teacher.id,
      ).length,
      unread: 2,
    };
  }, [teacher.id, todaysSessions]);

  const ungraded = useMemo(
    () =>
      store.assignments
        .filter((a) => store.courses.find((c) => c.id === a.courseId)?.teacherId === teacher.id)
        .filter((a) => a.status === "submitted")
        .slice(0, 4),
    [teacher.id],
  );

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={format(new Date(), "EEEE, MMMM d")}
        title={<>Good morning, {teacher.name.split(" ")[0]}.</>}
        description="Your day, your way. Take attendance from the corridor, finish grading on the couch."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Periods left today"
            value={stats.periodsLeft}
            icon={<CalendarCheck2 className="h-4 w-4" />}
            hint="2 attendance, 1 lecture, 1 lab"
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Attendance taken"
            value={`${stats.attendanceTaken}/${todaysSessions.length}`}
            icon={<CalendarCheck2 className="h-4 w-4" />}
            trend={{ value: "0 missing", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Assignments to grade"
            value={ungraded.length}
            icon={<ClipboardList className="h-4 w-4" />}
            trend={{ value: "2 overdue from yesterday", tone: "amber" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Parent inbox"
            value={stats.unread}
            icon={<MessageSquare className="h-4 w-4" />}
            hint="Unread, 1 needs response by today"
          />
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <div>
                <CardTitle>Today's schedule</CardTitle>
                <CardDescription>
                  Tap a class to take attendance, jump into the lecture, or post a note.
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/teacher/attendance">
                  Attendance hub <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {todaysSessions.map((s) => {
              const section = sectionById(s.sectionId);
              const subject = subjectById(s.subjectId);
              const start = new Date(s.start);
              const end = new Date(s.end);
              const now = Date.now();
              const isNow = +start <= now && +end >= now;
              const isPast = +end < now;
              const taken = store.attendance.some((a) => a.classSessionId === s.id);
              return (
                <div
                  key={s.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-lg border border-border/70 p-4 md:grid-cols-[80px_1fr_auto] md:gap-6"
                >
                  <div>
                    <div className="font-mono text-sm tabular-nums">
                      {format(start, "HH:mm")}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {format(end, "HH:mm")}
                    </div>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{subject?.name}</span>
                      <Badge variant="muted">{section?.name}</Badge>
                      <span className="text-xs text-muted-foreground">
                        Room {s.room}
                      </span>
                      {isNow ? <Badge variant="teal">Now</Badge> : null}
                      {taken && isPast ? (
                        <Badge variant="sage">Attendance taken</Badge>
                      ) : null}
                      {isPast && !taken ? (
                        <Badge variant="amber">Attendance missing</Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{s.topic}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    {isNow ? (
                      <Button variant="teal" size="sm" asChild>
                        <Link to="/teacher/live">
                          <Video className="h-3.5 w-3.5" /> Join lecture
                        </Link>
                      </Button>
                    ) : null}
                    <Button variant="outline" size="sm" asChild>
                      <Link to={`/teacher/attendance/${s.id}`}>
                        {taken ? "Edit attendance" : "Take attendance"}
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Needs grading</CardTitle>
            <CardDescription>Submissions waiting on you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {ungraded.length === 0 ? (
              <p className="rounded-md border border-dashed border-border/80 p-4 text-center text-sm text-muted-foreground">
                You're caught up. Take a breath.
              </p>
            ) : (
              ungraded.map((a) => (
                <div key={a.id} className="rounded-lg border border-border/70 p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{a.title}</p>
                    <Badge variant="muted">
                      {a.submissionCount}/{a.expectedCount}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Due {format(new Date(a.dueAt), "MMM d")}
                  </p>
                </div>
              ))
            )}
            <Separator />
            <Button variant="ghost" size="sm" className="w-full justify-between" asChild>
              <Link to="/teacher/assignments">
                See all assignments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Parent inbox — recent</CardTitle>
          <CardDescription>One reply at a time. Templates and translation built in.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {store.threads.slice(0, 4).map((t) => {
            const other = store.guardians.find((g) => t.participantIds.includes(g.id));
            return (
              <div key={t.id} className="flex items-start gap-3 rounded-md p-2 hover:bg-muted/40">
                <Avatar className="h-8 w-8">
                  <AvatarFallback style={{ backgroundColor: other?.avatarColor }}>
                    {initials(other?.name ?? "PG")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-medium">{other?.name}</p>
                    <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {format(new Date(t.lastMessageAt), "MMM d, HH:mm")}
                    </span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{t.lastMessagePreview}</p>
                </div>
                {t.unreadFor.length ? <Badge variant="teal">new</Badge> : null}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
