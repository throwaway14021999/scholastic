import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { store, sectionById } from "@/mock/seed";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export default function StudentGrades() {
  const user = useCurrentUser();
  const student = store.students.find((s) => s.id === user.id) ?? store.students[0]!;

  const grades = useMemo(
    () => store.grades.filter((g) => g.studentId === student.id),
    [student.id],
  );

  const byCategory = useMemo(() => {
    const subjects = store.subjects.slice(0, 6);
    return subjects.map((subj) => {
      const mine = grades.filter((g) => g.subjectId === subj.id);
      const earned = mine.reduce((s, g) => s + g.scorePoints, 0);
      const max = mine.reduce((s, g) => s + g.maxPoints, 0) || 1;
      const classAvg = 0.72 + (((subj.id.length * 13) % 25) / 100);
      return {
        subject: subj.code,
        you: Math.round((earned / max) * 100),
        classAvg: Math.round(classAvg * 100),
        color: subj.color,
      };
    });
  }, [grades]);

  const overall = useMemo(() => {
    const earned = grades.reduce((s, g) => s + g.scorePoints, 0);
    const max = grades.reduce((s, g) => s + g.maxPoints, 0) || 1;
    return earned / max;
  }, [grades]);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={`Grade ${student.gradeLevel} · ${sectionById(student.sectionId)?.name}`}
        title="Your grade card"
        description="Where you are, where the class is, and where one more pass will help."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Overall this term"
          value={`${Math.round(overall * 100)}%`}
          trend={{ value: "+3 vs last term", tone: "sage" }}
          hint="Letter grade: B+"
        />
        <StatCard
          label="Assignments graded"
          value={grades.length}
          hint="2 more pending"
        />
        <StatCard
          label="On-time submission"
          value="96%"
          trend={{ value: "1 late this term", tone: "amber" }}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>You vs. your section</CardTitle>
          <CardDescription>
            Context, not comparison. Class average shown so you know where the
            class is collectively struggling.
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byCategory} barGap={4}>
              <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="subject" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
              <ChartTooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="you" fill="hsl(var(--teal-deep))" radius={[4, 4, 0, 0]} name="You" />
              <Bar dataKey="classAvg" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} name="Class avg." />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skill-level mastery</CardTitle>
          <CardDescription>Skills, not just subjects. Where to spend your minutes.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { skill: "Quadratics", mastery: 0.82, status: "sage" as const },
            { skill: "Word problems", mastery: 0.58, status: "amber" as const },
            { skill: "Photosynthesis", mastery: 0.74, status: "muted" as const },
            { skill: "Macbeth — themes", mastery: 0.45, status: "rose" as const },
            { skill: "Trigonometric identities", mastery: 0.66, status: "muted" as const },
          ].map((s) => (
            <div key={s.skill} className="grid grid-cols-[1fr_180px_60px] items-center gap-3 text-sm">
              <span>{s.skill}</span>
              <Progress value={s.mastery * 100} />
              <Badge variant={s.status}>{Math.round(s.mastery * 100)}%</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
