import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCheck,
  ClipboardList,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { RequiredMark } from "@/components/ui/required-mark";
import { createQuiz, getQuiz, updateQuiz } from "@/mock/quizzes";
import { store } from "@/mock/seed";
import type {
  Quiz,
  QuizAttemptsPolicy,
  QuizQuestion,
  QuizResultsPolicy,
} from "@/mock/types";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

let localQIdSeed = 0;
function newQuestionId() {
  localQIdSeed++;
  return `qq_local_${Date.now()}_${localQIdSeed}`;
}
function newChoiceId() {
  localQIdSeed++;
  return `ch_local_${Date.now()}_${localQIdSeed}`;
}

type Draft = {
  title: string;
  description: string;
  courseId: string;
  sectionId: string;
  durationMinutes: number;
  attemptsAllowed: number;
  attemptsPolicy: QuizAttemptsPolicy;
  resultsPolicy: QuizResultsPolicy;
  shuffleQuestions: boolean;
  shuffleChoices: boolean;
  scheduledFor: string;
  honorPledge: string;
  questions: QuizQuestion[];
};

const DEFAULT_PLEDGE =
  "I confirm this work is my own and I will not share questions with classmates until the quiz closes.";

function blankQuestion(): QuizQuestion {
  return {
    id: newQuestionId(),
    prompt: "",
    kind: "single",
    points: 1,
    choices: [
      { id: newChoiceId(), label: "" },
      { id: newChoiceId(), label: "" },
      { id: newChoiceId(), label: "" },
      { id: newChoiceId(), label: "" },
    ],
    correctAnswerIds: [],
    explanation: "",
  };
}

