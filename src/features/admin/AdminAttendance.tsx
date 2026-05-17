import { useEffect, useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import {
  AlertTriangle,
  Calendar,
  Download,
  Filter,
  Radio,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { store } from "@/mock/seed";
import type { Section, Student } from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

const RANGES = [
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "term", label: "This term" },
] as const;

type RangeId = (typeof RANGES)[number]["id"];

export default function AdminAttendance() {
  const [range, setRange] = useState<RangeId>("today");
  const [sectionFilter, setSectionFilter] = useState<string[]>([]);
  const [drillSection, setDrillSection] = useState<Section | null>(null);
  const [tab, setTab] = useState<"live" | "trend" | "sections" | "at-risk">("live");

  // Simulate "now" — Tuesday morning, school is in session
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  const visibleSections =
    sectionFilter.length === 0 ? store.sections : store.sections.filter((s) => sectionFilter.includes(s.id));

  const overall = useMemo(() => {
    const present = store.attendance.filter((a) => a.status === "present").length;
    const total = store.attendance.length || 1;
    return present / total;
  }, []);

  // Currently absent students (per section)
  const liveBySection = useMemo(() => {
    return visibleSections.map((sec) => {
      const sessionsHere = store.classSessions.filter(
        (s) => s.sectionId === sec.id && new Date(s.start).getTime() <= nowMs,
      );
      const sessionIds = new Set(sessionsHere.map((s) => s.id));
      const studentsIn = store.students.filter((s) => s.sectionId === sec.id);
      const records = store.attendance.filter((r) => sessionIds.has(r.classSessionId));
      const absentToday = new Set(
        records.filter((r) => r.status === "absent").map((r) => r.studentId),
      );
      const lateToday = new Set(records.filter((r) => r.status === "late").map((r) => r.studentId));
      const presentToday = new Set(
        records.filter((r) => r.status === "present").map((r) => r.studentId),
      );
      return {
        section: sec,
        total: studentsIn.length,
        absent: absentToday.size,
        late: lateToday.size,
        present: presentToday.size,
        rate:
          studentsIn.length > 0
            ? presentToday.size / Math.max(1, presentToday.size + lateToday.size + absentToday.size)
            : 1,
      };
    });
  }, [visibleSections, nowMs]);

  const totalAbsentNow = liveBySection.reduce((acc, x) => acc + x.absent, 0);
  const totalLateNow = liveBySection.reduce((acc, x) => acc + x.late, 0);
  const totalPresentNow = liveBySection.reduce((acc, x) => acc + x.present, 0);
  const totalNow = totalAbsentNow + totalLateNow + totalPresentNow || 1;

  const bySection = liveBySection.map((s) => ({
    section: s.section.name,
    rate: Math.round(s.rate * 100),
    absent: s.absent,
    late: s.late,
  }));

  const trend = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        day: format(subDays(new Date(), 13 - i), "MMM d"),
        rate: 92 + ((i * 7) % 6),
      })),
    [],
  );

  const atRisk = useMemo(() => {
    const map = new Map<string, { present: number; total: number }>();
    for (const r of store.attendance) {
      const cur = map.get(r.studentId) ?? { present: 0, total: 0 };
      cur.total += 1;
      if (r.status === "present") cur.present += 1;
      map.set(r.studentId, cur);
    }
    return Array.from(map.entries())
      .filter(([, v]) => v.total >= 3)
      .map(([id, v]) => ({ id, rate: v.present / v.total, ...v }))
      .sort((a, b) => a.rate - b.rate)
      .slice(0, 8);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Attendance"
        title="School-wide attendance"
        description="Live now. Trends recently. Names that need a quiet check-in."
        actions={
          <>
            <RangePicker value={range} onChange={setRange} />
            <SectionFilter value={sectionFilter} onChange={setSectionFilter} />
            <Button
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => toast({ title: "Export queued", description: "CSV is preparing — you'll be emailed." })}
            >
              <Download className="h-4 w-4" /> Export
            </Button>
          </>
        }
      />

      {/* KPI strip */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard
          label="Present now"
          value={totalPresentNow}
          trend={{
            value: `${Math.round((totalPresentNow / totalNow) * 100)}%`,
            tone: "sage",
          }}
          icon={<Radio className="h-4 w-4" />}
        />
        <StatCard
          label="Late today"
          value={totalLateNow}
          trend={{ value: "watch", tone: "amber" }}
        />
        <StatCard
          label="Absent now"
          value={totalAbsentNow}
          trend={{ value: totalAbsentNow > 12 ? "above avg" : "normal", tone: totalAbsentNow > 12 ? "amber" : "muted" }}
        />
        <StatCard
          label="Term average"
          value={`${Math.round(overall * 100)}%`}
          trend={{ value: "+0.4 vs last term", tone: "sage" }}
        />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="live">
            <Radio className="h-3.5 w-3.5" /> Live · now
          </TabsTrigger>
          <TabsTrigger value="trend">Trend</TabsTrigger>
          <TabsTrigger value="sections">By section</TabsTrigger>
          <TabsTrigger value="at-risk">At-risk · {atRisk.length}</TabsTrigger>
        </TabsList>

        {/* Live tab */}
        <TabsContent value="live" className="space-y-4">
          <Card className="border-teal/30 bg-teal/5">
            <CardContent className="flex flex-col items-start gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="ornament text-xs">As of {format(new Date(nowMs), "HH:mm")}</p>
                <p className="font-display text-base tracking-tight sm:text-lg">
                  {totalAbsentNow} student{totalAbsentNow === 1 ? "" : "s"} not in school right now.
                </p>
                <p className="text-xs text-muted-foreground">
                  Tap any section for the names. Refreshes every minute.
                </p>
              </div>
              <Badge variant="teal">
                <Sparkles className="h-3 w-3" /> Live
              </Badge>
            </CardContent>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {liveBySection.map(({ section, total, absent, late, present, rate }) => {
              const tone =
                rate >= 0.95 ? "sage" : rate >= 0.85 ? "amber" : "rose";
              return (
                <button
                  key={section.id}
                  onClick={() => setDrillSection(section)}
                  className="group flex flex-col items-start gap-2 rounded-lg border border-border/70 bg-card p-4 text-left shadow-soft transition hover:-translate-y-px hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-display text-base tracking-tight">{section.name}</span>
                    <Badge variant={tone === "sage" ? "sage" : tone === "amber" ? "amber" : "rose"}>
                      {Math.round(rate * 100)}%
                    </Badge>
                  </div>
                  <div className="flex w-full items-baseline justify-between text-xs text-muted-foreground">
                    <span className="font-mono tabular-nums">
                      <span className="font-semibold text-foreground">{present}</span>/{total} present
                    </span>
                    <span className="inline-flex gap-2 font-mono tabular-nums">
                      {late > 0 ? (
                        <span className="text-amber-deep">{late} late</span>
                      ) : null}
                      {absent > 0 ? (
                        <span className="text-rose-deep">{absent} absent</span>
                      ) : null}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </TabsContent>

        {/* Trend tab */}
        <TabsContent value="trend">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Last 14 days</CardTitle>
              <CardDescription>
                <TrendingUp className="mr-1 inline h-3 w-3" />
                School-wide presence rate
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[260px] sm:h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} domain={[80, 100]} />
                  <ChartTooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Line type="monotone" dataKey="rate" stroke="hsl(var(--teal-deep))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* By section */}
        <TabsContent value="sections">
          <Card>
            <CardHeader>
              <CardTitle as="h2">By section</CardTitle>
              <CardDescription>
                Sections under 90% may warrant a counselor touch-point.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] sm:h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bySection} margin={{ left: 0, right: 8, top: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="section" stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} domain={[80, 100]} />
                  <ChartTooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="rate" fill="hsl(var(--teal))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* At risk */}
        <TabsContent value="at-risk">
          <Card className="border-amber/30">
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-deep" /> Counselor's quiet list
              </CardTitle>
              <CardDescription>
                Private to admins and homeroom teachers. Not a punishment — a heads-up.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Student</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell">Section</TableHead>
                    <TableHead scope="col" className="text-right">Rate</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell text-right">Absent</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {atRisk.map((row) => {
                    const s = store.students.find((x) => x.id === row.id);
                    if (!s) return null;
                    return (
                      <TableRow key={s.id}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-[10px]" style={{ backgroundColor: s.avatarColor }}>
                                {initials(s.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{s.name}</p>
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground sm:hidden">
                                {store.sections.find((sec) => sec.id === s.sectionId)?.name}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge variant="muted">{store.sections.find((sec) => sec.id === s.sectionId)?.name}</Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          <Badge variant={row.rate < 0.85 ? "rose" : "amber"}>
                            {Math.round(row.rate * 100)}%
                          </Badge>
                        </TableCell>
                        <TableCell className={cn("hidden sm:table-cell text-right tabular-nums")}>
                          {row.total - row.present}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/admin/students/${s.id}`}>Open</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Section drilldown sheet */}
      <Sheet open={!!drillSection} onOpenChange={(o) => !o && setDrillSection(null)}>
        <SheetContent className="sm:max-w-md">
          {drillSection ? (
            <SectionDrill section={drillSection} />
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function RangePicker({ value, onChange }: { value: RangeId; onChange: (v: RangeId) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Calendar className="h-4 w-4" />
          {RANGES.find((r) => r.id === value)?.label}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-2">
        <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">Date range</Label>
        <div className="mt-1.5 space-y-1">
          {RANGES.map((r) => (
            <button
              key={r.id}
              onClick={() => onChange(r.id)}
              aria-pressed={value === r.id}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                value === r.id ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/50",
              )}
            >
              <span>{r.label}</span>
              {value === r.id ? <Badge variant="muted">on</Badge> : null}
            </button>
          ))}
        </div>
        <Separator className="my-2" />
        <p className="px-2 text-[11px] text-muted-foreground">Custom range coming soon.</p>
      </PopoverContent>
    </Popover>
  );
}

function SectionFilter({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const all = store.sections;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4" />
          {value.length === 0 ? "All sections" : `${value.length} selected`}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Sections
          </Label>
          <button
            onClick={() => onChange([])}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {all.map((s) => (
            <label
              key={s.id}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-xs"
            >
              <Checkbox
                checked={value.includes(s.id)}
                onCheckedChange={() =>
                  onChange(
                    value.includes(s.id) ? value.filter((x) => x !== s.id) : [...value, s.id],
                  )
                }
              />
              {s.name}
            </label>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SectionDrill({ section }: { section: Section }) {
  const students = store.students.filter((s) => s.sectionId === section.id);
  const sessionsHere = store.classSessions.filter((s) => s.sectionId === section.id);
  const sessionIds = new Set(sessionsHere.map((s) => s.id));
  const records = store.attendance.filter((r) => sessionIds.has(r.classSessionId));

  const absent: Student[] = [];
  const late: Student[] = [];
  for (const s of students) {
    const r = records.find((x) => x.studentId === s.id);
    if (!r) continue;
    if (r.status === "absent") absent.push(s);
    if (r.status === "late") late.push(s);
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle>{section.name} — live</SheetTitle>
        <SheetDescription>
          {absent.length} absent · {late.length} late · {students.length} on roll
        </SheetDescription>
      </SheetHeader>
      <div className="mt-4 space-y-4">
        <section className="space-y-2">
          <p className="ornament text-xs">Absent today · {absent.length}</p>
          {absent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No absences. Good morning.</p>
          ) : (
            absent.map((s) => (
              <Link
                key={s.id}
                to={`/admin/students/${s.id}`}
                className="flex items-center gap-3 rounded-md border border-rose/30 bg-rose/5 p-3 transition hover:bg-rose/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-[10px]" style={{ backgroundColor: s.avatarColor }}>
                    {initials(s.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Roll {s.rollNumber}
                  </p>
                </div>
                <Badge variant="rose">absent</Badge>
              </Link>
            ))
          )}
        </section>
        {late.length > 0 ? (
          <section className="space-y-2">
            <p className="ornament text-xs">Late today · {late.length}</p>
            {late.map((s) => (
              <Link
                key={s.id}
                to={`/admin/students/${s.id}`}
                className="flex items-center gap-3 rounded-md border border-amber/30 bg-amber/5 p-3 transition hover:bg-amber/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-[10px]" style={{ backgroundColor: s.avatarColor }}>
                    {initials(s.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Roll {s.rollNumber}
                  </p>
                </div>
                <Badge variant="amber">late</Badge>
              </Link>
            ))}
          </section>
        ) : null}
      </div>
    </>
  );
}
