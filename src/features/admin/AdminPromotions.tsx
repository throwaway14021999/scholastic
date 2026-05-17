import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarRange,
  CheckCheck,
  Download,
  GraduationCap,
  Pause,
  RotateCcw,
  Search,
  Sparkles,
  UserCheck,
  UserX,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  commitPromotions,
  eligibleNextGrade,
  listPromotionPlan,
  OUTCOME_LABEL,
  sectionsForGrade,
  type PromotionEntry,
  type PromotionOutcome,
} from "@/mock/promotions";
import { store, sectionById, studentById } from "@/mock/seed";
import type { GradeLevel } from "@/mock/types";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

const ACADEMIC_YEAR = "2025/26";
const NEXT_YEAR = "2026/27";

const OUTCOME_ICON: Record<PromotionOutcome, React.ComponentType<{ className?: string }>> = {
  promote: UserCheck,
  retain: Pause,
  graduate: GraduationCap,
  "transfer-out": UserX,
};

const OUTCOME_TONE: Record<PromotionOutcome, "sage" | "amber" | "teal" | "rose"> = {
  promote: "sage",
  retain: "amber",
  graduate: "teal",
  "transfer-out": "rose",
};

export default function AdminPromotions() {
  const me = useCurrentUser();
  const [plan, setPlan] = useState<PromotionEntry[] | null>(null);
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [outcomeFilter, setOutcomeFilter] = useState<"all" | PromotionOutcome>("all");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [committed, setCommitted] = useState(false);

  const refresh = async () => {
    const fresh = await listPromotionPlan();
    setPlan(fresh);
    setCommitted(false);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const stats = useMemo(() => {
    if (!plan)
      return { total: 0, promote: 0, retain: 0, graduate: 0, transfer: 0, sectionTransfers: 0 };
    let promote = 0;
    let retain = 0;
    let graduate = 0;
    let transfer = 0;
    let sectionTransfers = 0;
    for (const e of plan) {
      if (e.outcome === "promote") promote++;
      else if (e.outcome === "retain") retain++;
      else if (e.outcome === "graduate") graduate++;
      else transfer++;
      if (e.toSectionId && e.toSectionId !== e.fromSectionId) sectionTransfers++;
    }
    return { total: plan.length, promote, retain, graduate, transfer, sectionTransfers };
  }, [plan]);

  const filtered = useMemo(() => {
    if (!plan) return [];
    const q = query.trim().toLowerCase();
    return plan.filter((e) => {
      const s = studentById(e.studentId);
      if (!s) return false;
      if (sectionFilter !== "all" && e.fromSectionId !== sectionFilter) return false;
      if (outcomeFilter !== "all" && e.outcome !== outcomeFilter) return false;
      if (q && !s.name.toLowerCase().includes(q) && !String(s.rollNumber).includes(q))
        return false;
      return true;
    });
  }, [plan, query, sectionFilter, outcomeFilter]);

  const updateEntry = (studentId: string, patch: Partial<PromotionEntry>) => {
    setPlan((cur) => {
      if (!cur) return cur;
      return cur.map((e) => (e.studentId === studentId ? { ...e, ...patch } : e));
    });
  };

  const setOutcome = (studentId: string, outcome: PromotionOutcome) => {
    const cur = plan?.find((e) => e.studentId === studentId);
    if (!cur) return;
    if (outcome === "promote") {
      const nxtGrade = eligibleNextGrade(cur.fromGradeLevel);
      const nxtSection = sectionsForGrade(nxtGrade)[0]?.id;
      updateEntry(studentId, { outcome, toGradeLevel: nxtGrade, toSectionId: nxtSection });
    } else if (outcome === "retain") {
      updateEntry(studentId, {
        outcome,
        toGradeLevel: cur.fromGradeLevel,
        toSectionId: cur.fromSectionId,
      });
    } else if (outcome === "graduate") {
      updateEntry(studentId, { outcome, toGradeLevel: undefined, toSectionId: undefined });
    } else {
      updateEntry(studentId, { outcome, toGradeLevel: undefined, toSectionId: undefined });
    }
  };

  const onCommit = async () => {
    if (!plan) return;
    setCommitting(true);
    try {
      const result = await commitPromotions(plan, me.id);
      toast({
        title: "Promotions committed",
        description: `${result.moved} promoted · ${result.held} held · ${result.graduated} graduated`,
      });
      setCommitted(true);
      setConfirmOpen(false);
      await refresh();
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Year-end · academic year cutover"
        title={
          <>
            Promote, hold, graduate.
            <span className="ml-2 text-xl font-normal italic text-muted-foreground sm:text-2xl md:text-3xl">
              {ACADEMIC_YEAR} → {NEXT_YEAR}
            </span>
          </>
        }
        description="Bulk-first. Default is promote-everyone-up; tap any row to mark a hold-back or change the section. Nothing is final until you commit."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void refresh()}>
              <RotateCcw className="h-4 w-4" /> Reset to default
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4" /> Export plan
            </Button>
            <Button
              variant="teal"
              size="sm"
              disabled={!plan || committed}
              onClick={() => setConfirmOpen(true)}
            >
              <CheckCheck className="h-4 w-4" /> Commit promotions
            </Button>
          </>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-5">
        <Reveal delay={0}>
          <StatCard
            label="Total students"
            value={stats.total}
            icon={<CalendarRange className="h-4 w-4" />}
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Promote"
            value={stats.promote}
            icon={<UserCheck className="h-4 w-4" />}
            trend={{ value: "default", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Retain"
            value={stats.retain}
            icon={<Pause className="h-4 w-4" />}
            trend={{ value: `${Math.round((stats.retain / Math.max(1, stats.total)) * 100)}%`, tone: "amber" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Graduate"
            value={stats.graduate}
            icon={<GraduationCap className="h-4 w-4" />}
            trend={{ value: "Grade 12", tone: "muted" }}
          />
        </Reveal>
        <Reveal delay={160}>
          <StatCard
            label="Section transfers"
            value={stats.sectionTransfers}
            icon={<Sparkles className="h-4 w-4" />}
            trend={{ value: "across all outcomes", tone: "muted" }}
          />
        </Reveal>
      </div>

      <Card className="border-teal/30 bg-teal/5">
        <CardContent className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-base tracking-tight sm:text-lg">
              How year-end works.
            </p>
            <p className="text-xs text-muted-foreground sm:text-sm">
              We start with everyone marked <strong>promote</strong> to the next grade. Toggle to{" "}
              <strong>retain</strong> for hold-backs. Grade 12 is set to{" "}
              <strong>graduate</strong> automatically. Section moves can happen across any outcome.
              When you commit, the change writes to every student's record and an audit entry is
              filed.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle as="h2">Roster — proposed plan</CardTitle>
          <CardDescription>
            {filtered.length} of {stats.total} students shown.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search by name or roll"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search students"
                autoComplete="off"
              />
            </div>
            <Select value={sectionFilter} onValueChange={setSectionFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sections</SelectItem>
                {store.sections.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={outcomeFilter}
              onValueChange={(v) => setOutcomeFilter(v as typeof outcomeFilter)}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All outcomes</SelectItem>
                <SelectItem value="promote">Promote</SelectItem>
                <SelectItem value="retain">Retain</SelectItem>
                <SelectItem value="graduate">Graduate</SelectItem>
                <SelectItem value="transfer-out">Transfer out</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No students match"
              description="Adjust the filters above."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setSectionFilter("all");
                    setOutcomeFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Student</TableHead>
                  <TableHead scope="col">From</TableHead>
                  <TableHead scope="col">Outcome</TableHead>
                  <TableHead scope="col">To</TableHead>
                  <TableHead scope="col" className="w-8" aria-label="" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.slice(0, 80).map((e) => {
                  const s = studentById(e.studentId);
                  if (!s) return null;
                  const Icon = OUTCOME_ICON[e.outcome];
                  const tone = OUTCOME_TONE[e.outcome];
                  const movingSection =
                    e.toSectionId && e.toSectionId !== e.fromSectionId;
                  return (
                    <TableRow key={e.studentId}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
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
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="muted">Grade {e.fromGradeLevel}</Badge>
                          <Badge variant="muted">
                            {sectionById(e.fromSectionId)?.name}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <OutcomePicker
                          value={e.outcome}
                          onChange={(o) => setOutcome(s.id, o)}
                          isTopGrade={e.fromGradeLevel === "12"}
                        />
                      </TableCell>
                      <TableCell>
                        {e.outcome === "graduate" ? (
                          <Badge variant="teal">
                            <GraduationCap className="h-3 w-3" /> Alumni
                          </Badge>
                        ) : e.outcome === "transfer-out" ? (
                          <Badge variant="rose">Transfer file</Badge>
                        ) : e.toGradeLevel ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="muted">Grade {e.toGradeLevel}</Badge>
                            <Select
                              value={e.toSectionId ?? ""}
                              onValueChange={(v) =>
                                updateEntry(s.id, { toSectionId: v })
                              }
                            >
                              <SelectTrigger className="h-7 w-[100px] text-xs">
                                <SelectValue placeholder="Section" />
                              </SelectTrigger>
                              <SelectContent>
                                {sectionsForGrade(e.toGradeLevel as GradeLevel).map((sec) => (
                                  <SelectItem key={sec.id} value={sec.id}>
                                    {sec.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            {movingSection ? (
                              <Badge variant={tone}>
                                <ArrowRight className="h-3 w-3" /> section change
                              </Badge>
                            ) : null}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Icon className={cn("h-3.5 w-3.5", `text-${tone}-deep`)} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}

          {filtered.length > 80 ? (
            <p className="text-center text-xs text-muted-foreground">
              Showing first 80 of {filtered.length}. Refine filters to narrow.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Commit promotions — final</DialogTitle>
            <DialogDescription>
              The plan below applies to every student. Grade 12 graduates leave the roster.
              Retentions stay on the same grade. Section changes are part of either path.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 rounded-md border border-border/70 bg-muted/40 p-3 text-sm">
            <Row label="Promoted">{stats.promote}</Row>
            <Row label="Retained">{stats.retain}</Row>
            <Row label="Graduated">{stats.graduate}</Row>
            <Row label="Section changes">{stats.sectionTransfers}</Row>
          </div>
          <p className="text-[11px] text-muted-foreground">
            An audit record is created. Nothing is irreversible — you can undo for 7 days from the
            sensitive-actions log.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="teal" onClick={onCommit} disabled={committing}>
              {committing ? "Committing…" : `Commit ${stats.total} records`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OutcomePicker({
  value,
  onChange,
  isTopGrade,
}: {
  value: PromotionOutcome;
  onChange: (o: PromotionOutcome) => void;
  isTopGrade: boolean;
}) {
  const options: PromotionOutcome[] = isTopGrade
    ? ["graduate", "retain", "transfer-out"]
    : ["promote", "retain", "transfer-out"];
  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Outcome">
      {options.map((o) => {
        const active = value === o;
        const tone = OUTCOME_TONE[o];
        return (
          <button
            key={o}
            onClick={() => onChange(o)}
            aria-pressed={active}
            className={cn(
              "rounded-full border px-2 py-0.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? tone === "sage"
                  ? "border-sage/50 bg-sage/15 text-sage-deep"
                  : tone === "amber"
                  ? "border-amber/50 bg-amber/15 text-amber-deep"
                  : tone === "teal"
                  ? "border-teal/50 bg-teal/15 text-teal-deep"
                  : "border-rose/50 bg-rose/15 text-rose-deep"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {OUTCOME_LABEL[o]}
          </button>
        );
      })}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <span className="font-mono tabular-nums">{children}</span>
    </div>
  );
}
