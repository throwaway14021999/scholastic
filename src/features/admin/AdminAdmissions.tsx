import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  CalendarRange,
  ChevronRight,
  Download,
  Megaphone,
  Plus,
  ScrollText,
  Search,
  Sparkles,
  Users,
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
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  listApplicants,
  pipelineCounts,
  PIPELINE_STAGES,
  STAGE_LABEL,
  STAGE_TONE,
  sourceCounts,
  getSeason,
} from "@/mock/admissions";
import type {
  AdmissionApplicant,
  AdmissionSeason,
  AdmissionStage,
  GradeLevel,
} from "@/mock/types";
import { NewInquirySheet } from "./NewInquirySheet";
import { cn, initials } from "@/lib/utils";

const SOURCE_LABEL: Record<string, string> = {
  "walk-in": "Walk-in",
  web: "Web",
  referral: "Referral",
  campaign: "Campaign",
  siblings: "Sibling",
};

export default function AdminAdmissions() {
  const [list, setList] = useState<AdmissionApplicant[]>([]);
  const [season, setSeason] = useState<AdmissionSeason | null>(null);
  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [tab, setTab] = useState<"pipeline" | "table" | "funnel">("pipeline");
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const refresh = useCallback(async () => {
    const [apps, s] = await Promise.all([listApplicants(), getSeason()]);
    setList(apps);
    setSeason(s);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((a) => {
      if (gradeFilter !== "all" && a.appliedForGrade !== gradeFilter) return false;
      if (q && !a.childName.toLowerCase().includes(q) && !a.guardianName.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [list, query, gradeFilter]);

  const counts = useMemo(() => pipelineCounts(filtered), [filtered]);
  const sources = useMemo(() => sourceCounts(filtered), [filtered]);

  const totalInPipeline = PIPELINE_STAGES.reduce((s, st) => s + counts[st], 0);
  const totalRTE = filtered.filter((a) => a.rteQuotaApplicant).length;
  const offered = counts.offered;
  const enrolled = counts.enrolled;
  const conversionRate =
    counts.inquiry + counts.application > 0
      ? enrolled / (counts.inquiry + counts.application + counts.assessment + counts.interview + counts.documents + counts.offered + counts.accepted + counts.enrolled)
      : 0;

  const grades = Array.from(new Set(list.map((a) => a.appliedForGrade))).sort();

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={season ? season.label : "Admissions"}
        title={
          <>
            Admissions —{" "}
            <span className="italic text-teal-deep">{season?.status === "open" ? "open" : "closed"}</span>
          </>
        }
        description="The school's customer acquisition funnel. Drag applicants through stages; every step leaves an audit entry."
        actions={
          <>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4" /> Export pipeline
            </Button>
            <Button variant="outline" size="sm">
              <Megaphone className="h-4 w-4" /> Open-house RSVPs
            </Button>
            <Button variant="teal" size="sm" onClick={() => setInquiryOpen(true)}>
              <Plus className="h-4 w-4" /> New inquiry
            </Button>
          </>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-5">
        <Reveal delay={0}>
          <StatCard
            label="In pipeline"
            value={totalInPipeline}
            icon={<Users className="h-4 w-4" />}
            hint="active applicants"
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Offers sent"
            value={offered}
            icon={<ScrollText className="h-4 w-4" />}
            trend={{ value: "awaiting accept", tone: "amber" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Enrolled this season"
            value={enrolled}
            icon={<Sparkles className="h-4 w-4" />}
            trend={{ value: "to onboarding", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Conversion"
            value={`${Math.round(conversionRate * 100)}%`}
            trend={{ value: "inquiry → enrolled", tone: "muted" }}
          />
        </Reveal>
        <Reveal delay={160}>
          <StatCard
            label="RTE quota tracker"
            value={totalRTE}
            icon={<CalendarRange className="h-4 w-4" />}
            trend={{
              value: season ? `target ${season.rteQuotaPct}%` : "—",
              tone: "muted",
            }}
          />
        </Reveal>
      </div>

      {/* Seats by grade — capacity vs filled */}
      {season ? (
        <Card>
          <CardHeader>
            <CardTitle as="h2">Seats by grade</CardTitle>
            <CardDescription>Offered + Accepted + Enrolled counted against capacity.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(season.seatsByGrade) as GradeLevel[]).map((g) => {
              const cap = season.seatsByGrade[g] ?? 0;
              const taken = filtered.filter(
                (a) =>
                  a.appliedForGrade === g &&
                  (a.stage === "offered" || a.stage === "accepted" || a.stage === "enrolled"),
              ).length;
              const pct = cap > 0 ? taken / cap : 0;
              return (
                <div key={g} className="rounded-md border border-border/70 bg-card p-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium">Grade {g}</span>
                    <span className="font-mono text-xs tabular-nums">
                      {taken}/{cap}
                    </span>
                  </div>
                  <Progress
                    value={pct * 100}
                    className="mt-2"
                    indicatorClassName={cn(
                      pct >= 0.95 && "bg-rose",
                      pct >= 0.75 && pct < 0.95 && "bg-amber",
                    )}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search applicant or guardian"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search applicants"
                autoComplete="off"
              />
            </div>
            <select
              className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              aria-label="Filter by grade"
            >
              <option value="all">All grades</option>
              {grades.map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
            <span className="ml-auto text-xs text-muted-foreground">
              {filtered.length} of {list.length}
            </span>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
              <TabsTrigger value="table">List view</TabsTrigger>
              <TabsTrigger value="funnel">Funnel</TabsTrigger>
            </TabsList>

            <TabsContent value="pipeline" className="overflow-x-auto pt-3">
              {filtered.length === 0 ? (
                <EmptyState
                  title="No applicants match"
                  description="Adjust the filters above."
                />
              ) : (
                <div
                  className="grid auto-cols-[280px] grid-flow-col gap-3"
                  aria-label="Admissions pipeline"
                >
                  {PIPELINE_STAGES.map((stage) => (
                    <PipelineColumn
                      key={stage}
                      stage={stage}
                      applicants={filtered.filter((a) => a.stage === stage)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="table">
              {filtered.length === 0 ? (
                <EmptyState title="No applicants match" />
              ) : (
                <ul className="divide-y divide-border/60">
                  {filtered.slice(0, 40).map((a) => (
                    <ApplicantRow key={a.id} a={a} />
                  ))}
                </ul>
              )}
            </TabsContent>

            <TabsContent value="funnel">
              <FunnelView counts={counts} sources={sources} total={filtered.length} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <NewInquirySheet
        open={inquiryOpen}
        onOpenChange={setInquiryOpen}
        onCreated={refresh}
      />
    </div>
  );
}

function PipelineColumn({
  stage,
  applicants,
}: {
  stage: AdmissionStage;
  applicants: AdmissionApplicant[];
}) {
  const tone = STAGE_TONE[stage];
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border/70 px-2 pb-2">
        <p className="ornament text-[11px]">{STAGE_LABEL[stage]}</p>
        <Badge variant={tone}>{applicants.length}</Badge>
      </div>
      <div className="mt-2 flex-1 space-y-2 overflow-y-auto scrollarea-thin pr-1">
        {applicants.length === 0 ? (
          <div className="rounded-md border border-dashed border-border/60 bg-card/40 p-3 text-center text-[11px] text-muted-foreground">
            None at this stage
          </div>
        ) : (
          applicants.map((a) => <ApplicantCard key={a.id} a={a} />)
        )}
      </div>
    </div>
  );
}

function ApplicantCard({ a }: { a: AdmissionApplicant }) {
  return (
    <Link
      to={`/admin/admissions/${a.id}`}
      className="block rounded-md border border-border/70 bg-card p-3 text-left shadow-soft transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start gap-2">
        <Avatar className="h-7 w-7">
          <AvatarFallback className="text-[10px]" style={{ backgroundColor: a.avatarColor }}>
            {initials(a.childName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{a.childName}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Grade {a.appliedForGrade} · {SOURCE_LABEL[a.source]}
          </p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {a.rteQuotaApplicant ? <Badge variant="teal">RTE</Badge> : null}
        {a.siblingInSchool ? <Badge variant="muted">sibling</Badge> : null}
        <span className="text-[10px] tabular-nums text-muted-foreground">
          {format(new Date(a.inquiriedOn), "MMM d")}
        </span>
      </div>
    </Link>
  );
}

function ApplicantRow({ a }: { a: AdmissionApplicant }) {
  return (
    <li>
      <Link
        to={`/admin/admissions/${a.id}`}
        className="grid grid-cols-[36px_1fr_auto_auto] items-center gap-3 px-2 py-2.5 transition-colors hover:bg-muted/40"
      >
        <Avatar className="h-9 w-9">
          <AvatarFallback className="text-[10px]" style={{ backgroundColor: a.avatarColor }}>
            {initials(a.childName)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{a.childName}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Grade {a.appliedForGrade} · {a.guardianName} · {SOURCE_LABEL[a.source]} ·{" "}
            {format(new Date(a.inquiriedOn), "MMM d, yyyy")}
          </p>
        </div>
        <Badge variant={STAGE_TONE[a.stage]}>{STAGE_LABEL[a.stage]}</Badge>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>
    </li>
  );
}

function FunnelView({
  counts,
  sources,
  total,
}: {
  counts: Record<AdmissionStage, number>;
  sources: Record<string, number>;
  total: number;
}) {
  const stages = PIPELINE_STAGES;
  const max = Math.max(...stages.map((s) => counts[s]), 1);
  return (
    <div className="grid gap-6 pt-3 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle as="h2">Stage by stage</CardTitle>
          <CardDescription>Horizontal bar funnel — narrow as you go.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {stages.map((s) => (
            <div key={s} className="grid grid-cols-[120px_1fr_60px] items-center gap-3 text-sm">
              <span className="text-xs text-muted-foreground">{STAGE_LABEL[s]}</span>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-teal-deep"
                  style={{ width: `${(counts[s] / max) * 100}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums">{counts[s]}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle as="h2">Where they come from</CardTitle>
          <CardDescription>Source attribution across the {total} applicants in view.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {Object.entries(sources).map(([key, n]) => (
            <div key={key} className="grid grid-cols-[120px_1fr_60px] items-center gap-3 text-sm">
              <span className="text-xs text-muted-foreground">
                {SOURCE_LABEL[key] ?? key}
              </span>
              <Progress value={total > 0 ? (n / total) * 100 : 0} />
              <span className="font-mono text-xs tabular-nums">{n}</span>
            </div>
          ))}
          <Separator className="my-2" />
          <p className="text-[11px] text-muted-foreground">
            <ArrowRight className="mr-1 inline h-3 w-3" />
            Best yield by source = the column above. Use it to plan next-season campaigns.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
