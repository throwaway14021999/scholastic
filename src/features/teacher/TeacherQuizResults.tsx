import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  Pencil,
  PieChart as PieIcon,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getQuiz,
  itemAnalysisFor,
  listAttemptsForQuiz,
  overrideScore,
  releaseResults,
} from "@/mock/quizzes";
import { store, studentById } from "@/mock/seed";
import type { Quiz, QuizAttempt } from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toaster";

export default function TeacherQuizResults() {
  const { quizId } = useParams<{ quizId: string }>();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [override, setOverride] = useState<{ attempt: QuizAttempt; score: number; reason: string } | null>(null);

  const refresh = async () => {
    if (!quizId) return;
    const [q, a] = await Promise.all([getQuiz(quizId), listAttemptsForQuiz(quizId)]);
    setQuiz(q ?? null);
    setAttempts(a);
  };

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const submitted = useMemo(
    () => attempts.filter((a) => a.status !== "in-progress"),
    [attempts],
  );

  const stats = useMemo(() => {
    if (submitted.length === 0) return null;
    const scores = submitted
      .map((a) => (a.scorePoints != null && a.maxPoints ? a.scorePoints / a.maxPoints : null))
      .filter((s): s is number => s != null);
    if (scores.length === 0) return null;
    const avg = scores.reduce((s, n) => s + n, 0) / scores.length;
    const high = Math.max(...scores);
    const low = Math.min(...scores);
    return { avg, high, low, count: submitted.length };
  }, [submitted]);

  // Histogram bins: 0-20, 20-40, 40-60, 60-80, 80-100
  const histogram = useMemo(() => {
    const bins = [
      { label: "0–20", count: 0 },
      { label: "20–40", count: 0 },
      { label: "40–60", count: 0 },
      { label: "60–80", count: 0 },
      { label: "80–100", count: 0 },
    ];
    for (const a of submitted) {
      if (a.scorePoints == null || a.maxPoints == null) continue;
      const pct = (a.scorePoints / a.maxPoints) * 100;
      const idx = Math.min(4, Math.floor(pct / 20));
      bins[idx]!.count++;
    }
    return bins;
  }, [submitted]);

  const items = useMemo(() => (quizId ? itemAnalysisFor(quizId) : []), [quizId, attempts]);
  // Hardest first
  const itemsSorted = useMemo(
    () => [...items].sort((a, b) => a.pctCorrect - b.pctCorrect),
    [items],
  );

  const onOverride = async () => {
    if (!override) return;
    await overrideScore(override.attempt.id, override.score, override.reason);
    toast({
      title: "Score overridden",
      description: `Recorded with reason for audit.`,
    });
    setOverride(null);
    void refresh();
  };

  const onRelease = async () => {
    if (!quiz) return;
    await releaseResults(quiz.id, "teacher-released");
    toast({ title: "Results released", description: "Students see their scores now." });
    void refresh();
  };

  if (!quiz) {
    return (
      <div className="space-y-6">
        <Link
          to="/teacher/assignments"
          className="ornament inline-flex items-center gap-1 text-sm hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Back
        </Link>
        <EmptyState title="Quiz not found" />
      </div>
    );
  }

  const flags = computeFlags(stats, items.length, submitted.length);

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Teacher", to: "/teacher" },
          { label: "Quizzes", to: "/teacher/quizzes" },
          { label: quiz.title },
          { label: "Results" },
        ]}
      />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <p className="ornament text-xs">Results</p>
            <h1 className="font-display text-2xl tracking-tight md:text-3xl">{quiz.title}</h1>
            <p className="text-xs text-muted-foreground">
              {quiz.questions.length} questions · {quiz.durationMinutes} min ·{" "}
              {quiz.attemptsAllowed} attempts allowed ·{" "}
              {quiz.resultsPolicy === "immediate"
                ? "Immediate results"
                : quiz.resultsPolicy === "after-all-submit"
                ? "After-all-submit results"
                : "Teacher-released"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to={`/teacher/quizzes/${quiz.id}/edit`}>
                <Pencil className="h-4 w-4" /> Edit quiz
              </Link>
            </Button>
            {quiz.resultsPolicy !== "immediate" ? (
              <Button variant="teal" size="sm" onClick={onRelease}>
                <Sparkles className="h-4 w-4" /> Release results
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard
          label="Attempts"
          value={submitted.length}
          hint={`${attempts.filter((a) => a.status === "in-progress").length} in progress`}
        />
        <StatCard
          label="Class average"
          value={stats ? `${Math.round(stats.avg * 100)}%` : "—"}
          trend={
            stats
              ? {
                  value:
                    stats.avg >= 0.85
                      ? "strong"
                      : stats.avg >= 0.6
                      ? "steady"
                      : "review needed",
                  tone:
                    stats.avg >= 0.85 ? "sage" : stats.avg >= 0.6 ? "muted" : "amber",
                }
              : undefined
          }
        />
        <StatCard
          label="High"
          value={stats ? `${Math.round(stats.high * 100)}%` : "—"}
        />
        <StatCard
          label="Low"
          value={stats ? `${Math.round(stats.low * 100)}%` : "—"}
        />
      </div>

      {flags.length ? (
        <Card className="border-amber/30 bg-amber/5">
          <CardContent className="space-y-1.5 p-4">
            <p className="font-medium text-amber-deep">Flags</p>
            <ul className="list-disc pl-5 text-sm text-amber-deep">
              {flags.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Tabs defaultValue="distribution">
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="distribution">Score distribution</TabsTrigger>
          <TabsTrigger value="items">Item analysis</TabsTrigger>
          <TabsTrigger value="attempts">Attempts · {submitted.length}</TabsTrigger>
        </TabsList>

        <TabsContent value="distribution">
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <PieIcon className="h-4 w-4" /> How the class did
              </CardTitle>
              <CardDescription>
                Plain-HTML histogram — no chart library. Bins are 20 percentage points wide.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {histogram.map((b) => {
                const max = Math.max(1, ...histogram.map((x) => x.count));
                const w = (b.count / max) * 100;
                return (
                  <div key={b.label} className="grid grid-cols-[60px_1fr_40px] items-center gap-3 text-sm">
                    <span className="font-mono text-xs text-muted-foreground">{b.label}</span>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full bg-teal-deep transition-all"
                        style={{ width: `${w}%` }}
                      />
                    </div>
                    <span className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {b.count}
                    </span>
                  </div>
                );
              })}
              {submitted.length === 0 ? (
                <p className="pt-2 text-sm text-muted-foreground">No attempts yet.</p>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Item analysis — hardest first</CardTitle>
              <CardDescription>
                <TrendingDown className="mr-1 inline h-3 w-3" />
                Questions with the lowest correct rate appear first — that's the reading order
                tomorrow morning.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {itemsSorted.map((it) => {
                const correctIds = new Set(it.question.correctAnswerIds ?? []);
                return (
                  <div key={it.question.id} className="space-y-2 rounded-md border border-border/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-base tracking-tight">{it.question.prompt}</p>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {it.question.kind === "single" ? "pick one" : "pick all"} · {it.question.points} pts
                        </p>
                      </div>
                      <Badge
                        variant={
                          it.pctCorrect >= 0.75 ? "sage" : it.pctCorrect >= 0.5 ? "muted" : "rose"
                        }
                      >
                        {it.n > 0 ? `${Math.round(it.pctCorrect * 100)}% correct` : "no attempts"}
                      </Badge>
                    </div>
                    <ul className="space-y-1">
                      {(it.question.choices ?? []).map((c) => {
                        const count = it.choiceCounts[c.id] ?? 0;
                        const isCorrect = correctIds.has(c.id);
                        const pct = it.n > 0 ? (count / it.n) * 100 : 0;
                        return (
                          <li key={c.id} className="grid grid-cols-[1fr_120px_36px] items-center gap-2 text-xs">
                            <span
                              className={cn(
                                "truncate",
                                isCorrect ? "text-sage-deep font-medium" : "text-muted-foreground",
                              )}
                            >
                              {isCorrect ? "✓ " : ""}
                              {c.label}
                            </span>
                            <Progress value={pct} />
                            <span className="text-right font-mono text-[10px] tabular-nums text-muted-foreground">
                              {count}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              {items.length === 0 ? (
                <p className="text-sm text-muted-foreground">No analysis yet.</p>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attempts">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Student</TableHead>
                    <TableHead scope="col" className="text-right">Score</TableHead>
                    <TableHead scope="col" className="hidden sm:table-cell text-right">Submitted</TableHead>
                    <TableHead scope="col" className="hidden md:table-cell text-right">Nav-away</TableHead>
                    <TableHead className="w-8" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submitted.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-6 text-center text-sm text-muted-foreground">
                        No attempts yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    submitted.map((a) => {
                      const s = studentById(a.studentId);
                      if (!s) return null;
                      const pct = a.scorePoints != null && a.maxPoints != null ? a.scorePoints / a.maxPoints : null;
                      return (
                        <TableRow key={a.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Avatar className="h-7 w-7">
                                <AvatarFallback
                                  className="text-[10px]"
                                  style={{ backgroundColor: s.avatarColor }}
                                >
                                  {initials(s.name)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{s.name}</p>
                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                  Roll {s.rollNumber}
                                  {a.overrideReason ? " · overridden" : ""}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {pct != null ? (
                              <Badge variant={pct >= 0.85 ? "sage" : pct >= 0.6 ? "muted" : "rose"}>
                                {a.scorePoints}/{a.maxPoints} · {Math.round(pct * 100)}%
                              </Badge>
                            ) : (
                              <Badge variant="muted">awaiting</Badge>
                            )}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell text-right text-xs text-muted-foreground">
                            {a.submittedAt ? format(new Date(a.submittedAt), "MMM d HH:mm") : "—"}
                          </TableCell>
                          <TableCell className="hidden md:table-cell text-right text-xs text-muted-foreground">
                            {a.navAwayCount ? (
                              <Badge variant="amber">{a.navAwayCount}</Badge>
                            ) : (
                              "0"
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Override grade for ${s.name}`}
                              onClick={() =>
                                setOverride({
                                  attempt: a,
                                  score: a.scorePoints ?? 0,
                                  reason: "",
                                })
                              }
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Override dialog */}
      <Dialog open={!!override} onOpenChange={(o) => !o && setOverride(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Override score</DialogTitle>
            <DialogDescription>
              Override the auto-graded score for{" "}
              {override ? studentById(override.attempt.studentId)?.name : ""}. A reason is required —
              this routes through the sensitive-actions audit log.
            </DialogDescription>
          </DialogHeader>
          {override ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ovr-score">New score</Label>
                  <Input
                    id="ovr-score"
                    type="number"
                    min={0}
                    max={override.attempt.maxPoints ?? 0}
                    value={override.score}
                    onChange={(e) =>
                      setOverride({ ...override, score: Math.max(0, Number(e.target.value) || 0) })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Out of</Label>
                  <Input value={override.attempt.maxPoints ?? 0} readOnly disabled />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ovr-reason">Reason (required)</Label>
                <textarea
                  id="ovr-reason"
                  value={override.reason}
                  onChange={(e) => setOverride({ ...override, reason: e.target.value })}
                  placeholder="e.g. Question 3 had a typo — credited everyone who chose B or C."
                  className="min-h-[80px] w-full rounded-md border border-input bg-background p-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                />
              </div>
              <p className="text-[11px] text-muted-foreground">
                <CheckCircle2 className="mr-1 inline h-3 w-3" />
                Audit-logged · visible in admin's sensitive-actions log.
              </p>
            </div>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOverride(null)}>
              Cancel
            </Button>
            <Button
              variant="teal"
              disabled={!override?.reason.trim()}
              onClick={onOverride}
            >
              Save override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function computeFlags(
  stats: { avg: number; high: number; low: number } | null,
  itemCount: number,
  submittedCount: number,
): string[] {
  const out: string[] = [];
  if (!stats) return out;
  if (stats.avg > 0.95 && submittedCount >= 5) {
    out.push(`Class average is ${Math.round(stats.avg * 100)}% — unusually high. Review for an answer leak.`);
  }
  if (stats.avg < 0.5 && submittedCount >= 5) {
    out.push(`Class average under 50% — consider re-teaching the topic before the next quiz.`);
  }
  if (itemCount > 0 && stats.high - stats.low > 0.7) {
    out.push("Bimodal distribution — strong/weak split. Worth a quiet check-in with the lowest scorers.");
  }
  return out;
}
