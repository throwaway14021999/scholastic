import { useMemo, useState } from "react";
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isToday,
  startOfMonth,
  startOfWeek,
  subDays,
} from "date-fns";
import {
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { store, subjectById } from "@/mock/seed";
import type { AttendanceStatus } from "@/mock/types";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<string, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  excused: "Excused",
};

type DayStatus = AttendanceStatus | "off" | "future";

export default function StudentAttendance() {
  const user = useCurrentUser();
  const student = useMemo(
    () => store.students.find((s) => s.id === user.id) ?? store.students[0]!,
    [user.id],
  );

  // Deterministic faux schedule keyed by date — would be real records in prod
  const statusFor = (day: Date): DayStatus => {
    const seed = day.getDate() * 7 + day.getMonth();
    const today = new Date();
    if (day > today) return "future";
    if (day.getDay() === 0 || day.getDay() === 6) return "off";
    const r = (seed * 13 + (student.rollNumber || 1)) % 100;
    if (r < 88) return "present";
    if (r < 94) return "late";
    if (r < 98) return "absent";
    return "excused";
  };

  const today = new Date();
  const monthDays = eachDayOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });
  // Align grid Monday-first
  const firstWeekday = (monthDays[0]!.getDay() + 6) % 7;

  const monthCounts = monthDays.reduce(
    (acc, d) => {
      const k = statusFor(d);
      acc[k] = (acc[k] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  const monthSchoolDays =
    (monthCounts.present ?? 0) +
    (monthCounts.late ?? 0) +
    (monthCounts.absent ?? 0) +
    (monthCounts.excused ?? 0);
  const monthRate =
    monthSchoolDays > 0 ? Math.round(((monthCounts.present ?? 0) / monthSchoolDays) * 100) : 0;

  // Today panel — synthesize per-session attendance for today
  const todaySessions = useMemo(
    () =>
      store.classSessions
        .filter((s) => s.sectionId === student.sectionId)
        .sort((a, b) => +new Date(a.start) - +new Date(b.start)),
    [student.sectionId],
  );
  const todayStatus = statusFor(today);
  const todaySessionStatuses = todaySessions.map((s, i) => {
    const seed = (s.id.length + i) * 11;
    let perSession: AttendanceStatus;
    if (todayStatus === "absent") perSession = "absent";
    else if (todayStatus === "late" && i === 0) perSession = "late";
    else if (todayStatus === "excused") perSession = "excused";
    else perSession = (seed * 17) % 100 < 92 ? "present" : "late";
    return { session: s, status: perSession };
  });

  // Week strip
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }).map((_, i) => addDays(weekStart, i));

  // Patterns
  const patterns = useMemo(() => {
    const out: { id: string; tone: "amber" | "sage" | "rose"; text: string; icon: "down" | "up" }[] = [];
    // Late on Mondays?
    const past = Array.from({ length: 30 }).map((_, i) => subDays(today, i + 1));
    const mondays = past.filter((d) => d.getDay() === 1);
    const lateMondays = mondays.filter((d) => statusFor(d) === "late").length;
    if (lateMondays >= 3) {
      out.push({
        id: "mon",
        tone: "amber",
        icon: "down",
        text: `You've been late on ${lateMondays} of the last ${mondays.length} Mondays — try setting an alarm.`,
      });
    }
    const presentCount = past.filter((d) => statusFor(d) === "present").length;
    const total = past.filter((d) => statusFor(d) !== "off" && statusFor(d) !== "future").length;
    const rate = total > 0 ? presentCount / total : 0;
    if (rate >= 0.95) {
      out.push({
        id: "high",
        tone: "sage",
        icon: "up",
        text: "Strong attendance this term — keep it up.",
      });
    } else if (rate < 0.85) {
      out.push({
        id: "low",
        tone: "rose",
        icon: "down",
        text: "Attendance has dipped below 85% this term — your homeroom teacher may reach out.",
      });
    }
    return out;
  }, [statusFor, today]);

  // YTD trend (last 12 weeks)
  const ytd = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => {
        const wkStart = subDays(today, (11 - i) * 7);
        const days = Array.from({ length: 5 }).map((_, j) => addDays(wkStart, j));
        const counts = days.reduce(
          (acc, d) => {
            const k = statusFor(d);
            acc[k] = (acc[k] ?? 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        );
        const totalForWeek =
          (counts.present ?? 0) +
          (counts.late ?? 0) +
          (counts.absent ?? 0) +
          (counts.excused ?? 0);
        const rate =
          totalForWeek > 0
            ? Math.round(((counts.present ?? 0) / totalForWeek) * 100)
            : 0;
        return { week: format(wkStart, "MMM d"), rate };
      }),
    [statusFor, today],
  );

  const [drillDay, setDrillDay] = useState<Date | null>(null);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Attendance"
        title="Where you've been"
        description="Today first. Then the week. Then the month. No nags."
      />

      {/* Today panel */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <CardTitle as="h2" className="flex items-center gap-2">
                <CalendarCheck2 className="h-4 w-4" /> Today —{" "}
                <span className="font-normal text-muted-foreground">
                  {format(today, "EEEE, MMM d")}
                </span>
              </CardTitle>
              <CardDescription>
                {todayStatus === "present"
                  ? "All clear so far."
                  : todayStatus === "late"
                  ? "You were late this morning."
                  : todayStatus === "absent"
                  ? "Marked absent."
                  : todayStatus === "excused"
                  ? "Marked excused."
                  : todayStatus === "off"
                  ? "Off day — no classes scheduled."
                  : "Waiting on today's marks."}
              </CardDescription>
            </div>
            <StatusBadge status={todayStatus} />
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {todayStatus === "off" || todayStatus === "future" ? (
            <p className="rounded-md border border-dashed border-border/70 p-4 text-sm text-muted-foreground">
              No school today. Rest well.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {todaySessionStatuses.map(({ session, status }) => {
                const subject = subjectById(session.subjectId);
                return (
                  <li
                    key={session.id}
                    className="grid grid-cols-[60px_1fr_auto] items-center gap-3 rounded-md border border-border/70 p-2.5"
                  >
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {format(new Date(session.start), "HH:mm")}
                    </span>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className="h-2 w-2 rounded-full"
                        style={{ background: subject?.color }}
                      />
                      <span className="text-sm">{subject?.name}</span>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Room {session.room}
                      </span>
                    </div>
                    <StatusBadge status={status} />
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* This week strip */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">This week</CardTitle>
          <CardDescription>Tap a day for details.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2">
            {weekDays.map((d) => {
              const s = statusFor(d);
              const isFuture = s === "future";
              const isCurrent = isToday(d);
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => !isFuture && setDrillDay(d)}
                  disabled={isFuture}
                  aria-label={`${format(d, "EEEE, MMM d")} — ${STATUS_LABEL[s] ?? "no class"}`}
                  className={cn(
                    "flex flex-col items-start gap-1 rounded-md border p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3",
                    "min-h-[80px]",
                    s === "present" && "border-sage/40 bg-sage/10 text-sage-deep",
                    s === "late" && "border-amber/40 bg-amber/10 text-amber-deep",
                    s === "absent" && "border-rose/40 bg-rose/10 text-rose-deep",
                    s === "excused" && "border-border bg-muted text-muted-foreground",
                    (s === "off" || s === "future") && "border-dashed border-border/60 bg-card/40 text-muted-foreground/60",
                    isCurrent && "ring-2 ring-ring",
                  )}
                >
                  <span className="text-[10px] uppercase tracking-wider">{format(d, "EEE")}</span>
                  <span className="font-display text-xl tracking-tight tabular-nums">
                    {format(d, "d")}
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider">
                    {isFuture ? "—" : STATUS_LABEL[s] ?? "—"}
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Patterns — only render when patterns fire */}
      {patterns.length ? (
        <Card>
          <CardHeader>
            <CardTitle as="h2" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-deep" /> Patterns we noticed
            </CardTitle>
            <CardDescription>Private to you. We never share these.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {patterns.map((p) => (
              <div
                key={p.id}
                className={cn(
                  "flex items-start gap-2 rounded-md border p-3 text-sm",
                  p.tone === "sage" && "border-sage/30 bg-sage/5",
                  p.tone === "amber" && "border-amber/30 bg-amber/5",
                  p.tone === "rose" && "border-rose/30 bg-rose/5",
                )}
              >
                {p.icon === "up" ? (
                  <TrendingUp className="mt-0.5 h-4 w-4 text-sage-deep" />
                ) : (
                  <TrendingDown className="mt-0.5 h-4 w-4 text-amber-deep" />
                )}
                <span>{p.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {/* This month — KPIs + calendar */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard
          label="Present"
          value={monthCounts.present ?? 0}
          trend={{ value: `${monthRate}%`, tone: "sage" }}
        />
        <StatCard label="Late" value={monthCounts.late ?? 0} trend={{ value: "watch", tone: "amber" }} />
        <StatCard label="Absent" value={monthCounts.absent ?? 0} />
        <StatCard label="Excused" value={monthCounts.excused ?? 0} />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle as="h2" className="flex items-center gap-2">
              <CalendarCheck2 className="h-4 w-4" /> {format(today, "MMMM yyyy")}
            </CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 text-center text-[9px] uppercase tracking-wider text-muted-foreground sm:gap-2 sm:text-[10px]">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1 sm:gap-2">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`pad-${i}`} aria-hidden />
            ))}
            {monthDays.map((d) => {
              const s = statusFor(d);
              const clickable = s !== "off" && s !== "future";
              const Tag = clickable ? "button" : "div";
              return (
                <Tag
                  key={d.toISOString()}
                  onClick={clickable ? () => setDrillDay(d) : undefined}
                  className={cn(
                    "flex aspect-square flex-col items-center justify-between rounded-md border p-1 text-xs sm:p-1.5",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    s === "present" && "border-sage/40 bg-sage/10 text-sage-deep",
                    s === "late" && "border-amber/40 bg-amber/10 text-amber-deep",
                    s === "absent" && "border-rose/40 bg-rose/10 text-rose-deep",
                    s === "excused" && "border-border bg-muted text-muted-foreground",
                    (s === "off" || s === "future") && "border-dashed border-border/60 text-muted-foreground/50",
                    isSameDay(d, today) && "ring-2 ring-ring",
                  )}
                  aria-label={`${format(d, "EEEE, MMM d")} — ${STATUS_LABEL[s] ?? "no class"}`}
                >
                  <span className="tabular-nums sm:text-sm">{format(d, "d")}</span>
                  <span className="hidden text-[9px] font-medium uppercase tracking-wider sm:inline">
                    {STATUS_LABEL[s] ?? (s === "off" ? "—" : "")}
                  </span>
                </Tag>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="sage">present</Badge>
            <Badge variant="amber">late</Badge>
            <Badge variant="rose">absent</Badge>
            <Badge variant="muted">excused / off</Badge>
          </div>
        </CardContent>
      </Card>

      {/* YTD trend */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Last 12 weeks</CardTitle>
          <CardDescription>Weekly attendance rate.</CardDescription>
        </CardHeader>
        <CardContent className="h-[220px] sm:h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ytd}>
              <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                domain={[60, 100]}
                tickFormatter={(v) => `${v}%`}
              />
              <ChartTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(v: number) => [`${v}%`, "Rate"]}
              />
              <Line
                type="monotone"
                dataKey="rate"
                stroke="hsl(var(--teal-deep))"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Day drilldown sheet */}
      <Sheet open={!!drillDay} onOpenChange={(o) => !o && setDrillDay(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl border-t sm:side-right">
          {drillDay ? (
            <DayDrillContent day={drillDay} statusFor={statusFor} sectionId={student.sectionId} />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function StatusBadge({ status }: { status: DayStatus }) {
  switch (status) {
    case "present":
      return <Badge variant="sage">present</Badge>;
    case "late":
      return <Badge variant="amber">late</Badge>;
    case "absent":
      return <Badge variant="rose">absent</Badge>;
    case "excused":
      return <Badge variant="muted">excused</Badge>;
    default:
      return <Badge variant="muted">—</Badge>;
  }
}

function DayDrillContent({
  day,
  statusFor,
  sectionId,
}: {
  day: Date;
  statusFor: (d: Date) => DayStatus;
  sectionId: string;
}) {
  const status = statusFor(day);
  const sessions = store.classSessions
    .filter((s) => s.sectionId === sectionId)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start));

  return (
    <>
      <SheetHeader>
        <SheetTitle>{format(day, "EEEE, MMMM d")}</SheetTitle>
        <SheetDescription>Per-session view for this day.</SheetDescription>
      </SheetHeader>
      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          <span className="text-xs text-muted-foreground">
            {status === "present"
              ? "All sessions attended"
              : status === "late"
              ? "Arrived late"
              : status === "absent"
              ? "Absent all day"
              : status === "excused"
              ? "Excused (school event)"
              : "No school"}
          </span>
        </div>
        {(status === "off" || status === "future") ? null : (
          <ul className="mt-3 space-y-1.5">
            {sessions.map((s) => {
              const subject = subjectById(s.subjectId);
              return (
                <li
                  key={s.id}
                  className="grid grid-cols-[60px_1fr_auto] items-center gap-3 rounded-md border border-border/70 p-2.5"
                >
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {format(new Date(s.start), "HH:mm")}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full"
                      style={{ background: subject?.color }}
                    />
                    <span className="text-sm">{subject?.name}</span>
                  </div>
                  <Badge
                    variant={
                      status === "absent"
                        ? "rose"
                        : status === "late"
                        ? "amber"
                        : status === "excused"
                        ? "muted"
                        : "sage"
                    }
                  >
                    {status}
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
