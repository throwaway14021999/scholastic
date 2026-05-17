import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  FileSignature,
  PenLine,
  RefreshCw,
  Send,
  Sparkles,
  Wand2,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  editStats,
  generateAllDrafts,
  generateDraft,
  listReportCards,
  releaseAll,
  saveComment,
  sendToReview,
} from "@/mock/reportcards";
import { store } from "@/mock/seed";
import type { ReportCardEntry, ReportCardFormat, ReportCardStatus } from "@/mock/types";
import { toast } from "@/components/ui/toaster";
import { cn, initials } from "@/lib/utils";

const STATUS_LABEL: Record<ReportCardStatus, string> = {
  blank: "Blank",
  drafted: "AI drafted",
  edited: "Teacher edited",
  "hod-review": "Awaiting HOD",
  released: "Released",
};

const STATUS_TONE: Record<
  ReportCardStatus,
  "muted" | "teal" | "amber" | "sage" | "rose"
> = {
  blank: "muted",
  drafted: "teal",
  edited: "amber",
  "hod-review": "amber",
  released: "sage",
};

export default function TeacherReportCards() {
  const sections = useMemo(
    () => store.sections.slice(0, 6).map((s) => ({ id: s.id, name: s.name })),
    [],
  );
  const [sectionId, setSectionId] = useState<string>(sections[0]?.id ?? "");
  const [list, setList] = useState<ReportCardEntry[]>([]);
  const [format, setFormat] = useState<ReportCardFormat>("cbse");
  const [generatingAll, setGeneratingAll] = useState(false);
  const [tab, setTab] = useState<"all" | "blank" | "drafted" | "released">("all");

  const refresh = useCallback(async () => {
    if (!sectionId) return;
    const xs = await listReportCards(sectionId);
    setList(xs);
  }, [sectionId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = useMemo(() => editStats(list), [list]);
  const counts = useMemo(() => {
    return {
      total: list.length,
      blank: list.filter((e) => e.status === "blank").length,
      drafted: list.filter((e) => e.status === "drafted" || e.status === "edited").length,
      review: list.filter((e) => e.status === "hod-review").length,
      released: list.filter((e) => e.status === "released").length,
    };
  }, [list]);

  const filtered = useMemo(() => {
    if (tab === "blank") return list.filter((e) => e.status === "blank");
    if (tab === "drafted")
      return list.filter((e) => e.status === "drafted" || e.status === "edited");
    if (tab === "released") return list.filter((e) => e.status === "released");
    return list;
  }, [list, tab]);

  const onGenerateAll = async () => {
    setGeneratingAll(true);
    await generateAllDrafts(sectionId);
    setGeneratingAll(false);
    await refresh();
    toast({
      title: "Drafts generated",
      description: `${counts.total} narrative comments drafted. Review and edit before release.`,
    });
  };

  const onDraft = async (studentId: string) => {
    await generateDraft(sectionId, studentId);
    await refresh();
  };

  const onSave = async (studentId: string, comment: string) => {
    await saveComment(sectionId, studentId, comment);
    await refresh();
  };

  const onSendToReview = async (studentId: string) => {
    await sendToReview(sectionId, studentId);
    await refresh();
  };

  const onRelease = async () => {
    const n = await releaseAll(sectionId);
    await refresh();
    toast({
      title: `${n} report cards released`,
      description: "Parents notified via the school's WhatsApp channel and email.",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Term 2 · Report cards"
        title={
          <>
            Narrative comments —{" "}
            <span className="italic text-teal-deep">AI-drafted, teacher-edited</span>
          </>
        }
        description="Two weekends back. Draft 28 board-format comments in minutes, edit any one in place, send to HOD review, release in one tap. The audit log tracks what AI drafted versus what you changed."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={onGenerateAll}
              disabled={generatingAll || counts.total === 0}
            >
              {generatingAll ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {generatingAll ? "Drafting…" : "Generate all drafts"}
            </Button>
            <Button
              variant="teal"
              size="sm"
              onClick={onRelease}
              disabled={counts.review + counts.drafted === 0}
            >
              <Send className="h-4 w-4" /> Release to parents
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Students"
            value={counts.total}
            icon={<FileSignature className="h-4 w-4" />}
            hint={sections.find((s) => s.id === sectionId)?.name ?? ""}
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="AI drafts ready"
            value={counts.drafted + counts.review}
            icon={<Sparkles className="h-4 w-4" />}
            trend={
              counts.drafted + counts.review > 0
                ? { value: "review & release", tone: "amber" }
                : { value: "tap Generate all", tone: "muted" }
            }
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Edited from AI"
            value={`${stats.editedPct}%`}
            icon={<PenLine className="h-4 w-4" />}
            trend={{ value: "your voice", tone: "muted" }}
            hint="tracked per word"
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Released"
            value={counts.released}
            icon={<CheckCircle2 className="h-4 w-4" />}
            trend={{ value: "parents notified", tone: "sage" }}
          />
        </Reveal>
      </div>

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Section
              </span>
              <Select value={sectionId} onValueChange={setSectionId}>
                <SelectTrigger className="h-9 w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sections.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Format
              </span>
              <Select
                value={format}
                onValueChange={(v) => setFormat(v as ReportCardFormat)}
              >
                <SelectTrigger className="h-9 w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cbse">CBSE narrative</SelectItem>
                  <SelectItem value="icse">ICSE remarks</SelectItem>
                  <SelectItem value="internal">Internal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="ml-auto text-[11px] text-muted-foreground">
              <Clock className="mr-1 inline h-3 w-3" />
              Audit log records AI-draft → teacher-edit per student.
            </p>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="all">All ({counts.total})</TabsTrigger>
              <TabsTrigger value="blank">Blank ({counts.blank})</TabsTrigger>
              <TabsTrigger value="drafted">
                Drafted ({counts.drafted + counts.review})
              </TabsTrigger>
              <TabsTrigger value="released">Released ({counts.released})</TabsTrigger>
            </TabsList>

            <TabsContent value={tab} className="pt-3">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Nothing in this view yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {filtered.map((e) => (
                    <EntryCard
                      key={e.studentId}
                      e={e}
                      format={format}
                      onDraft={() => onDraft(e.studentId)}
                      onSave={(c) => onSave(e.studentId, c)}
                      onReview={() => onSendToReview(e.studentId)}
                    />
                  ))}
                </ul>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

function EntryCard({
  e,
  format,
  onDraft,
  onSave,
  onReview,
}: {
  e: ReportCardEntry;
  format: ReportCardFormat;
  onDraft: () => void;
  onSave: (c: string) => void;
  onReview: () => void;
}) {
  const [draft, setDraft] = useState(e.teacherComment ?? "");
  const [generating, setGenerating] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraft(e.teacherComment ?? "");
    setDirty(false);
  }, [e.teacherComment, e.studentId]);

  const onGen = async () => {
    setGenerating(true);
    await onDraft();
    setGenerating(false);
  };
  const onCommit = () => {
    onSave(draft);
    setDirty(false);
  };

  const editedFromAI =
    e.aiDraft != null && e.teacherComment != null && e.aiDraft !== e.teacherComment;

  return (
    <li className="rounded-lg border border-border/70 bg-card">
      <div className="grid gap-3 p-4 lg:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          <div className="flex items-start gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="text-[10px]">
                {initials(e.studentName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="font-medium leading-tight">{e.studentName}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Term avg {e.termAverage}% · Attn {e.attendancePct}%
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            <Badge
              variant={
                e.behaviorTone === "positive"
                  ? "sage"
                  : e.behaviorTone === "concern"
                  ? "rose"
                  : "muted"
              }
            >
              {e.behaviorTone}
            </Badge>
            <Badge variant={STATUS_TONE[e.status]}>{STATUS_LABEL[e.status]}</Badge>
          </div>
          <div className="rounded-md bg-muted/40 p-2 text-[11px] leading-relaxed">
            <p className="font-medium text-foreground/80">Signals fed to AI</p>
            <p>
              Strengths: <em>{e.strengths.join("; ")}</em>
            </p>
            <p>
              Growth: <em>{e.growth.join("; ")}</em>
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {!e.aiDraft ? (
            <div className="rounded-lg border border-dashed border-border/60 bg-card/40 p-4 text-center">
              <Sparkles className="mx-auto h-5 w-5 text-teal-deep" />
              <p className="mt-2 text-sm font-medium">No draft yet</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Generate a {format.toUpperCase()} narrative grounded in this student's signals.
              </p>
              <Button
                variant="teal"
                size="sm"
                className="mt-2"
                onClick={onGen}
                disabled={generating}
              >
                {generating ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                {generating ? "Drafting…" : "Generate draft"}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <p className="ornament text-[10px]">
                  AI draft · {e.generatedAt ? format1(e.generatedAt) : ""}
                </p>
                {editedFromAI ? (
                  <span className="text-[10px] uppercase tracking-wider text-amber-deep">
                    edited from AI
                  </span>
                ) : null}
                <button
                  className="ml-auto text-[11px] text-muted-foreground underline-offset-2 hover:underline focus-visible:underline"
                  onClick={onGen}
                  disabled={generating}
                >
                  {generating ? "Regenerating…" : "Regenerate"}
                </button>
              </div>
              {editedFromAI ? (
                <p className="rounded-md border-l-2 border-border bg-muted/30 px-3 py-2 text-[12px] leading-relaxed italic text-muted-foreground">
                  Original AI draft: {e.aiDraft}
                </p>
              ) : null}
              <textarea
                value={draft}
                onChange={(ev) => {
                  setDraft(ev.target.value);
                  setDirty(true);
                }}
                onBlur={onCommit}
                rows={5}
                className={cn(
                  "w-full rounded-md border border-input bg-background p-3 text-[14px] leading-relaxed shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
                aria-label={`Comment for ${e.studentName}`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-muted-foreground">
                  {draft.split(/\s+/).filter(Boolean).length} words
                  {e.aiTokensUsed ? ` · ~${e.aiTokensUsed} AI tokens used` : ""}
                </span>
                {dirty ? (
                  <Badge variant="amber">unsaved</Badge>
                ) : (
                  <Badge variant="muted">saved</Badge>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="ml-auto"
                  onClick={onReview}
                  disabled={e.status === "hod-review" || e.status === "released"}
                >
                  Send to HOD review <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </li>
  );
}

function format1(iso: string) {
  try {
    return format(new Date(iso), "MMM d HH:mm");
  } catch {
    return "";
  }
}
