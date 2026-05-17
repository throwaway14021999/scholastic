import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  ClipboardList,
  Heart,
  Sparkles,
  Video,
} from "lucide-react";
import { kudosThisWeekFor, themeMeta, type Kudo } from "@/mock/kudos";
import { teacherById, store as mockStore } from "@/mock/seed";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Reveal } from "@/components/ui/reveal";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { store, sectionById, subjectById } from "@/mock/seed";

export default function StudentToday() {
  const user = useCurrentUser();
  const student = useMemo(
    () => store.students.find((s) => s.id === user.id) ?? store.students[0]!,
    [user.id],
  );

  const todaySessions = useMemo(
    () =>
      store.classSessions
        .filter((s) => s.sectionId === student.sectionId)
        .sort((a, b) => +new Date(a.start) - +new Date(b.start)),
    [student.sectionId],
  );

  const due = useMemo(
    () =>
      store.assignments
        .filter((a) => a.sectionId === student.sectionId)
        .filter((a) => a.status === "open" || a.status === "late")
        .slice(0, 3),
    [student.sectionId],
  );

  const courses = useMemo(
    () =>
      store.courses
        .filter((c) => c.sectionIds.includes(student.sectionId))
        .slice(0, 3),
    [student.sectionId],
  );

  const nowMs = Date.now();
  const upNext = todaySessions.find((s) => new Date(s.start).getTime() > nowMs) ?? todaySessions[0];
  const upNextSubject = upNext ? subjectById(upNext.subjectId) : undefined;

  const [kudos, setKudos] = useState<Kudo[]>([]);
  useEffect(() => {
    // Show kudos for the demo student we picked — and one for the displayed user if any
    Promise.all([
      kudosThisWeekFor(student.id),
      kudosThisWeekFor(mockStore.students[2]!.id),
    ]).then(([a, b]) => setKudos(a.length ? a : b));
  }, [student.id]);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={format(new Date(), "EEEE, MMM d")}
        title={<>Hello, {student.name.split(" ")[0]}.</>}
        description={`Section ${sectionById(student.sectionId)?.name} · Roll ${student.rollNumber}`}
      />

      {/* Next up — hero card */}
      {upNext ? (
        <Reveal>
          <Card className="wash-teal border-border/70 transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-[0_18px_44px_-18px_hsl(var(--ink)/0.16)]">
            <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-8">
              <div>
                <p className="ornament text-xs">Up next</p>
                <h2 className="mt-1 font-display text-3xl tracking-tight md:text-4xl">
                  {upNextSubject?.name}
                  <span className="ml-2 font-normal italic text-muted-foreground">
                    — Lesson {upNext.topic?.split("Lesson ")[1]}
                  </span>
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {format(new Date(upNext.start), "HH:mm")} – {format(new Date(upNext.end), "HH:mm")} ·
                  Room {upNext.room}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="teal">
                  <Video className="h-4 w-4" /> Join lecture
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/student/courses">Open course</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <div>
                <CardTitle>Today's classes</CardTitle>
                <CardDescription>Six periods · 08:00–14:00</CardDescription>
              </div>
              <Badge variant="muted">{sectionById(student.sectionId)?.name}</Badge>
            </div>
          </CardHeader>
          <CardContent className="divide-y divide-border/60 p-0">
            {todaySessions.map((s) => {
              const subject = subjectById(s.subjectId);
              const start = new Date(s.start);
              const end = new Date(s.end);
              const isNow = +start <= nowMs && +end >= nowMs;
              const isPast = +end < nowMs;
              return (
                <div key={s.id} className="grid grid-cols-[80px_1fr_auto] items-center gap-4 p-4">
                  <div>
                    <div className="font-mono text-sm tabular-nums">{format(start, "HH:mm")}</div>
                    <div className="text-xs text-muted-foreground">{format(end, "HH:mm")}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-medium">{subject?.name}</span>
                      <span className="text-xs text-muted-foreground">Room {s.room}</span>
                      {isNow ? <Badge variant="teal">Now</Badge> : null}
                      {isPast ? <Badge variant="muted">Done</Badge> : null}
                    </div>
                  </div>
                  <div
                    aria-hidden
                    className="h-6 w-1 rounded-full"
                    style={{ background: subject?.color }}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-end justify-between">
                <CardTitle>Due soon</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/student/due">
                    All <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {due.map((a) => {
                const daysUntil = Math.ceil(
                  (new Date(a.dueAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                );
                return (
                  <div key={a.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="line-clamp-1 text-sm font-medium">{a.title}</p>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {daysUntil <= 0 ? "Today" : `${daysUntil}d`}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {a.points} pts · due {format(new Date(a.dueAt), "MMM d")}
                    </p>
                    <Progress value={daysUntil <= 1 ? 90 : daysUntil <= 3 ? 60 : 30} />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-deep" />
                Practice nudge
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">
                You're 3 questions away from finishing the{" "}
                <span className="font-medium">Quadratic equations</span> set.
              </p>
              <Button variant="teal" size="sm" className="mt-3" asChild>
                <Link to="/student/practice">Continue practice</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {kudos.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-rose-deep" /> Noticed this week
                </CardTitle>
                <CardDescription>
                  Quiet recognition from your teachers and classmates. No pings, no streaks.
                </CardDescription>
              </div>
              <span className="text-xs text-muted-foreground">{kudos.length} this week</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {kudos.slice(0, 3).map((k) => {
              const theme = themeMeta(k.theme);
              const sender = teacherById(k.fromId) ?? mockStore.students.find((s) => s.id === k.fromId);
              return (
                <div key={k.id} className="rounded-md border border-border/70 bg-card p-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full"
                      style={{ background: theme.color }}
                    />
                    <span className="uppercase tracking-wider">{theme.label}</span>
                    <span>·</span>
                    <span>from {sender?.name ?? "a classmate"}</span>
                  </div>
                  <p className="mt-2 font-display text-lg leading-snug">"{k.body}"</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <CardTitle>Pick up where you left off</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/student/courses">
                All courses <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {courses.map((c) => {
            const subject = subjectById(c.subjectId);
            return (
              <Link
                key={c.id}
                to={`/student/courses/${c.id}`}
                className="group block overflow-hidden rounded-lg border border-border/70 transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div
                  className="h-20 w-full"
                  style={{
                    background: `linear-gradient(135deg, ${subject?.color}, hsl(var(--card)))`,
                  }}
                  aria-hidden
                />
                <div className="p-4">
                  <p className="ornament text-[11px]">{subject?.code}</p>
                  <p className="mt-0.5 font-display text-base tracking-tight">{c.title}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3 w-3" /> {c.lessonsCount} lessons
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ClipboardList className="h-3 w-3" /> 4 assignments
                    </span>
                  </div>
                  <Progress value={35} className="mt-3" />
                </div>
              </Link>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
