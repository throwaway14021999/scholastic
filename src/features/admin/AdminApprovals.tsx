import { useCallback, useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  FileSignature,
  History,
  Inbox,
  ScrollText,
  ShieldCheck,
  X,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  ACTION_LABEL,
  ACTION_TONE,
  APPROVAL_LABEL,
  APPROVAL_TONE,
  approvalCounts,
  decideApproval,
  listApprovals,
  listAudit,
} from "@/mock/audit";
import type { ApprovalRequest, AuditEntry } from "@/mock/types";
import { toast } from "@/components/ui/toaster";
import { Input } from "@/components/ui/input";

export default function AdminApprovals() {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [tab, setTab] = useState<"pending" | "decided" | "log">("pending");

  const refresh = useCallback(async () => {
    const [a, l] = await Promise.all([listApprovals(), listAudit()]);
    setApprovals(a);
    setAudit(l);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const counts = useMemo(() => approvalCounts(approvals), [approvals]);
  const pending = approvals.filter((a) => a.state === "pending");
  const decided = approvals.filter((a) => a.state !== "pending");

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Principal · Sensitive actions"
        title={
          <>
            Approvals <span className="italic text-teal-deep">inbox & audit log</span>
          </>
        }
        description="One queue for everything that needs the Principal's sign-off. Every decision lands in the immutable audit trail — actor, timestamp, justification."
        actions={
          <>
            <Button variant="outline" size="sm">
              <ScrollText className="h-4 w-4" /> Export audit pack (CSV)
            </Button>
            <Button variant="outline" size="sm">
              <ShieldCheck className="h-4 w-4" /> Retention policy
            </Button>
          </>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Pending decisions"
            value={counts.pending}
            icon={<Inbox className="h-4 w-4" />}
            hint="awaiting Principal"
            trend={
              counts.pending > 0 ? { value: "act today", tone: "amber" } : { value: "clear", tone: "sage" }
            }
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Approved this month"
            value={counts.approved}
            icon={<CheckCircle2 className="h-4 w-4" />}
            trend={{ value: "logged", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Rejected this month"
            value={counts.rejected}
            icon={<X className="h-4 w-4" />}
            trend={{ value: "rationale on file", tone: "muted" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Audit entries"
            value={audit.length}
            icon={<History className="h-4 w-4" />}
            trend={{ value: "immutable", tone: "muted" }}
          />
        </Reveal>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="decided">Decided ({decided.length})</TabsTrigger>
          <TabsTrigger value="log">Audit log ({audit.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="pt-3">
          {pending.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-sage-deep" />
                <p className="mt-2 text-sm">No pending decisions. The desk is clear.</p>
              </CardContent>
            </Card>
          ) : (
            <ul className="space-y-3">
              {pending.map((a) => (
                <ApprovalCard key={a.id} a={a} onChanged={refresh} />
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="decided" className="pt-3">
          {decided.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No decisions in this period yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {decided.map((a) => (
                <DecidedCard key={a.id} a={a} />
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="log" className="pt-3">
          <AuditTable rows={audit} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ApprovalCard({ a, onChanged }: { a: ApprovalRequest; onChanged: () => void }) {
  const [note, setNote] = useState("");
  const [acting, setActing] = useState<null | "approve" | "reject">(null);

  const onDecide = async (state: "approved" | "rejected") => {
    if (!note.trim()) {
      toast({ title: "A decision note is required", description: "Even one short sentence." });
      return;
    }
    setActing(state === "approved" ? "approve" : "reject");
    await decideApproval(a.id, state, note.trim());
    toast({
      title: state === "approved" ? "Approved" : "Rejected",
      description: a.title,
    });
    onChanged();
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="grid gap-4 p-4 lg:grid-cols-[2fr_1fr]">
        <div>
          <p className="ornament text-[10px]">
            {format(new Date(a.raisedOn), "MMM d HH:mm")} · raised by {a.raisedBy}
          </p>
          <h3 className="font-display text-lg tracking-tight">{a.title}</h3>
          <p className="text-xs text-muted-foreground">{a.subject}</p>
          {a.amount != null ? (
            <p className="mt-1 font-mono text-sm tabular-nums">₹{a.amount.toLocaleString()}</p>
          ) : null}
          <p className="mt-2 rounded-md border-l-2 border-border bg-muted/40 px-3 py-2 text-sm">
            {a.justification}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={APPROVAL_TONE[a.kind]}>{APPROVAL_LABEL[a.kind]}</Badge>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              waiting {formatDistanceToNowStrict(new Date(a.raisedOn))}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="ornament text-[10px]">Decision note (required)</p>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="One sentence on why."
          />
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="teal"
              size="sm"
              onClick={() => onDecide("approved")}
              disabled={acting !== null}
            >
              <Check className="h-3.5 w-3.5" /> Approve
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDecide("rejected")}
              disabled={acting !== null}
            >
              <X className="h-3.5 w-3.5" /> Reject
            </Button>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Two-eyes: requires Principal account. Audit-logged with your name + IP.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function DecidedCard({ a }: { a: ApprovalRequest }) {
  const ok = a.state === "approved";
  return (
    <Card className={ok ? "border-sage/30 bg-sage/5" : "border-rose/30 bg-rose/5"}>
      <CardContent className="grid gap-3 p-4 sm:grid-cols-[2fr_1fr]">
        <div>
          <p className="ornament text-[10px]">
            {format(new Date(a.raisedOn), "MMM d")} · raised by {a.raisedBy}
          </p>
          <h3 className="font-display text-base tracking-tight">{a.title}</h3>
          <p className="text-xs text-muted-foreground">{a.subject}</p>
          {a.amount != null ? (
            <p className="mt-1 font-mono text-xs tabular-nums">₹{a.amount.toLocaleString()}</p>
          ) : null}
        </div>
        <div className="space-y-1">
          <Badge variant={ok ? "sage" : "rose"}>{ok ? "Approved" : "Rejected"}</Badge>
          <p className="text-[11px] text-muted-foreground">
            by {a.decidedBy} · {a.decidedOn ? format(new Date(a.decidedOn), "MMM d HH:mm") : "—"}
          </p>
          {a.decisionNote ? (
            <p className="rounded-md border-l-2 border-border bg-muted/40 px-2 py-1 text-[11px]">
              {a.decisionNote}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function AuditTable({ rows }: { rows: AuditEntry[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2" className="flex items-center gap-2">
          <FileSignature className="h-4 w-4" /> Sensitive actions — audit log
        </CardTitle>
        <CardDescription>
          Append-only. Every write across the platform leaves an attributed entry here. The CA's
          first request answered.
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-muted/40 text-left text-[10px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-2">When</th>
              <th className="px-4 py-2">Action</th>
              <th className="px-4 py-2">Target</th>
              <th className="px-4 py-2">Actor</th>
              <th className="px-4 py-2">Before → After</th>
              <th className="px-4 py-2">Reason</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/40 last:border-b-0">
                <td className="px-4 py-2 font-mono text-xs tabular-nums text-muted-foreground">
                  {format(new Date(r.at), "MMM d HH:mm")}
                </td>
                <td className="px-4 py-2">
                  <Badge variant={ACTION_TONE[r.action]}>{ACTION_LABEL[r.action]}</Badge>
                </td>
                <td className="px-4 py-2 text-xs">{r.target}</td>
                <td className="px-4 py-2 text-xs">
                  <span className="font-medium">{r.actorName}</span>
                  <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">
                    {r.actorRole}
                  </span>
                </td>
                <td className="px-4 py-2 text-xs font-mono tabular-nums">
                  {r.before || r.after ? (
                    <span>
                      <span className="text-muted-foreground">{r.before ?? "—"}</span>{" "}
                      <ChevronRight className="inline h-3 w-3" />{" "}
                      <span className="text-foreground">{r.after ?? "—"}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">{r.reason ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Separator />
        <p className="px-4 py-2 text-[11px] text-muted-foreground">
          <ShieldCheck className="mr-1 inline h-3 w-3" />
          Retained for 8 years per statutory audit requirement. CSV export above.
        </p>
      </CardContent>
    </Card>
  );
}
