import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  AlertTriangle,
  Award,
  ChevronRight,
  ClipboardList,
  Download,
  TrendingUp,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { listAttemptsForQuiz, listQuizzes } from "@/mock/quizzes";
import { store, courseById, sectionById, teacherById } from "@/mock/seed";
import type { Quiz, QuizAttempt } from "@/mock/types";
import { cn, initials } from "@/lib/utils";

type QuizSummary = {
  quiz: Quiz;
  attempts: QuizAttempt[];
  avg: number | null;
  high: number | null;
  low: number | null;
  flags: string[];
  graded: number;
  inProgress: number;
};

function flagsFor(attempts: QuizAttempt[]): string[] {
  const out: string[] = [];
  const graded = attempts.filter((a) => a.status === "graded" && a.scorePoints != null && a.maxPoints);
  if (graded.length === 0) return out;
  const scores = graded.map((a) => a.scorePoints! / a.maxPoints!);
  const avg = scores.reduce((s, n) => s + n, 0) / scores.length;
  const high = Math.max(...scores);
  const low = Math.min(...scores);
  if (avg > 0.95 && graded.length >= 5) out.push("high-average");
  if (avg < 0.5 && graded.length >= 5) out.push("low-average");
  if (high - low > 0.7) out.push("bimodal");
  const overrides = attempts.filter((a) => a.overrideReason).length;
  if (overrides > graded.length * 0.2 && overrides > 1) out.push("many-overrides");
  return out;
}

