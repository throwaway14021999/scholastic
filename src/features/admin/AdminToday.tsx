import { useMemo } from "react";
import { format } from "date-fns";
import {
  Users,
  CalendarCheck2,
  Receipt,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  GraduationCap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeading, SectionHeading } from "@/components/ui/section-heading";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { store } from "@/mock/seed";
import { formatCurrency, initials } from "@/lib/utils";

export default function AdminToday() {
  const stats = useMemo(() => computeStats(), []);
  const attendanceData = useMemo(() => buildAttendanceTrend(), []);
  const feeData = useMemo(() => buildFeeBreakdown(), []);
  const coverage = useMemo(() => buildCoverageList(), []);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={format(new Date(), "EEEE, MMMM d")}
        title={<>Today at Linden Heights</>}
        description="A narrative front-page brief. Attendance is healthy, two periods need substitute coverage, and Term 1 invoicing is on pace."
        actions={
          <>
            <Button variant="outline" size="sm">
              Export PDF brief
            </Button>
            <Button variant="teal" size="sm">
              Publish announcement
            </Button>
          </>
        }
      />

      {/* Narrative card */}
      <Card className="wash-teal border-border/70">
        <CardContent className="prose prose-stone max-w-none p-6 md:p-8">
          <p className="ornament text-sm">Morning brief</p>
          <p className="mt-2 font-display text-2xl leading-snug tracking-tight md:text-[26px]">
            Good morning, Dr. Mehta. {stats.attendanceText} {stats.coverageText}{" "}
            {stats.feeText} The library is busier than usual — Cosmos has zero
            copies left after the science fair display.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="teal">Attendance healthy</Badge>
            <Badge variant="amber">2 periods need cover</Badge>
            <Badge variant="sage">Fees on pace</Badge>
            <Badge variant="muted">Library: high demand</Badge>
          </div>
        </CardContent>
      </Card>

      {/* KPIs — staggered reveal */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Students"
            value={stats.totalStudents.toLocaleString()}
            icon={<GraduationCap className="h-4 w-4" />}
            trend={{ value: "+12 vs last term", tone: "sage" }}
            hint={`${stats.totalSections} active sections`}
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Attendance today"
            value={`${Math.round(stats.attendanceRate * 100)}%`}
            icon={<CalendarCheck2 className="h-4 w-4" />}
            trend={{ value: "+0.4 vs 30-day avg", tone: "sage" }}
            hint={`${stats.absent} absent, ${stats.late} late`}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Fees collected — Term 1"
            value={`${Math.round(stats.feeRate * 100)}%`}
            icon={<Receipt className="h-4 w-4" />}
            trend={{ value: `${stats.feeOverdue} overdue`, tone: "amber" }}
            hint={`${formatCurrency(stats.feeOutstanding)} outstanding`}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Staff on duty"
            value={stats.staffOn}
            icon={<Users className="h-4 w-4" />}
            trend={{ value: "2 absent", tone: "amber" }}
            hint="Includes 1 sub already assigned"
          />
        </Reveal>
      </div>

      {/* Two-column: attendance + fees */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <div>
                <CardTitle>Attendance — last seven days</CardTitle>
                <CardDescription>School-wide presence rate</CardDescription>
              </div>
              <Badge variant="sage">
                <TrendingUp className="h-3 w-3" /> trending up
              </Badge>
            </div>
          </CardHeader>
          <CardContent
            className="h-[260px] pt-0"
            aria-label={`Attendance bar chart — ${attendanceData.length} days, average ${Math.round(
              attendanceData.reduce((s, d) => s + d.rate, 0) / Math.max(1, attendanceData.length),
            )} percent`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData} margin={{ top: 8, right: 4, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tick={{ className: "tabular-nums" }}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={[80, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ className: "tabular-nums" }}
                />
                <ChartTooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  cursor={{ fill: "hsl(var(--muted))" }}
                  formatter={(v: number) => [`${v}%`, "Presence"]}
                />
                <Bar dataKey="rate" fill="hsl(var(--teal))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fees — Term 1</CardTitle>
            <CardDescription>Status across all families</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-6 pt-0">
            <div className="h-[180px] w-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={feeData}
                    dataKey="value"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={2}
                    stroke="hsl(var(--card))"
                  >
                    {feeData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2 text-sm">
              {feeData.map((d) => (
                <li key={d.name} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: d.color }}
                    aria-hidden
                  />
                  <span className="flex-1 text-muted-foreground">{d.name}</span>
                  <span className="font-medium tabular-nums">{d.value}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Coverage console preview */}
      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <div>
              <CardTitle>Substitute coverage — needs your call</CardTitle>
              <CardDescription>
                Two teachers absent today. Suggested covers ranked by free-period
                fit, subject match, and recent load.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm">
              Open console <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {coverage.map((c) => (
            <div
              key={c.id}
              className="grid grid-cols-1 items-center gap-3 rounded-lg border border-border/70 p-4 md:grid-cols-[1.4fr_1fr_auto]"
            >
              <div className="flex items-start gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback style={{ backgroundColor: c.absentColor }}>
                    {initials(c.absentName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">
                    {c.absentName} <span className="text-muted-foreground">absent today</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {c.period} · {c.subject} · {c.section} · Room {c.room}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="teal">{c.suggested.name}</Badge>
                <span className="text-xs text-muted-foreground">
                  {c.suggested.reason}
                </span>
              </div>
              <div className="flex gap-2 md:justify-end">
                <Button variant="outline" size="sm">
                  See alternatives
                </Button>
                <Button variant="teal" size="sm">
                  Assign & notify
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Announcements + activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <CardTitle>Recent announcements</CardTitle>
              <Button variant="ghost" size="sm">
                See all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {store.announcements.slice(0, 4).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />
                <div className="flex-1">
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(a.publishedAt), "MMM d")} ·{" "}
                    {a.audience.roles?.join(", ") ?? "school-wide"}
                  </p>
                </div>
                {a.pinned ? <Badge variant="amber">pinned</Badge> : null}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Needs your attention</CardTitle>
            <CardDescription>
              Items that benefit from a principal-level decision today.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <AttentionRow
              icon={<AlertTriangle className="h-4 w-4 text-amber-deep" />}
              title="3 fee waivers awaiting review"
              meta="from finance · 2 hours ago"
            />
            <Separator />
            <AttentionRow
              icon={<AlertTriangle className="h-4 w-4 text-amber-deep" />}
              title="Sports day permission slips: 24% returned"
              meta="closes Friday"
            />
            <Separator />
            <AttentionRow
              icon={<AlertTriangle className="h-4 w-4 text-rose-deep" />}
              title="Bus 02 South — running 12 min late"
              meta="parents notified automatically"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AttentionRow({
  icon,
  title,
  meta,
}: {
  icon: React.ReactNode;
  title: string;
  meta: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5">{icon}</span>
      <div className="flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{meta}</p>
      </div>
      <Button size="sm" variant="ghost">
        Review
      </Button>
    </div>
  );
}

// ----- mock computations ------------------------------------------------

function computeStats() {
  const totalStudents = store.students.length;
  const totalSections = store.sections.length;
  const present = store.attendance.filter((a) => a.status === "present").length;
  const absent = store.attendance.filter((a) => a.status === "absent").length;
  const late = store.attendance.filter((a) => a.status === "late").length;
  const total = store.attendance.length || 1;
  const attendanceRate = present / total;
  const feeRate =
    store.fees.filter((f) => f.status === "paid").length / store.fees.length;
  const feeOverdue = store.fees.filter((f) => f.status === "overdue").length;
  const feeOutstanding = store.fees
    .filter((f) => f.status !== "paid" && f.status !== "waived")
    .reduce((sum, f) => sum + f.totalAmount, 0);
  return {
    totalStudents,
    totalSections,
    attendanceRate,
    feeRate,
    feeOverdue,
    feeOutstanding,
    absent,
    late,
    staffOn: store.teachers.length + store.staff.length - 2,
    attendanceText: `Attendance is ${Math.round(attendanceRate * 100)}% across ${totalSections} sections.`,
    coverageText:
      "Mr. Joshi and Ms. Iyer are out — coverage suggestions are ready in the console.",
    feeText: `${Math.round(feeRate * 100)}% of Term 1 invoices are paid, ${feeOverdue} are now overdue.`,
  };
}

function buildAttendanceTrend() {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const seed = d.getDate();
    return {
      day: format(d, "EEE"),
      rate: 90 + ((seed * 3) % 8),
    };
  });
}

function buildFeeBreakdown() {
  const total = store.fees.length;
  const paid = store.fees.filter((f) => f.status === "paid").length;
  const due = store.fees.filter((f) => f.status === "due").length;
  const overdue = store.fees.filter((f) => f.status === "overdue").length;
  const waived = total - paid - due - overdue;
  return [
    { name: "Paid", value: paid, color: "hsl(var(--teal-deep))" },
    { name: "Due", value: due, color: "hsl(var(--amber))" },
    { name: "Overdue", value: overdue, color: "hsl(var(--rose))" },
    { name: "Waived", value: waived, color: "hsl(var(--muted-foreground))" },
  ];
}

function buildCoverageList() {
  return [
    {
      id: "cov_1",
      absentName: "Karthik Joshi",
      absentColor: "hsl(178 40% 70%)",
      period: "Period 3 · 10:00–10:50",
      subject: "Mathematics",
      section: "9-A",
      room: "A-101",
      suggested: { name: "Ms. Aishwarya Menon", reason: "free period · MATH" },
    },
    {
      id: "cov_2",
      absentName: "Lakshmi Iyer",
      absentColor: "hsl(32 70% 78%)",
      period: "Period 5 · 12:00–12:50",
      subject: "Biology",
      section: "10-B",
      room: "Lab-2",
      suggested: { name: "Mr. Fatima Hassan", reason: "free period · BIOL" },
    },
  ];
}
