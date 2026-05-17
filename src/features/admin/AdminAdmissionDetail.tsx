import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  Award,
  CalendarCheck2,
  ChevronRight,
  ClipboardList,
  Download,
  FileCheck,
  FileText,
  GraduationCap,
  Mail,
  MessageSquarePlus,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Input } from "@/components/ui/input";
import {
  advanceStage,
  appendNote,
  getApplicant,
  markDocument,
  PIPELINE_STAGES,
  STAGE_LABEL,
  STAGE_TONE,
} from "@/mock/admissions";
import type {
  AdmissionApplicant,
  AdmissionDocument,
  AdmissionStage,
} from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

export default function AdminAdmissionDetail() {
  const { applicantId } = useParams<{ applicantId: string }>();
  const [a, setA] = useState<AdmissionApplicant | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const refresh = useCallback(async () => {
    if (!applicantId) return;
    const x = await getApplicant(applicantId);
    setA(x ?? null);
  }, [applicantId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  if (!a) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/admin/admissions">← Pipeline</Link>
        </Button>
        <EmptyState title="Applicant not found" />
      </div>
    );
  }

  const stageIdx = PIPELINE_STAGES.indexOf(a.stage);
  const nextStage =
    stageIdx >= 0 && stageIdx < PIPELINE_STAGES.length - 1
      ? PIPELINE_STAGES[stageIdx + 1]!
      : undefined;

  const requiredDocs = a.documents.filter((d) => d.required);
  const docsCollected = a.documents.filter((d) => d.status !== "missing").length;
  const docsVerified = a.documents.filter((d) => d.status === "verified").length;
  const requiredCollected = requiredDocs.filter((d) => d.status !== "missing").length;

  const onAdvance = async (next: AdmissionStage) => {
    await advanceStage(a.id, next);
    toast({ title: "Stage updated", description: `Now in ${STAGE_LABEL[next]}` });
    refresh();
  };

  const onTerminal = async (target: "waitlist" | "declined" | "withdrawn") => {
    await advanceStage(a.id, target);
    toast({ title: STAGE_LABEL[target], description: a.childName });
    refresh();
  };

  const onAddNote = async () => {
    if (!noteDraft.trim()) return;
    await appendNote(a.id, noteDraft.trim());
    setNoteDraft("");
    refresh();
  };

  const onMarkDoc = async (docId: string, status: AdmissionDocument["status"]) => {
    await markDocument(a.id, docId, status);
    refresh();
  };

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: "Admin", to: "/admin" },
          { label: "Admissions", to: "/admin/admissions" },
          { label: a.childName },
        ]}
      />

      <header
        className="rounded-xl border border-border/70 p-5 sm:p-6"
        style={{
          background:
            "linear-gradient(135deg, hsl(var(--teal)/0.18), hsl(var(--amber)/0.10), hsl(var(--card)))",
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-4">
            <Avatar className="h-14 w-14">
              <AvatarFallback className="text-base" style={{ backgroundColor: a.avatarColor }}>
                {initials(a.childName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="ornament text-[11px]">
                Inquired {format(new Date(a.inquiriedOn), "EEEE, MMM d")}
              </p>
              <h1 className="font-display text-3xl tracking-tight md:text-4xl">{a.childName}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Applying for <span className="font-medium text-foreground">Grade {a.appliedForGrade}</span>
                {" · "}DOB {format(new Date(a.childDob), "MMM d, yyyy")} ·{" "}
                {a.childGender === "f" ? "F" : a.childGender === "m" ? "M" : "—"}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge variant={STAGE_TONE[a.stage]}>
                  Stage: {STAGE_LABEL[a.stage]}
                </Badge>
                {a.rteQuotaApplicant ? <Badge variant="teal">RTE 25%</Badge> : null}
                {a.siblingInSchool ? <Badge variant="muted">sibling in school</Badge> : null}
                <Badge variant="muted">Source: {a.source}</Badge>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-3.5 w-3.5" /> Application packet
            </Button>
            {nextStage ? (
              <Button variant="teal" size="sm" onClick={() => onAdvance(nextStage)}>
                Advance to {STAGE_LABEL[nextStage]} <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : a.stage === "enrolled" ? (
              <Button variant="teal" size="sm" asChild>
                <Link to={`/admin/students/${a.enrolledStudentId ?? ""}`}>
                  Open student record
                </Link>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Stage progress */}
        <div className="mt-5">
          <ol className="grid grid-cols-4 gap-1 sm:grid-cols-8">
            {PIPELINE_STAGES.map((s, i) => {
              const isPast = stageIdx > i;
              const isCurrent = stageIdx === i;
              return (
                <li
                  key={s}
                  className={cn(
                    "rounded-md border px-2 py-1.5 text-center text-[10px] uppercase tracking-wider",
                    isCurrent && "border-teal-deep bg-teal/15 text-teal-deep",
                    isPast && "border-sage/40 bg-sage/10 text-sage-deep",
                    !isCurrent && !isPast && "border-dashed border-border/70 text-muted-foreground/60",
                  )}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {STAGE_LABEL[s]}
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Tabs defaultValue="overview">
            <TabsList className="w-full overflow-x-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="documents">
                Documents · {docsCollected}/{a.documents.length}
              </TabsTrigger>
              <TabsTrigger value="assessment">Assessment</TabsTrigger>
              <TabsTrigger value="finance">Finance</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-3">
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Application snapshot</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <Field label="Prior school">{a.priorSchool ?? "—"}</Field>
                  <Field label="Prior board">{a.priorBoard ?? "—"}</Field>
                  <Field label="Assessment score">
                    {a.assessmentScore != null ? `${a.assessmentScore}/100` : "—"}
                  </Field>
                  <Field label="Interview">
                    {a.interviewDate ? format(new Date(a.interviewDate), "MMM d, yyyy") : "—"}
                  </Field>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle as="h2">Required documents — at a glance</CardTitle>
                  <CardDescription>
                    {requiredCollected}/{requiredDocs.length} required collected · {docsVerified} verified.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {requiredDocs.map((d) => (
                    <DocChip key={d.id} doc={d} compact />
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="space-y-3">
              <Card>
                <CardHeader>
                  <CardTitle as="h2">All documents</CardTitle>
                  <CardDescription>
                    Click a row to set the verification state. Audit entries are created on every change.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {a.documents.map((d) => (
                    <DocRow key={d.id} doc={d} onMark={(s) => onMarkDoc(d.id, s)} />
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="assessment">
              <Card>
                <CardHeader>
                  <CardTitle as="h2" className="flex items-center gap-2">
                    <Award className="h-4 w-4" /> Assessment & interview
                  </CardTitle>
                  <CardDescription>Used to inform the offer decision.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <Field label="Test scheduled">
                    {a.assessmentDate ? format(new Date(a.assessmentDate), "EEE MMM d, HH:mm") : "Not scheduled"}
                  </Field>
                  <Field label="Test score">
                    {a.assessmentScore != null ? (
                      <Badge variant={a.assessmentScore >= 75 ? "sage" : a.assessmentScore >= 60 ? "muted" : "amber"}>
                        {a.assessmentScore}/100
                      </Badge>
                    ) : (
                      "—"
                    )}
                  </Field>
                  <Separator />
                  <Field label="Interview">
                    {a.interviewDate ? format(new Date(a.interviewDate), "EEE MMM d, HH:mm") : "Not scheduled"}
                  </Field>
                  <Field label="Interview notes">
                    {a.interviewNotes ?? (
                      <span className="italic text-muted-foreground">No notes yet.</span>
                    )}
                  </Field>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="finance">
              <Card>
                <CardHeader>
                  <CardTitle as="h2" className="flex items-center gap-2">
                    <ClipboardList className="h-4 w-4" /> Admission fee
                  </CardTitle>
                  <CardDescription>
                    Becomes the first invoice on the enrolled student's family record.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <Field label="Offer letter sent">
                    {a.offerLetterSentOn ? format(new Date(a.offerLetterSentOn), "MMM d, yyyy") : "—"}
                  </Field>
                  <Field label="Accepted on">
                    {a.acceptedOn ? format(new Date(a.acceptedOn), "MMM d, yyyy") : "—"}
                  </Field>
                  <Field label="Fee paid">
                    {a.feePaid ? <Badge variant="sage">₹{a.feePaid.toLocaleString()}</Badge> : "—"}
                  </Field>
                  <Field label="Fee due">
                    {a.feeDue ? <Badge variant="amber">₹{a.feeDue.toLocaleString()}</Badge> : "—"}
                  </Field>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle as="h2">Timeline</CardTitle>
                  <CardDescription>Every stage change, note, document update — append-only.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[...a.events].reverse().map((e) => (
                    <div
                      key={e.id}
                      className="grid grid-cols-[80px_1fr] items-baseline gap-2 border-b border-dashed border-border/50 pb-2 last:border-b-0 text-sm"
                    >
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {format(new Date(e.at), "MMM d HH:mm")}
                      </span>
                      <span>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          {e.kind}
                        </span>{" "}
                        — {e.body}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Guardian</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Avatar className="h-9 w-9">
                  <AvatarFallback
                    className="text-[10px]"
                    style={{ backgroundColor: "hsl(220 30% 78%)" }}
                  >
                    {initials(a.guardianName)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{a.guardianName}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {a.guardianRelation}
                  </p>
                </div>
              </div>
              <Separator />
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" /> {a.guardianEmail}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-muted-foreground" /> {a.guardianPhone}
              </p>
              <div className="flex gap-2 pt-1">
                <Button variant="outline" size="sm">
                  <Mail className="h-3.5 w-3.5" /> Email
                </Button>
                <Button variant="ghost" size="sm">
                  <Phone className="h-3.5 w-3.5" /> Call log
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">Add note</CardTitle>
              <CardDescription>Saved to the timeline. Visible to office staff only.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Input
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="e.g. Parent wants to see Grade 1-B classroom"
              />
              <Button variant="teal" size="sm" onClick={onAddNote} disabled={!noteDraft.trim()}>
                <MessageSquarePlus className="h-3.5 w-3.5" /> Add note
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">Decision actions</CardTitle>
              <CardDescription>Terminal stages — used carefully.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-between"
                onClick={() => onTerminal("waitlist")}
              >
                Move to waitlist <ChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-between"
                onClick={() => onTerminal("declined")}
              >
                Decline application <X className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-between text-muted-foreground"
                onClick={() => onTerminal("withdrawn")}
              >
                Mark withdrawn (parent left) <X className="h-3.5 w-3.5" />
              </Button>
              <Separator />
              {a.stage === "accepted" ? (
                <Button variant="teal" size="sm" className="w-full" onClick={() => onAdvance("enrolled")}>
                  <GraduationCap className="h-3.5 w-3.5" /> Onboard to student record
                </Button>
              ) : null}
              <p className="text-[11px] text-muted-foreground">
                <Sparkles className="mr-1 inline h-3 w-3" />
                Each action is audit-logged; reversible from the sensitive-actions log.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <div className="mt-0.5 text-sm">{children}</div>
    </div>
  );
}

function DocChip({ doc, compact }: { doc: AdmissionDocument; compact?: boolean }) {
  const Icon =
    doc.status === "verified" ? FileCheck : doc.status === "received" ? FileText : FileText;
  const tone =
    doc.status === "verified"
      ? "sage"
      : doc.status === "received"
      ? "teal"
      : doc.status === "rejected"
      ? "rose"
      : "muted";
  return (
    <div className={cn("flex items-center gap-2 rounded-md border border-border/70 p-2", compact && "p-2")}>
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="flex-1 truncate text-sm">{doc.label}</span>
      <Badge variant={tone}>{doc.status}</Badge>
    </div>
  );
}

function DocRow({
  doc,
  onMark,
}: {
  doc: AdmissionDocument;
  onMark: (s: AdmissionDocument["status"]) => void;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-2 rounded-md border border-border/70 p-3 sm:grid-cols-[1fr_auto]">
      <div>
        <div className="flex items-center gap-2">
          <FileText className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm font-medium">{doc.label}</span>
          {doc.required ? <Badge variant="muted">required</Badge> : null}
        </div>
        {doc.receivedOn ? (
          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
            <CalendarCheck2 className="mr-1 inline h-3 w-3" />
            received {format(new Date(doc.receivedOn), "MMM d")}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {(["missing", "received", "verified", "rejected"] as const).map((s) => (
          <button
            key={s}
            onClick={() => onMark(s)}
            aria-pressed={doc.status === s}
            className={cn(
              "rounded-full border px-2 py-0.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              doc.status === s
                ? s === "verified"
                  ? "border-sage/40 bg-sage/15 text-sage-deep"
                  : s === "received"
                  ? "border-teal/40 bg-teal/15 text-teal-deep"
                  : s === "rejected"
                  ? "border-rose/40 bg-rose/15 text-rose-deep"
                  : "border-border bg-muted text-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