export default function AdminQuizzes() {
  const [summaries, setSummaries] = useState<QuizSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const quizzes = await listQuizzes();
      const out: QuizSummary[] = [];
      for (const q of quizzes) {
        const attempts = await listAttemptsForQuiz(q.id);
        const graded = attempts.filter(
          (a) => a.status === "graded" && a.scorePoints != null && a.maxPoints,
        );
        const scores = graded.map((a) => a.scorePoints! / a.maxPoints!);
        out.push({
          quiz: q,
          attempts,
          avg: scores.length ? scores.reduce((s, n) => s + n, 0) / scores.length : null,
          high: scores.length ? Math.max(...scores) : null,
          low: scores.length ? Math.min(...scores) : null,
          flags: flagsFor(attempts),
          graded: graded.length,
          inProgress: attempts.filter((a) => a.status === "in-progress").length,
        });
      }
      if (!cancelled) setSummaries(out);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const overall = useMemo(() => {
    const all = summaries.flatMap((s) => s.attempts);
    const graded = all.filter((a) => a.status === "graded" && a.scorePoints != null && a.maxPoints);
    const scores = graded.map((a) => a.scorePoints! / a.maxPoints!);
    return {
      totalQuizzes: summaries.length,
      totalAttempts: all.length,
      avgScore: scores.length ? scores.reduce((s, n) => s + n, 0) / scores.length : null,
      flagged: summaries.filter((s) => s.flags.length > 0).length,
    };
  }, [summaries]);

  const flagged = summaries.filter((s) => s.flags.length > 0);
  const allClean = summaries.filter((s) => s.flags.length === 0);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Academics · MCQ Quizzes"
        title="Quiz oversight"
        description="School-wide MCQ quiz performance. Anomaly flags surface unusual patterns — leaks, bimodal splits, frequent overrides."
        actions={
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard
          label="Quizzes live"
          value={overall.totalQuizzes}
          icon={<Award className="h-4 w-4" />}
        />
        <StatCard label="Attempts" value={overall.totalAttempts} hint="all-time" />
        <StatCard
          label="School avg"
          value={overall.avgScore != null ? `${Math.round(overall.avgScore * 100)}%` : "—"}
          trend={
            overall.avgScore != null
              ? {
                  value: overall.avgScore >= 0.85 ? "strong" : overall.avgScore >= 0.6 ? "steady" : "watch",
                  tone:
                    overall.avgScore >= 0.85 ? "sage" : overall.avgScore >= 0.6 ? "muted" : "amber",
                }
              : undefined
          }
        />
        <StatCard
          label="Flagged"
          value={overall.flagged}
          trend={{
            value: overall.flagged > 0 ? "needs review" : "all clear",
            tone: overall.flagged > 0 ? "amber" : "sage",
          }}
        />
      </div>

      <Tabs defaultValue="flagged">
        <TabsList>
          <TabsTrigger value="flagged">Flagged · {flagged.length}</TabsTrigger>
          <TabsTrigger value="all">All quizzes · {summaries.length}</TabsTrigger>
        </TabsList>

        <TabsContent value="flagged" className="space-y-3">
          {flagged.length === 0 ? (
            <Card className="border-sage/30 bg-sage/5">
              <CardContent className="p-6">
                <EmptyState
                  icon={<TrendingUp className="h-4 w-4 text-sage-deep" />}
                  title="No flagged quizzes"
                  description="School-wide quiz patterns look healthy. Nothing requires admin attention right now."
                />
              </CardContent>
            </Card>
          ) : (
            flagged.map((s) => <QuizSummaryRow key={s.quiz.id} s={s} />)
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-3">
          {summaries.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-4 w-4" />}
              title="No quizzes yet"
              description="Teacher quizzes will appear here once published."
            />
          ) : (
            <>
              {flagged.length > 0 ? (
                <div className="rounded-md border border-amber/30 bg-amber/5 p-3">
                  <p className="text-xs text-amber-deep">
                    <AlertTriangle className="mr-1 inline h-3 w-3" />
                    {flagged.length} quiz{flagged.length === 1 ? "" : "es"} flagged. See the "Flagged" tab.
                  </p>
                </div>
              ) : null}
              {[...flagged, ...allClean].map((s) => (
                <QuizSummaryRow key={s.quiz.id} s={s} />
              ))}
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Per-subject leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Average by subject</CardTitle>
          <CardDescription>
            Aggregate of all quizzes per subject. Hardest subjects bubble to the top of the watchlist.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <SubjectBreakdown summaries={summaries} />
        </CardContent>
      </Card>
    </div>
  );
}

function QuizSummaryRow({ s }: { s: QuizSummary }) {
  const course = courseById(s.quiz.courseId);
  const teacher = course ? teacherById(course.teacherId) : undefined;

  return (
    <Card>
      <CardContent className="grid grid-cols-1 items-center gap-3 p-4 md:grid-cols-[1.6fr_1fr_auto]">
        <div>
          <Link to={`/teacher/quizzes/${s.quiz.id}/results`} className="font-medium hover:underline">
            {s.quiz.title}
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge variant="muted">
              {s.quiz.questions.length} questions · {s.quiz.durationMinutes} min
            </Badge>
            {teacher ? (
              <Badge variant="muted">
                <Avatar className="-ml-0.5 h-4 w-4">
                  <AvatarFallback className="text-[8px]" style={{ backgroundColor: teacher.avatarColor }}>
                    {initials(teacher.name)}
                  </AvatarFallback>
                </Avatar>
                {teacher.name}
              </Badge>
            ) : null}
            {s.quiz.sectionId ? (
              <Badge variant="muted">{sectionById(s.quiz.sectionId)?.name}</Badge>
            ) : null}
          </div>
          {s.flags.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-1">
              {s.flags.map((f) => (
                <Badge key={f} variant="amber">
                  <AlertTriangle className="h-3 w-3" /> {flagLabel(f)}
                </Badge>
              ))}
            </div>
          ) : null}
        </div>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-16 text-muted-foreground">Attempts</span>
            <span className="font-mono tabular-nums">{s.attempts.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-16 text-muted-foreground">Average</span>
            {s.avg != null ? (
              <Progress value={s.avg * 100} className="w-24" />
            ) : null}
            <span className="font-mono tabular-nums">
              {s.avg != null ? `${Math.round(s.avg * 100)}%` : "—"}
            </span>
          </div>
          {s.high != null && s.low != null ? (
            <div className="flex items-center gap-2">
              <span className="w-16 text-muted-foreground">Spread</span>
              <span className="font-mono tabular-nums">
                {Math.round(s.low * 100)}–{Math.round(s.high * 100)}%
              </span>
            </div>
          ) : null}
        </div>
        <div className="flex justify-end">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/teacher/quizzes/${s.quiz.id}/results`}>
              Drill in <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SubjectBreakdown({ summaries }: { summaries: QuizSummary[] }) {
  const bySubject = useMemo(() => {
    const map = new Map<string, { id: string; scores: number[] }>();
    for (const s of summaries) {
      const course = courseById(s.quiz.courseId);
      if (!course) continue;
      const sid = course.subjectId;
      const entry = map.get(sid) ?? { id: sid, scores: [] as number[] };
      for (const a of s.attempts) {
        if (a.scorePoints != null && a.maxPoints) {
          entry.scores.push(a.scorePoints / a.maxPoints);
        }
      }
      map.set(sid, entry);
    }
    return Array.from(map.entries())
      .map(([id, v]) => {
        const sum = v.scores.reduce((acc, x) => acc + x, 0);
        return {
          id,
          subject: store.subjects.find((sb) => sb.id === id),
          avg: v.scores.length > 0 ? sum / v.scores.length : null,
          count: v.scores.length,
        };
      })
      .sort((a, b) => (a.avg ?? 1) - (b.avg ?? 1));
  }, [summaries]);

  if (bySubject.length === 0) {
    return (
      <div className="p-6">
        <EmptyState title="No data yet" description="Subject breakdown appears once quizzes have attempts." />
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Subject</TableHead>
          <TableHead scope="col" className="text-right">Attempts</TableHead>
          <TableHead scope="col">Average</TableHead>
          <TableHead scope="col" className="text-right">Score</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {bySubject.map((b) => (
          <TableRow key={b.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: b.subject?.color }}
                />
                <span className="text-sm">{b.subject?.name}</span>
              </div>
            </TableCell>
            <TableCell className="text-right tabular-nums">{b.count}</TableCell>
            <TableCell>
              {b.avg != null ? <Progress value={b.avg * 100} /> : <span className="text-xs text-muted-foreground">—</span>}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {b.avg != null ? (
                <Badge variant={b.avg >= 0.85 ? "sage" : b.avg >= 0.6 ? "muted" : "rose"} className={cn("tabular-nums")}>
                  {Math.round(b.avg * 100)}%
                </Badge>
              ) : (
                "—"
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function flagLabel(f: string) {
  switch (f) {
    case "high-average":
      return "Avg too high — possible leak";
    case "low-average":
      return "Avg too low — re-teach?";
    case "bimodal":
      return "Bimodal — strong/weak split";
    case "many-overrides":
      return "Many score overrides";
    default:
      return f;
  }
}
