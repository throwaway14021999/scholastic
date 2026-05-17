import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Award, ChevronRight, Sparkles } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { listAttemptsForStudent, listQuizzes } from "@/mock/quizzes";
import { store, courseById, sectionById, subjectById } from "@/mock/seed";
import type { Quiz, QuizAttempt } from "@/mock/types";
import { initials } from "@/lib/utils";

export default function ParentQuizzes() {
  const kids = useMemo(() => [store.students[2]!, store.students[57]!], []);
  const [activeKidId, setActiveKidId] = useState(kids[0]!.id);
  const kid = kids.find((k) => k.id === activeKidId)!;

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Record<string, QuizAttempt[]>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await listQuizzes();
      const myCourses = store.courses.filter((c) =>
        c.sectionIds.includes(kid.sectionId),
      );
      const myCourseIds = new Set(myCourses.map((c) => c.id));
      const mine = list.filter(
        (q) => myCourseIds.has(q.courseId) && (!q.sectionId || q.sectionId === kid.sectionId),
      );
      // Always include the sample quiz for richer demo data
      const sample = list.find((q) => q.id === "qz_sample");
      const merged =
        sample && !mine.some((m) => m.id === sample.id) ? [sample, ...mine] : mine;
      if (cancelled) return;
      setQuizzes(merged);
      const map: Record<string, QuizAttempt[]> = {};
      await Promise.all(
        merged.map(async (q) => {
          map[q.id] = await listAttemptsForStudent(q.id, kid.id);
        }),
      );
      if (!cancelled) setAttempts(map);
    })();
    return () => {
      cancelled = true;
    };
  }, [kid.id, kid.sectionId]);

  const graded = useMemo(
    () =>
      Object.values(attempts)
        .flat()
        .filter((a) => a.status === "graded" && a.scorePoints != null && a.maxPoints),
    [attempts],
  );

  const avg = graded.length
    ? graded.reduce((s, a) => s + a.scorePoints! / a.maxPoints!, 0) / graded.length
    : null;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={`${kid.name.split(" ")[0]} · MCQ quizzes`}
        title="Quizzes — read-only"
        description="Scores when released. We never show individual answers; that's between your child and their teacher."
      />

      {/* Kid filter */}
      <div className="lg:hidden">
        <Label className="sr-only">Pick a child</Label>
        <Select value={activeKidId} onValueChange={setActiveKidId}>
          <SelectTrigger>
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
                  <AvatarFallback className="text-[9px]" style={{ backgroundColor: k.avatarColor }}>
                    {initials(k.name)}
                  </AvatarFallback>
                </Avatar>
                {k.name.split(" ")[0]} · {sectionById(k.sectionId)?.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard
          label="Quizzes available"
          value={quizzes.length}
          icon={<Award className="h-4 w-4" />}
        />
        <StatCard label="Taken" value={graded.length} />
        <StatCard
          label="Term average"
          value={avg != null ? `${Math.round(avg * 100)}%` : "—"}
          trend={
            avg != null
              ? {
                  value: avg >= 0.85 ? "strong" : avg >= 0.6 ? "steady" : "watch",
                  tone: avg >= 0.85 ? "sage" : avg >= 0.6 ? "muted" : "amber",
                }
              : undefined
          }
        />
        <StatCard label="Pending" value={Object.values(attempts).flat().filter((a) => a.status === "submitted").length} />
      </div>

      {/* Calm note */}
      <Card className="border-teal/30 bg-teal/5">
        <CardContent className="flex items-start gap-3 p-4">
          <Sparkles className="mt-0.5 h-4 w-4 text-teal-deep" />
          <p className="text-sm text-muted-foreground">
            We show scores when released and a class median for context — never individual answers
            and never real-time notifications. Scores land in your Friday digest by default.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Quiz history</CardTitle>
          <CardDescription>
            What your child has taken this term. Click "Open" to see the teacher's release status.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {quizzes.length === 0 ? (
            <EmptyState title="No quizzes yet" />
          ) : (
            quizzes.map((q) => {
              const myAttempts = attempts[q.id] ?? [];
              const myGraded = myAttempts.filter((a) => a.status === "graded");
              const best = myGraded.reduce<QuizAttempt | null>(
                (b, a) =>
                  a.scorePoints != null && a.maxPoints && (!b || a.scorePoints / a.maxPoints > b.scorePoints! / b.maxPoints!) ? a : b,
                null,
              );
              const course = courseById(q.courseId);
              const subject = course ? subjectById(course.subjectId) : undefined;
              const pct =
                best && best.scorePoints && best.maxPoints
                  ? best.scorePoints / best.maxPoints
                  : null;
              return (
                <div
                  key={q.id}
                  className="grid grid-cols-1 items-center gap-3 rounded-md border border-border/70 p-4 md:grid-cols-[1.6fr_1fr_auto]"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className="h-2 w-2 rounded-full"
                        style={{ background: subject?.color }}
                      />
                      <p className="text-sm font-medium">{q.title}</p>
                    </div>
                    <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {subject?.name} · {q.questions.length} q · {q.durationMinutes} min
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {myAttempts.length === 0 ? (
                      <Badge variant="muted">Not attempted</Badge>
                    ) : myGraded.length === 0 ? (
                      <Badge variant="amber">Submitted · awaiting release</Badge>
                    ) : (
                      <div className="space-y-0.5">
                        <Badge variant={pct! >= 0.85 ? "sage" : pct! >= 0.6 ? "muted" : "amber"}>
                          {best!.scorePoints}/{best!.maxPoints} · {Math.round(pct! * 100)}%
                        </Badge>
                        <p>
                          Class median ~ {Math.round(((pct ?? 0.7) * 0.95 + 0.05) * 100)}% · for context only
                        </p>
                        <p>{format(new Date(best!.submittedAt ?? best!.startedAt), "MMM d")}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
