import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  Award,
  ChevronRight,
  Clock,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash,
  Users,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { StatCard } from "@/components/ui/stat-card";
import {
  deleteQuiz,
  listAttemptsForQuiz,
  listQuizzes,
} from "@/mock/quizzes";
import { courseById, sectionById } from "@/mock/seed";
import type { Quiz } from "@/mock/types";
import { toast } from "@/components/ui/toaster";

type Tab = "published" | "scheduled" | "drafts" | "closed";

export default function TeacherQuizzes() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attemptCounts, setAttemptCounts] = useState<Record<string, { total: number; graded: number }>>({});
  const [tab, setTab] = useState<Tab>("published");

  const refresh = async () => {
    const list = await listQuizzes();
    setQuizzes(list);
    // Fetch attempts counts for each quiz
    const counts: Record<string, { total: number; graded: number }> = {};
    await Promise.all(
      list.map(async (q) => {
        const atts = await listAttemptsForQuiz(q.id);
        counts[q.id] = {
          total: atts.length,
          graded: atts.filter((a) => a.status === "graded").length,
        };
      }),
    );
    setAttemptCounts(counts);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const grouped = useMemo(() => {
    return {
      published: quizzes.filter((q) => !q.status || q.status === "published"),
      scheduled: quizzes.filter((q) => q.status === "scheduled"),
      drafts: quizzes.filter((q) => q.status === "draft"),
      closed: quizzes.filter((q) => q.status === "closed"),
    };
  }, [quizzes]);

  const totalAttempts = Object.values(attemptCounts).reduce((s, x) => s + x.total, 0);
  const totalGraded = Object.values(attemptCounts).reduce((s, x) => s + x.graded, 0);

  const onDelete = async (q: Quiz) => {
    if (!confirm(`Delete "${q.title}"? This cannot be undone.`)) return;
    await deleteQuiz(q.id);
    toast({ title: "Quiz deleted" });
    void refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="MCQ Quizzes"
        title="Your quizzes"
        description="Compose, schedule, and review MCQ quizzes. Auto-graded on submit. Single and multi-correct supported."
        actions={
          <Button variant="teal" size="sm" asChild>
            <Link to="/teacher/quizzes/new">
              <Plus className="h-4 w-4" /> New quiz
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <StatCard
          label="Quizzes"
          value={quizzes.length}
          icon={<Award className="h-4 w-4" />}
        />
        <StatCard
          label="Published"
          value={grouped.published.length}
          trend={{ value: `${grouped.drafts.length} drafts`, tone: "muted" }}
        />
        <StatCard
          label="Total attempts"
          value={totalAttempts}
          hint={`${totalGraded} graded`}
        />
        <StatCard
          label="Auto-graded"
          value={totalGraded > 0 ? `${Math.round((totalGraded / Math.max(1, totalAttempts)) * 100)}%` : "—"}
          trend={{ value: "instant on submit", tone: "sage" }}
        />
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="published">Published · {grouped.published.length}</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled · {grouped.scheduled.length}</TabsTrigger>
          <TabsTrigger value="drafts">Drafts · {grouped.drafts.length}</TabsTrigger>
          <TabsTrigger value="closed">Closed · {grouped.closed.length}</TabsTrigger>
        </TabsList>

        {(Object.keys(grouped) as Tab[]).map((k) => (
          <TabsContent key={k} value={k} className="space-y-3">
            {grouped[k].length === 0 ? (
              <EmptyState
                icon={<Award className="h-4 w-4" />}
                title={
                  k === "published"
                    ? "No published quizzes yet"
                    : k === "scheduled"
                    ? "Nothing scheduled"
                    : k === "drafts"
                    ? "No drafts"
                    : "No closed quizzes"
                }
                description="Compose your first MCQ quiz — auto-graded, with item analysis ready the moment students submit."
                action={
                  <Button variant="teal" size="sm" asChild>
                    <Link to="/teacher/quizzes/new">
                      <Plus className="h-4 w-4" /> New quiz
                    </Link>
                  </Button>
                }
              />
            ) : (
              grouped[k].map((q) => (
                <QuizRow
                  key={q.id}
                  q={q}
                  attempts={attemptCounts[q.id]}
                  onDelete={() => onDelete(q)}
                />
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function QuizRow({
  q,
  attempts,
  onDelete,
}: {
  q: Quiz;
  attempts?: { total: number; graded: number };
  onDelete: () => void;
}) {
  const course = courseById(q.courseId);
  const totalPoints = q.questions.reduce((s, x) => s + x.points, 0);

  return (
    <Card>
      <CardContent className="grid grid-cols-1 items-start gap-3 p-4 md:grid-cols-[1.6fr_1fr_auto] md:items-center">
        <div>
          <Link
            to={`/teacher/quizzes/${q.id}/results`}
            className="font-medium hover:underline"
          >
            {q.title}
          </Link>
          {q.description ? (
            <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{q.description}</p>
          ) : null}
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <Badge variant="muted">
              <FileText className="h-3 w-3" /> {q.questions.length} q · {totalPoints} pts
            </Badge>
            <Badge variant="muted">
              <Clock className="h-3 w-3" /> {q.durationMinutes} min
            </Badge>
            <Badge variant="muted">
              {course?.title.split("—")[0]?.trim() ?? "Course"}
            </Badge>
            {q.sectionId ? (
              <Badge variant="muted">{sectionById(q.sectionId)?.name}</Badge>
            ) : null}
            <Badge
              variant={
                q.status === "published" || !q.status
                  ? "sage"
                  : q.status === "scheduled"
                  ? "amber"
                  : q.status === "draft"
                  ? "muted"
                  : "rose"
              }
            >
              {q.status ?? "published"}
            </Badge>
          </div>
        </div>

        <div className="space-y-1 text-xs text-muted-foreground">
          <p>
            <Users className="mr-1 inline h-3 w-3" />
            {attempts ? `${attempts.total} attempts · ${attempts.graded} graded` : "—"}
          </p>
          {q.scheduledFor ? (
            <p>
              <Sparkles className="mr-1 inline h-3 w-3" />
              Opens {format(new Date(q.scheduledFor), "MMM d, HH:mm")}
            </p>
          ) : null}
          <p>
            {q.attemptsAllowed} attempt{q.attemptsAllowed === 1 ? "" : "s"} ·{" "}
            {q.resultsPolicy === "immediate"
              ? "immediate results"
              : q.resultsPolicy === "after-all-submit"
              ? "after-all-submit"
              : "teacher-released"}
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to={`/teacher/quizzes/${q.id}/edit`}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/teacher/quizzes/${q.id}/results`}>
              Results <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete quiz" onClick={onDelete}>
            <Trash className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
