import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format, isToday, isYesterday, subDays } from "date-fns";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCheck,
  ChevronRight,
  Clock,
  Sparkles,
  UserCog,
  Wifi,
  X,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { Separator } from "@/components/ui/separator";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { carryOverHintsForTeacher } from "@/mock/attendance";
import {
  store,
  sectionById,
  studentsInSection,
  subjectById,
} from "@/mock/seed";
import type { ClassSession } from "@/mock/types";
import { cn } from "@/lib/utils";
import { LateArrivalDialog } from "./LateArrivalDialog";

type Tab = "today" | "yesterday" | "week";

type Hint = {
  sessionId: string;
  absentEarlier: number;
  lateEarlier: number;
  accommodationsCount: number;
};

export default function TeacherAttendance() {
  const user = useCurrentUser();
  const teacher = useMemo(
    () => store.teachers.find((t) => t.id === user.id) ?? store.teachers[0]!,
    [user.id],
  );

  const allSessions = useMemo(
    () =>
      store.classSessions
        .filter((s) => s.teacherId === teacher.id)
        .sort((a, b) => +new Date(a.start) - +new Date(b.start)),
    [teacher.id],
  );

  const [tab, setTab] = useState<Tab>("today");
  const [lateOpen, setLateOpen] = useState(false);
  const [hints, setHints] = useState<Map<string, Hint>>(new Map());

  useEffect(() => {
    carryOverHintsForTeacher(teacher.id).then(setHints);
  }, [teacher.id]);

  const grouped = useMemo(() => {
    const today: ClassSession[] = [];
    const yesterday: ClassSession[] = [];
    const week: ClassSession[] = [];
    const now = new Date();
    for (const s of allSessions) {
      const d = new Date(s.start);
      if (isToday(d)) today.push(s);
      else if (isYesterday(d)) yesterday.push(s);
      else if (d > subDays(now, 7) && d < now) week.push(s);
    }
    return { today, yesterday, week };
  }, [allSessions]);

  const visible = grouped[tab];

  const todayStats = useMemo(() => {
    const nowMs = Date.now();
    const todays = grouped.today;
    const past = todays.filter((s) => new Date(s.end).getTime() < nowMs);
    const taken = past.filter((s) =>
      store.attendance.some((a) => a.classSessionId === s.id),
    );
    const missing = past.length - taken.length;
    const upcoming = todays.filter((s) => new Date(s.start).getTime() > nowMs);
    const live = todays.find(
      (s) =>
        new Date(s.start).getTime() <= nowMs && new Date(s.end).getTime() >= nowMs,
    );

    // Aggregate of today's marks for KPI
    const todayIds = new Set(todays.map((s) => s.id));
    const records = store.attendance.filter((r) => todayIds.has(r.classSessionId));
    const present = records.filter((r) => r.status === "present").length;
    const late = records.filter((r) => r.status === "late").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const totalMarks = records.length || 1;

    return {
      totalClasses: todays.length,
      taken: taken.length,
      missing,
      upcoming: upcoming.length,
      liveSession: live,
      avgRate: present / totalMarks,
      present,
      late,
      absent,
    };
  }, [grouped]);

  const nextLabel =
    tab === "today" ? "Today" : tab === "yesterday" ? "Yesterday" : "Earlier this week";

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Attendance"
        title="Take attendance"
        description="Open a class to take roll. Phone-first — ⏎ saves and walks you to the next class."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setLateOpen(true)}>
              <Clock className="h-4 w-4" />
              <span className="hidden sm:inline">Late arrival</span>
              <span className="sm:hidden">Late</span>
            </Button>
            {todayStats.liveSession ? (
              <Button variant="teal" size="sm" asChild>
                <Link to={`/teacher/attendance/${todayStats.liveSession.id}`}>
                  Open live class <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      {/* Live class card — only when a session is happening now */}
      {todayStats.liveSession ? (
        <LiveSessionCard session={todayStats.liveSession} hint={hints.get(todayStats.liveSession.id)} />
      ) : null}

      {/* KPI strip — today's at-a-glance */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          label="Classes today"
          value={todayStats.totalClasses}
          icon={<CalendarCheck2 className="h-4 w-4" />}
          hint={`${todayStats.upcoming} still upcoming`}
        />
        <StatCard
          label="Taken"
          value={`${todayStats.taken}/${todayStats.totalClasses}`}
          trend={{
            value: todayStats.missing > 0 ? "missing" : "all in",
            tone: todayStats.missing > 0 ? "amber" : "sage",
          }}
        />
        <StatCard
          label="Avg presence"
          value={
            todayStats.taken > 0
              ? `${Math.round(todayStats.avgRate * 100)}%`
              : "—"
          }
          icon={<Wifi className="h-4 w-4" />}
        />
        <StatCard
          label="Marks today"
          value={todayStats.present + todayStats.late + todayStats.absent}
          trend={{
            value: `${todayStats.late} late · ${todayStats.absent} absent`,
            tone: "muted",
          }}
        />
      </div>

      {/* Day tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList>
          <TabsTrigger value="today">Today · {grouped.today.length}</TabsTrigger>
          <TabsTrigger value="yesterday">Yesterday · {grouped.yesterday.length}</TabsTrigger>
          <TabsTrigger value="week">Earlier · {grouped.week.length}</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="space-y-3">
          {visible.length === 0 ? (
            <EmptyState
              icon={<CalendarCheck2 className="h-4 w-4" />}
              title={`No classes ${nextLabel.toLowerCase()}`}
              description="When a class is on, you'll see it here with a Take attendance shortcut."
            />
          ) : (
            <SessionList
              sessions={visible}
              hints={hints}
              showStatusTimeline={tab === "today"}
              isHistory={tab !== "today"}
            />
          )}
        </TabsContent>
      </Tabs>

      <div className="text-[11px] text-muted-foreground">
        Tip: <Kbd>⌘K</Kbd> opens search · attendance shortcuts are <Kbd>Space</Kbd> /{" "}
        <Kbd>P</Kbd>/<Kbd>A</Kbd>/<Kbd>L</Kbd>/<Kbd>E</Kbd> inside a session.
      </div>

      <LateArrivalDialog
        open={lateOpen}
        onOpenChange={setLateOpen}
        defaultSessionId={todayStats.liveSession?.id}
      />
    </div>
  );
}

function SessionList({
  sessions,
  hints,
  showStatusTimeline,
  isHistory,
}: {
  sessions: ClassSession[];
  hints: Map<string, Hint>;
  showStatusTimeline: boolean;
  isHistory: boolean;
}) {
  const nowMs = Date.now();
  return (
    <div className="space-y-2.5">
      {sessions.map((s) => {
        const section = sectionById(s.sectionId);
        const subject = subjectById(s.subjectId);
        const start = new Date(s.start);
        const end = new Date(s.end);
        const isLive = +start <= nowMs && +end >= nowMs;
        const isPast = +end < nowMs;
        const taken = store.attendance.some((a) => a.classSessionId === s.id);
        const hint = hints.get(s.id);
        const expected = studentsInSection(s.sectionId).length;

        // Build mini-stats if attendance was taken
        let snapshot: { present: number; late: number; absent: number } | null = null;
        if (taken) {
          const records = store.attendance.filter((r) => r.classSessionId === s.id);
          snapshot = {
            present: records.filter((r) => r.status === "present").length,
            late: records.filter((r) => r.status === "late").length,
            absent: records.filter((r) => r.status === "absent").length,
          };
        }

        return (
          <Card key={s.id}>
            <CardContent className="p-0">
              <Link
                to={`/teacher/attendance/${s.id}`}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:gap-4"
              >
                {/* Time block */}
                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-start sm:gap-1">
                  <div>
                    <div className="font-mono text-sm tabular-nums">
                      {format(start, "HH:mm")}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {format(end, "HH:mm")}
                    </div>
                  </div>
                </div>

                <div
                  aria-hidden
                  className="hidden h-12 w-1 rounded-full sm:block"
                  style={{ background: subject?.color }}
                />

                {/* Main */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{subject?.name}</span>
                    <Badge variant="muted">{section?.name}</Badge>
                    <span className="text-xs text-muted-foreground">Room {s.room}</span>
                  </div>

                  {/* Hints row */}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    {showStatusTimeline && hint && hint.absentEarlier > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-deep">
                        <Sparkles className="h-3 w-3" />
                        {hint.absentEarlier} absent earlier today
                      </span>
                    ) : null}
                    {hint && hint.accommodationsCount > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <UserCog className="h-3 w-3" />
                        {hint.accommodationsCount} accommodation
                        {hint.accommodationsCount === 1 ? "" : "s"}
                      </span>
                    ) : null}
                    {!hint || (hint.absentEarlier === 0 && hint.lateEarlier === 0) ? (
                      <span className="text-muted-foreground/80">
                        {expected} students on the roll
                      </span>
                    ) : null}
                  </div>

                  {/* Snapshot when saved */}
                  {snapshot ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-sage/30 bg-sage/10 px-1.5 py-0.5 text-[10px] font-medium text-sage-deep">
                        <CheckCheck className="h-3 w-3" /> {snapshot.present} present
                      </span>
                      {snapshot.late > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber/30 bg-amber/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-deep">
                          <Clock className="h-3 w-3" /> {snapshot.late} late
                        </span>
                      ) : null}
                      {snapshot.absent > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rose/30 bg-rose/10 px-1.5 py-0.5 text-[10px] font-medium text-rose-deep">
                          <X className="h-3 w-3" /> {snapshot.absent} absent
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {/* Status + CTA */}
                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <SessionStatus isLive={isLive} isPast={isPast} taken={taken} isHistory={isHistory} />
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
              </Link>

              {/* Live shortcut row */}
              {isLive && !taken ? (
                <div className="border-t border-border/70 px-4 py-2 sm:flex sm:items-center sm:justify-between">
                  <span className="text-xs text-muted-foreground">
                    Class is in session — open to mark roll.
                  </span>
                  <div className="mt-1 flex gap-2 sm:mt-0">
                    <Button variant="teal" size="sm" asChild>
                      <Link to={`/teacher/attendance/${s.id}`}>
                        <CheckCheck className="h-3.5 w-3.5" /> Quick-take
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : null}

              {/* Edit-after-save hint */}
              {isHistory && taken ? (
                <div className="border-t border-border/70 px-4 py-2 text-[11px] text-muted-foreground">
                  Edits to historical marks are audit-logged. Soft-locked 7 days after end.
                </div>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function LiveSessionCard({
  session,
  hint,
}: {
  session: ClassSession;
  hint?: Hint;
}) {
  const section = sectionById(session.sectionId);
  const subject = subjectById(session.subjectId);
  const total = studentsInSection(session.sectionId).length;
  const taken = store.attendance.some((a) => a.classSessionId === session.id);

  return (
    <Card className="overflow-hidden border-teal/40 bg-teal/5">
      <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
              Live
            </span>
            <Badge variant="muted">{section?.name}</Badge>
          </div>
          <p className="mt-1 font-display text-xl tracking-tight sm:text-2xl">
            {subject?.name}
          </p>
          <p className="text-xs text-muted-foreground">
            Room {session.room} ·{" "}
            {format(new Date(session.start), "HH:mm")} –{" "}
            {format(new Date(session.end), "HH:mm")} · {total} on roll
          </p>
          {hint && (hint.absentEarlier > 0 || hint.lateEarlier > 0) ? (
            <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-deep">
              <Sparkles className="h-3 w-3" />
              Heads up: {hint.absentEarlier} absent in earlier periods today
              {hint.lateEarlier > 0 ? `, ${hint.lateEarlier} late` : ""}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          {taken ? (
            <Badge variant="sage">Attendance saved</Badge>
          ) : (
            <Badge variant="amber">Not taken yet</Badge>
          )}
          <Button variant="teal" size="lg" asChild>
            <Link to={`/teacher/attendance/${session.id}`}>
              {taken ? "Edit attendance" : "Take attendance"} <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SessionStatus({
  isLive,
  isPast,
  taken,
  isHistory,
}: {
  isLive: boolean;
  isPast: boolean;
  taken: boolean;
  isHistory: boolean;
}) {
  if (isLive) return <Badge variant="teal">Now</Badge>;
  if (isHistory)
    return taken ? <Badge variant="sage">Saved</Badge> : <Badge variant="amber">Not taken</Badge>;
  if (isPast && taken) return <Badge variant="sage">Saved</Badge>;
  if (isPast && !taken) return <Badge variant="amber">Missing</Badge>;
  return <Badge variant="muted">Upcoming</Badge>;
}

void Separator;
