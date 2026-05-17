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
  FileText,
  MessageSquarePlus,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/ui/stat-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REASON_LABELS } from "@/mock/attendance";
import { store, sectionById } from "@/mock/seed";
import type { AttendanceReasonCode, AttendanceStatus } from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

const STATUS_LABEL: Record<string, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  excused: "Excused",
};

type DayStatus = AttendanceStatus | "off" | "future";

export default function ParentAttendance() {
  const kids = useMemo(() => [store.students[2]!, store.students[57]!], []);
  const [activeKidId, setActiveKidId] = useState(kids[0]!.id);
  const [explainOpen, setExplainOpen] = useState(false);
  const [explainDay, setExplainDay] = useState<Date | null>(null);
  const [drillDay, setDrillDay] = useState<Date | null>(null);

  const kid = kids.find((k) => k.id === activeKidId)!;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Attendance"
        title="Your kids, day by day"
        description="Open any day to see details. Tap Explain to send a note to the homeroom teacher."
        actions={
          <Button
            variant="teal"
            size="sm"
            onClick={() => {
              setExplainDay(new Date());
              setExplainOpen(true);
            }}
          >
            <MessageSquarePlus className="h-4 w-4" /> Explain absence
          </Button>
        }
      />

      {/* Kid selector: tabs on lg, select on mobile */}
      <div className="lg:hidden">
        <Label className="sr-only">Pick a child</Label>
        <Select value={activeKidId} onValueChange={setActiveKidId}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {kids.map((k) => (
              <SelectItem key={k.id} value={k.id}>
                {k.name} · {sectionById(k.sectionId)?.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="hidden lg:block">
        <Tabs value={activeKidId} onValueChange={setActiveKidId}>
          <TabsList>
            {kids.map((k) => (
              <TabsTrigger key={k.id} value={k.id}>
                <Avatar className="-ml-1 h-5 w-5">
                  <AvatarFallback
                    className="text-[9px]"
                    style={{ backgroundColor: k.avatarColor }}
                  >
                    {initials(k.name)}
                  </AvatarFallback>
                </Avatar>
                {k.name.split(" ")[0]} · {sectionById(k.sectionId)?.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {kids.map((k) => (
            <TabsContent key={k.id} value={k.id}>
              <KidAttendanceView
                kid={k}
                onExplain={(d) => {
                  setExplainDay(d);
                  setExplainOpen(true);
                }}
                onDrill={setDrillDay}
              />
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <div className="lg:hidden">
        <KidAttendanceView
          kid={kid}
          onExplain={(d) => {
            setExplainDay(d);
            setExplainOpen(true);
          }}
          onDrill={setDrillDay}
        />
      </div>

      {/* Drilldown sheet */}
      <Sheet open={!!drillDay} onOpenChange={(o) => !o && setDrillDay(null)}>
        <SheetContent side="bottom" className="rounded-t-2xl border-t sm:side-right">
          {drillDay ? (
            <>
              <SheetHeader>
                <SheetTitle>{format(drillDay, "EEEE, MMMM d")}</SheetTitle>
                <SheetDescription>What we know about this day for {kid.name.split(" ")[0]}.</SheetDescription>
              </SheetHeader>
              <div className="mt-4 space-y-3 text-sm">
                <p className="text-muted-foreground">
                  Per-session details would appear here. Tap below to submit an explanation that
                  goes to the homeroom teacher.
                </p>
                <Button
                  variant="teal"
                  className="w-full"
                  onClick={() => {
                    setExplainDay(drillDay);
                    setExplainOpen(true);
                    setDrillDay(null);
                  }}
                >
                  <MessageSquarePlus className="h-4 w-4" /> Explain this day
                </Button>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Explain absence composer */}
      <ExplainAbsenceSheet
        open={explainOpen}
        onOpenChange={setExplainOpen}
        day={explainDay ?? new Date()}
        kidName={kid.name.split(" ")[0]}
      />
    </div>
  );
}

function KidAttendanceView({
  kid,
  onExplain,
  onDrill,
}: {
  kid: typeof store.students[number];
  onExplain: (d: Date) => void;
  onDrill: (d: Date) => void;
}) {
  const statusFor = (day: Date): DayStatus => {
    const seed = day.getDate() * 7 + day.getMonth();
    const today = new Date();
    if (day > today) return "future";
    if (day.getDay() === 0 || day.getDay() === 6) return "off";
    const r = (seed * 13 + (kid.rollNumber || 1)) % 100;
    if (r < 88) return "present";
    if (r < 94) return "late";
    if (r < 98) return "absent";
    return "excused";
  };

  const today = new Date();
  const monthDays = eachDayOfInterval({
    start: startOfMonth(today),
    end: endOfMonth(today),
  });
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
    monthSchoolDays > 0
      ? Math.round(((monthCounts.present ?? 0) / monthSchoolDays) * 100)
      : 0;

  const todayStatus = statusFor(today);
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 5 }).map((_, i) => addDays(weekStart, i));

  // Past month at-a-glance
  const recentAbsent = useMemo(() => {
    const past = Array.from({ length: 30 }).map((_, i) => subDays(today, i + 1));
    return past.filter((d) => statusFor(d) === "absent").length;
  }, [today, statusFor]);

  return (
    <div className="space-y-6">
      {/* Today */}
      <Card>
        <CardHeader>
          <div className="flex items-end justify-between gap-3">
            <div>
              <CardTitle as="h2" className="flex items-center gap-2">
                <CalendarCheck2 className="h-4 w-4" /> Today
              </CardTitle>
              <CardDescription>
                {todayStatus === "present"
                  ? `${kid.name.split(" ")[0]} is in school.`
                  : todayStatus === "late"
                  ? `${kid.name.split(" ")[0]} arrived late this morning.`
                  : todayStatus === "absent"
                  ? `${kid.name.split(" ")[0]} is marked absent.`
                  : todayStatus === "excused"
                  ? `${kid.name.split(" ")[0]} is excused.`
                  : "No classes today."}
              </CardDescription>
            </div>
            <StatusBadge status={todayStatus} />
          </div>
        </CardHeader>
        {todayStatus === "absent" ? (
          <CardContent>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onExplain(today)}
            >
              <MessageSquarePlus className="h-3.5 w-3.5" /> Explain today's absence
            </Button>
          </CardContent>
        ) : null}
      </Card>

      {/* KPIs */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard label="This month" value={`${monthRate}%`} trend={{ value: "school days", tone: "sage" }} />
        <StatCard label="Absent" value={monthCounts.absent ?? 0} />
        <StatCard label="Late" value={monthCounts.late ?? 0} />
        <StatCard
          label="Last 30 days"
          value={recentAbsent}
          trend={{ value: recentAbsent > 2 ? "watch" : "healthy", tone: recentAbsent > 2 ? "amber" : "sage" }}
        />
      </div>

      {/* Week strip */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">This week</CardTitle>
          <CardDescription>Tap any day for details.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2">
            {weekDays.map((d) => {
              const s = statusFor(d);
              const isFuture = s === "future";
              const current = isToday(d);
              return (
                <button
                  key={d.toISOString()}
                  onClick={() => !isFuture && onDrill(d)}
                  disabled={isFuture}
                  className={cn(
                    "flex min-h-[80px] flex-col items-start gap-1 rounded-md border p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    s === "present" && "border-sage/40 bg-sage/10 text-sage-deep",
                    s === "late" && "border-amber/40 bg-amber/10 text-amber-deep",
                    s === "absent" && "border-rose/40 bg-rose/10 text-rose-deep",
                    s === "excused" && "border-border bg-muted text-muted-foreground",
                    (s === "off" || s === "future") && "border-dashed border-border/60 text-muted-foreground/60",
                    current && "ring-2 ring-ring",
                  )}
                  aria-label={`${format(d, "EEEE, MMM d")} — ${STATUS_LABEL[s] ?? "no class"}`}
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

      {/* Month calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle as="h2">{format(today, "MMMM yyyy")}</CardTitle>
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
                  onClick={clickable ? () => onDrill(d) : undefined}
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

function ExplainAbsenceSheet({
  open,
  onOpenChange,
  day,
  kidName,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  day: Date;
  kidName: string;
}) {
  const [reason, setReason] = useState<AttendanceReasonCode>("sick");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const close = () => {
    onOpenChange(false);
    setNote("");
    setReason("sick");
  };

  const onSubmit = async () => {
    setSubmitting(true);
    setTimeout(() => {
      toast({
        title: "Explanation submitted",
        description: `${kidName} · ${format(day, "MMM d")} marked "pending teacher review."`,
      });
      setSubmitting(false);
      close();
    }, 500);
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (!o ? close() : onOpenChange(o))}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> Explain absence
          </SheetTitle>
          <SheetDescription>
            For {kidName} on {format(day, "EEEE, MMM d")}. Your homeroom teacher will see this and
            mark the day "excused" if accepted.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-4">
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Reason</Label>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {(Object.keys(REASON_LABELS) as AttendanceReasonCode[])
                .filter((c) => c !== "unexplained")
                .map((c) => (
                  <button
                    key={c}
                    onClick={() => setReason(c)}
                    aria-pressed={reason === c}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      reason === c
                        ? "border-ink bg-ink text-cream"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {REASON_LABELS[c]}
                  </button>
                ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ex-note">Note to the teacher (optional)</Label>
            <textarea
              id="ex-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Will return tomorrow with a doctor's note for the school office."
              className="min-h-[100px] w-full rounded-md border border-input bg-background p-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            />
          </div>

          <div className="rounded-md border border-border/70 bg-muted/40 p-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Pending review.</span> Until your homeroom
            teacher confirms, the day will show "absent — explanation submitted." No real-time
            notifications go out — this is calm by design.
          </div>
        </div>

        <SheetFooter className="mt-6">
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="teal" onClick={onSubmit} disabled={submitting}>
            {submitting ? "Sending…" : "Send to teacher"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
