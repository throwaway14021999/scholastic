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
import { format } from "date-fns";
import { FileDown, Sparkles } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const ATTENDANCE_QTR = Array.from({ length: 12 }, (_, i) => ({
  week: `W${i + 1}`,
  rate: 92 + ((i * 7) % 6),
}));

const ENROLMENT = Array.from({ length: 6 }, (_, i) => ({
  term: `T${i + 1}`,
  total: 1080 + i * 12 + ((i * 11) % 18),
}));

const SUBJECT_PERFORMANCE = [
  { subject: "MATH", avg: 76 },
  { subject: "ENGL", avg: 79 },
  { subject: "HIST", avg: 72 },
  { subject: "PHYS", avg: 68 },
  { subject: "BIOL", avg: 81 },
  { subject: "CHEM", avg: 74 },
  { subject: "COMP", avg: 85 },
];

export default function AdminReports() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="The Scholastic Quarterly"
        title={<>The School <em className="font-display italic">Quarterly</em></>}
        description="A narrative report worthy of the board pack. Charts as sidecar, prose as the spine."
        actions={
          <>
            <Button variant="outline" size="sm">
              <Sparkles className="h-4 w-4" /> Re-draft narrative
            </Button>
            <Button variant="teal" size="sm">
              <FileDown className="h-4 w-4" /> Export PDF
            </Button>
          </>
        }
      />

      <Card className="wash-teal">
        <CardContent className="prose prose-stone max-w-none p-8">
          <p className="ornament text-sm">Quarter ending {format(new Date(), "MMMM yyyy")}</p>
          <h2 className="font-display text-3xl leading-snug tracking-tight">
            A quarter of steady progress, with watch-points in lower-grade attendance and Term-1 fee aging.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Across 1,142 students and 11 sections, weekly attendance averaged 94.2% — half a point ahead of the
            same quarter last year. Grade-6 sections trailed at 89.1% and warrant a counselor touch-point. Term-1
            invoicing closed at 87% paid; aging beyond 14 days is concentrated in 31 households, all under active
            outreach. Library circulation grew 18% on the back of the science-fair display, and bus on-time
            performance held above 96% despite two route revisions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="sage">Attendance · +0.5 YoY</Badge>
            <Badge variant="teal">Fees · 87% collected</Badge>
            <Badge variant="amber">Grade 6 · attendance watchlist</Badge>
            <Badge variant="muted">Library · +18% circulation</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Attendance — last 12 weeks</CardTitle>
            <CardDescription>School-wide presence rate</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ATTENDANCE_QTR}>
                <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} domain={[85, 100]} />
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

        <Card>
          <CardHeader>
            <CardTitle>Enrolment trend</CardTitle>
            <CardDescription>Term-over-term total students</CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ENROLMENT}>
                <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="term" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                <ChartTooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="total" fill="hsl(var(--amber))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subject performance — average grade</CardTitle>
          <CardDescription>Across all sections</CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={SUBJECT_PERFORMANCE} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" horizontal={false} />
              <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} domain={[60, 90]} />
              <YAxis type="category" dataKey="subject" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <ChartTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="avg" fill="hsl(var(--teal))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