export default function QuizComposer() {
  const { quizId } = useParams<{ quizId?: string }>();
  const navigate = useNavigate();
  const editing = !!quizId;

  const [draft, setDraft] = useState<Draft>(() => ({
    title: "",
    description: "",
    courseId: store.courses[0]?.id ?? "",
    sectionId: store.courses[0]?.sectionIds[0] ?? "",
    durationMinutes: 15,
    attemptsAllowed: 2,
    attemptsPolicy: "best",
    resultsPolicy: "immediate",
    shuffleQuestions: false,
    shuffleChoices: true,
    scheduledFor: format(new Date(Date.now() + 60 * 60_000), "yyyy-MM-dd'T'HH:mm"),
    honorPledge: DEFAULT_PLEDGE,
    questions: [blankQuestion()],
  }));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!quizId) return;
    let cancelled = false;
    getQuiz(quizId).then((q) => {
      if (cancelled || !q) return;
      setDraft({
        title: q.title,
        description: q.description ?? "",
        courseId: q.courseId,
        sectionId: q.sectionId ?? store.courses.find((c) => c.id === q.courseId)?.sectionIds[0] ?? "",
        durationMinutes: q.durationMinutes,
        attemptsAllowed: q.attemptsAllowed,
        attemptsPolicy: q.attemptsPolicy ?? "best",
        resultsPolicy: q.resultsPolicy ?? "immediate",
        shuffleQuestions: q.shuffleQuestions ?? false,
        shuffleChoices: q.shuffleChoices ?? true,
        scheduledFor: q.scheduledFor
          ? format(new Date(q.scheduledFor), "yyyy-MM-dd'T'HH:mm")
          : format(new Date(), "yyyy-MM-dd'T'HH:mm"),
        honorPledge: q.honorPledge ?? DEFAULT_PLEDGE,
        questions: q.questions.length ? q.questions : [blankQuestion()],
      });
    });
    return () => {
      cancelled = true;
    };
  }, [quizId]);

  const course = useMemo(
    () => store.courses.find((c) => c.id === draft.courseId),
    [draft.courseId],
  );

  const totalPoints = draft.questions.reduce((s, q) => s + (q.points || 0), 0);
  const validQuestions = draft.questions.filter(
    (q) =>
      q.prompt.trim().length >= 4 &&
      (q.choices ?? []).filter((c) => c.label.trim()).length >= 2 &&
      (q.correctAnswerIds?.length ?? 0) >= 1,
  );
  const valid = draft.title.trim().length >= 4 && validQuestions.length >= 1;

  const setQ = (id: string, patch: Partial<QuizQuestion>) =>
    setDraft((d) => ({
      ...d,
      questions: d.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));

  const move = (id: string, dir: -1 | 1) =>
    setDraft((d) => {
      const arr = [...d.questions];
      const i = arr.findIndex((q) => q.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= arr.length) return d;
      [arr[i]!, arr[j]!] = [arr[j]!, arr[i]!];
      return { ...d, questions: arr };
    });

  const remove = (id: string) =>
    setDraft((d) => ({ ...d, questions: d.questions.filter((q) => q.id !== id) }));

  const add = () =>
    setDraft((d) => ({ ...d, questions: [...d.questions, blankQuestion()] }));

  const setChoice = (qid: string, cid: string, label: string) =>
    setQ(qid, {
      choices: draft.questions
        .find((q) => q.id === qid)
        ?.choices?.map((c) => (c.id === cid ? { ...c, label } : c)),
    });

  const addChoice = (qid: string) =>
    setQ(qid, {
      choices: [
        ...(draft.questions.find((q) => q.id === qid)?.choices ?? []),
        { id: newChoiceId(), label: "" },
      ],
    });

  const removeChoice = (qid: string, cid: string) => {
    const q = draft.questions.find((x) => x.id === qid);
    if (!q) return;
    setQ(qid, {
      choices: q.choices?.filter((c) => c.id !== cid),
      correctAnswerIds: q.correctAnswerIds?.filter((x) => x !== cid),
    });
  };

  const toggleCorrect = (qid: string, cid: string) => {
    const q = draft.questions.find((x) => x.id === qid);
    if (!q) return;
    if (q.kind === "single") {
      setQ(qid, { correctAnswerIds: [cid] });
    } else {
      const cur = new Set(q.correctAnswerIds ?? []);
      if (cur.has(cid)) cur.delete(cid);
      else cur.add(cid);
      setQ(qid, { correctAnswerIds: [...cur] });
    }
  };

  const onSave = async (asDraft: boolean) => {
    if (!valid) return;
    setSaving(true);
    try {
      const payload = {
        title: draft.title,
        description: draft.description,
        courseId: draft.courseId,
        sectionId: draft.sectionId,
        durationMinutes: draft.durationMinutes,
        attemptsAllowed: draft.attemptsAllowed,
        attemptsPolicy: draft.attemptsPolicy,
        resultsPolicy: draft.resultsPolicy,
        shuffleQuestions: draft.shuffleQuestions,
        shuffleChoices: draft.shuffleChoices,
        scheduledFor: new Date(draft.scheduledFor).toISOString(),
        honorPledge: draft.honorPledge,
        questionIds: draft.questions.map((q) => q.id),
        questions: draft.questions,
        status: (asDraft ? "draft" : "published") as Quiz["status"],
      };
      if (editing && quizId) {
        await updateQuiz(quizId, payload);
        toast({ title: "Saved", description: asDraft ? "Saved as draft" : "Updated" });
      } else {
        const q = await createQuiz(payload);
        toast({
          title: asDraft ? "Saved as draft" : "Published",
          description: q.title,
        });
        navigate(`/teacher/quizzes/${q.id}/results`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={editing ? "Edit quiz" : "New quiz"}
        title={editing ? draft.title || "Untitled quiz" : "Compose a quiz"}
        description="MCQ-only v1 — single or multi correct. Auto-graded on submit. Add an explanation per question so students learn from review."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => onSave(true)} disabled={!valid || saving}>
              <Save className="h-4 w-4" /> Save draft
            </Button>
            <Button variant="teal" size="sm" onClick={() => onSave(false)} disabled={!valid || saving}>
              <Send className="h-4 w-4" /> {saving ? "Saving…" : editing ? "Save & publish" : "Publish"}
            </Button>
          </>
        }
      />

      <Link
        to="/teacher/assignments"
        className="ornament inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3 w-3" /> Back to assignments
      </Link>

      <Tabs defaultValue="meta">
        <TabsList className="w-full overflow-x-auto">
          <TabsTrigger value="meta">Details</TabsTrigger>
          <TabsTrigger value="questions">Questions · {draft.questions.length}</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="meta" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Meta</CardTitle>
              <CardDescription>
                Title, course, scheduling, and policy. Students see the title and description on
                the pre-flight screen.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="q-title">
                  Title <RequiredMark />
                </Label>
                <Input
                  id="q-title"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="e.g. Algebra basics — check-in"
                  required
                  aria-required="true"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="q-desc">Description</Label>
                <textarea
                  id="q-desc"
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  placeholder="What this quiz covers, and what kind of preparation students should bring."
                  className="min-h-[80px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Course</Label>
                  <Select
                    value={draft.courseId}
                    onValueChange={(v) => {
                      const c = store.courses.find((x) => x.id === v);
                      setDraft({
                        ...draft,
                        courseId: v,
                        sectionId: c?.sectionIds[0] ?? "",
                      });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {store.courses.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Section</Label>
                  <Select value={draft.sectionId} onValueChange={(v) => setDraft({ ...draft, sectionId: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(course?.sectionIds ?? store.sections.map((s) => s.id)).map((sid) => (
                        <SelectItem key={sid} value={sid}>
                          {store.sections.find((s) => s.id === sid)?.name ?? sid}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="space-y-1.5">
                  <Label htmlFor="q-dur">Duration (min)</Label>
                  <Input
                    id="q-dur"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={180}
                    value={draft.durationMinutes}
                    onChange={(e) =>
                      setDraft({ ...draft, durationMinutes: Math.max(1, Number(e.target.value) || 1) })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-att">Attempts</Label>
                  <Input
                    id="q-att"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={5}
                    value={draft.attemptsAllowed}
                    onChange={(e) =>
                      setDraft({ ...draft, attemptsAllowed: Math.max(1, Number(e.target.value) || 1) })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Attempts policy</Label>
                  <Select
                    value={draft.attemptsPolicy}
                    onValueChange={(v) => setDraft({ ...draft, attemptsPolicy: v as QuizAttemptsPolicy })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="best">Best score</SelectItem>
                      <SelectItem value="latest">Latest attempt</SelectItem>
                      <SelectItem value="avg">Average</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Results</Label>
                  <Select
                    value={draft.resultsPolicy}
                    onValueChange={(v) => setDraft({ ...draft, resultsPolicy: v as QuizResultsPolicy })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="after-all-submit">After everyone submits</SelectItem>
                      <SelectItem value="teacher-released">Teacher-released</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="q-sched">Open at</Label>
                  <Input
                    id="q-sched"
                    type="datetime-local"
                    value={draft.scheduledFor}
                    onChange={(e) => setDraft({ ...draft, scheduledFor: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-pledge">Honor pledge</Label>
                  <Input
                    id="q-pledge"
                    value={draft.honorPledge}
                    onChange={(e) => setDraft({ ...draft, honorPledge: e.target.value })}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={draft.shuffleQuestions}
                    onCheckedChange={(c) => setDraft({ ...draft, shuffleQuestions: !!c })}
                  />
                  Shuffle question order per student
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={draft.shuffleChoices}
                    onCheckedChange={(c) => setDraft({ ...draft, shuffleChoices: !!c })}
                  />
                  Shuffle choice order per student
                </label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions" className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {draft.questions.length} question{draft.questions.length === 1 ? "" : "s"} ·{" "}
              {totalPoints} total point{totalPoints === 1 ? "" : "s"} ·{" "}
              {validQuestions.length}/{draft.questions.length} fully composed
            </p>
            <Button variant="teal" size="sm" onClick={add}>
              <Plus className="h-4 w-4" /> Add question
            </Button>
          </div>

          {draft.questions.map((q, i) => (
            <Card key={q.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start gap-2">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-muted font-mono text-xs">
                    {i + 1}
                  </span>
                  <div className="flex-1 space-y-2">
                    <Label className="sr-only" htmlFor={`q-${q.id}-prompt`}>
                      Question prompt
                    </Label>
                    <textarea
                      id={`q-${q.id}-prompt`}
                      value={q.prompt}
                      onChange={(e) => setQ(q.id, { prompt: e.target.value })}
                      placeholder="Question prompt"
                      className="min-h-[60px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                    />
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <RadioGroup
                        value={q.kind}
                        onValueChange={(v) =>
                          setQ(q.id, {
                            kind: v as "single" | "multi",
                            // Clear correct answers when switching to single
                            correctAnswerIds: v === "single" ? q.correctAnswerIds?.slice(0, 1) : q.correctAnswerIds,
                          })
                        }
                        className="flex gap-1.5 space-y-0"
                        aria-label="Question type"
                      >
                        <KindChip value="single" current={q.kind} label="Single correct" />
                        <KindChip value="multi" current={q.kind} label="Multi correct" />
                      </RadioGroup>
                      <Label htmlFor={`q-${q.id}-pts`} className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        Points
                      </Label>
                      <Input
                        id={`q-${q.id}-pts`}
                        type="number"
                        min={1}
                        max={20}
                        value={q.points}
                        onChange={(e) => setQ(q.id, { points: Math.max(1, Number(e.target.value) || 1) })}
                        className="h-8 w-16"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Move up"
                      onClick={() => move(q.id, -1)}
                      disabled={i === 0}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Move down"
                      onClick={() => move(q.id, 1)}
                      disabled={i === draft.questions.length - 1}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete question"
                      onClick={() => remove(q.id)}
                      disabled={draft.questions.length === 1}
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Choices */}
                <div className="space-y-1.5 pl-9">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Choices · click the box to mark correct
                  </p>
                  {(q.choices ?? []).map((c) => {
                    const correct = (q.correctAnswerIds ?? []).includes(c.id);
                    return (
                      <div
                        key={c.id}
                        className={cn(
                          "flex items-center gap-2 rounded-md border p-2",
                          correct ? "border-sage/40 bg-sage/5" : "border-border bg-card",
                        )}
                      >
                        <button
                          onClick={() => toggleCorrect(q.id, c.id)}
                          aria-label="Mark correct"
                          className={cn(
                            "grid h-6 w-6 place-items-center rounded-md border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            correct
                              ? "border-sage-deep bg-sage text-white"
                              : "border-input bg-background hover:border-input/60",
                          )}
                        >
                          {correct ? <Check className="h-3.5 w-3.5" /> : null}
                        </button>
                        <Input
                          value={c.label}
                          onChange={(e) => setChoice(q.id, c.id, e.target.value)}
                          placeholder="Choice text"
                          className="h-8"
                          aria-label="Choice text"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Remove choice"
                          onClick={() => removeChoice(q.id, c.id)}
                          disabled={(q.choices?.length ?? 0) <= 2}
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    );
                  })}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    onClick={() => addChoice(q.id)}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add choice
                  </Button>
                </div>

                {/* Explanation */}
                <div className="space-y-1 pl-9">
                  <Label htmlFor={`q-${q.id}-exp`} className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    Explanation (shown in review)
                  </Label>
                  <Input
                    id={`q-${q.id}-exp`}
                    value={q.explanation ?? ""}
                    onChange={(e) => setQ(q.id, { explanation: e.target.value })}
                    placeholder="Optional — why the correct answer is correct."
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="preview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-teal-deep" /> What students will see
              </CardTitle>
              <CardDescription>Compose mode — answers stay editable.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {draft.questions.map((q, i) => (
                <div key={q.id} className="space-y-2">
                  <p className="ornament text-[11px]">
                    Question {i + 1} · {q.points} pts ·{" "}
                    {q.kind === "single" ? "pick one" : "pick all that apply"}
                  </p>
                  <p className="font-display text-lg tracking-tight">
                    {q.prompt || <span className="text-muted-foreground">(prompt missing)</span>}
                  </p>
                  <ul className="space-y-1.5">
                    {(q.choices ?? []).map((c) => {
                      const correct = q.correctAnswerIds?.includes(c.id);
                      return (
                        <li
                          key={c.id}
                          className={cn(
                            "flex items-start gap-2 rounded-md border p-2.5 text-sm",
                            correct ? "border-sage/40 bg-sage/5" : "border-border bg-card",
                          )}
                        >
                          {correct ? (
                            <CheckCheck className="mt-0.5 h-3.5 w-3.5 text-sage-deep" />
                          ) : (
                            <span className="mt-0.5 grid h-3.5 w-3.5 place-items-center rounded-full border border-input bg-background" />
                          )}
                          <span>{c.label || <span className="text-muted-foreground">(choice missing)</span>}</span>
                        </li>
                      );
                    })}
                  </ul>
                  {q.explanation ? (
                    <p className="rounded-md border border-border/70 bg-muted/30 p-2 text-xs text-muted-foreground">
                      {q.explanation}
                    </p>
                  ) : null}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {validQuestions.length < draft.questions.length ? (
        <Card className="border-amber/30 bg-amber/5">
          <CardContent className="flex items-start gap-2 p-3 text-sm">
            <ClipboardList className="mt-0.5 h-4 w-4 text-amber-deep" />
            <span className="text-amber-deep">
              {draft.questions.length - validQuestions.length} question
              {draft.questions.length - validQuestions.length === 1 ? "" : "s"} need a prompt, at
              least two choices, and a marked correct answer.
            </span>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function KindChip({
  value,
  current,
  label,
}: {
  value: "single" | "multi";
  current: string;
  label: string;
}) {
  return (
    <RadioGroupItem
      value={value}
      className={cn(
        "border px-2 py-1 text-xs",
        current === value ? "border-ink bg-ink/90 text-cream" : "border-border bg-card",
      )}
    >
      <Badge variant="muted" className="bg-transparent border-0 px-0 py-0 text-current">
        {label}
      </Badge>
    </RadioGroupItem>
  );
}
