import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Download,
  FileSignature,
  FileText,
  Plus,
  ScrollText,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { RequiredMark } from "@/components/ui/required-mark";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  KIND_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  advanceCertificate,
  listCertificates,
  rejectCertificate,
  requestCertificate,
  summarize,
} from "@/mock/certificates";
import { store } from "@/mock/seed";
import type {
  CertificateKind,
  IssuedCertificate,
} from "@/mock/types";
import { toast } from "@/components/ui/toaster";
import { cn, initials } from "@/lib/utils";

export default function AdminCertificates() {
  const [list, setList] = useState<IssuedCertificate[]>([]);
  const [tab, setTab] = useState<"queue" | "issued" | "all">("queue");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const refresh = useCallback(async () => {
    setList(await listCertificates());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const summary = useMemo(() => summarize(list), [list]);

  const filtered = useMemo(() => {
    const queue = list.filter(
      (c) =>
        c.status === "requested" ||
        c.status === "academic-cleared" ||
        c.status === "fees-cleared" ||
        c.status === "conduct-cleared" ||
        c.status === "draft-ready" ||
        c.status === "principal-sign",
    );
    const issued = list.filter((c) => c.status === "issued" || c.status === "delivered");
    const src = tab === "queue" ? queue : tab === "issued" ? issued : list;
    const term = q.trim().toLowerCase();
    return term
      ? src.filter(
          (c) =>
            c.studentName.toLowerCase().includes(term) ||
            c.serial.toLowerCase().includes(term) ||
            c.reason.toLowerCase().includes(term),
        )
      : src;
  }, [list, tab, q]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Registrar · Documents"
        title={
          <>
            Certificates —{" "}
            <span className="italic text-teal-deep">TC, Bonafide, Transcript</span>
          </>
        }
        description="The Registrar's binder. Issue and re-issue TCs, bonafide certificates, transcripts — with the four-step clearance chain and a permanent retrieval index."
        actions={
          <>
            <Button variant="outline" size="sm">
              <ScrollText className="h-4 w-4" /> Register (read-only)
            </Button>
            <Button variant="teal" size="sm" onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New certificate request
            </Button>
          </>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="In queue"
            value={summary.pending}
            icon={<Clock className="h-4 w-4" />}
            hint="clearance pending"
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Awaiting signature"
            value={summary.awaitingSign}
            icon={<FileSignature className="h-4 w-4" />}
            trend={{ value: "Principal queue", tone: "amber" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Issued this month"
            value={summary.issued}
            icon={<CheckCircle2 className="h-4 w-4" />}
            trend={{ value: "delivered", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Retrieval index"
            value={"12 yr"}
            icon={<ShieldCheck className="h-4 w-4" />}
            hint="permanent archive"
          />
        </Reveal>
      </div>

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search student, serial, reason"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search certificates"
              />
            </div>
            <span className="ml-auto text-xs text-muted-foreground">
              {filtered.length} of {list.length}
            </span>
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="queue">In progress</TabsTrigger>
              <TabsTrigger value="issued">Issued</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
            <TabsContent value={tab} className="pt-3">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No certificates in this view.
                </p>
              ) : (
                <ul className="space-y-3">
                  {filtered.map((c) => (
                    <CertRow key={c.id} c={c} refresh={refresh} />
                  ))}
                </ul>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <NewCertSheet open={open} onOpenChange={setOpen} onCreated={refresh} />
    </div>
  );
}

function CertRow({ c, refresh }: { c: IssuedCertificate; refresh: () => void }) {
  const allCleared = c.clearances.every((x) => x.status === "cleared");
  const onAdvance = async () => {
    await advanceCertificate(c.id);
    toast({ title: `${c.serial} advanced`, description: KIND_LABEL[c.kind] });
    refresh();
  };
  const onReject = async () => {
    const reason = window.prompt("Reason for rejection?");
    if (!reason) return;
    await rejectCertificate(c.id, reason);
    toast({ title: "Rejected", description: c.serial });
    refresh();
  };

  return (
    <li className="rounded-lg border border-border/70 bg-card">
      <div className="grid grid-cols-1 gap-3 p-4 lg:grid-cols-[1.4fr_2fr_auto] lg:items-center">
        <div className="flex items-start gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="text-[10px]">
              {initials(c.studentName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="ornament text-[10px]">
              {c.serial} · {format(new Date(c.requestedOn), "MMM d")}
            </p>
            <p className="font-display text-base tracking-tight">{KIND_LABEL[c.kind]}</p>
            <p className="text-xs text-muted-foreground">
              {c.studentName} · Grade {c.studentGrade}
            </p>
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{c.reason}</p>
          </div>
        </div>

        <div>
          <p className="ornament text-[10px]">Clearance chain</p>
          <ol className="mt-1 space-y-1">
            {c.clearances.map((cl) => (
              <li key={cl.label} className="flex items-center gap-2 text-xs">
                {cl.status === "cleared" ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-sage-deep" />
                ) : cl.status === "blocked" ? (
                  <X className="h-3.5 w-3.5 text-rose-deep" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-muted-foreground" />
                )}
                <span
                  className={cn(
                    cl.status === "cleared" && "text-foreground",
                    cl.status === "pending" && "text-muted-foreground",
                    cl.status === "blocked" && "text-rose-deep",
                  )}
                >
                  {cl.label}
                </span>
                {cl.detail ? (
                  <span className="text-[10px] text-muted-foreground">— {cl.detail}</span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
          <Badge variant={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Badge>
          {c.status === "issued" || c.status === "delivered" ? (
            <Button variant="outline" size="sm">
              <Download className="h-3.5 w-3.5" /> Download {c.format.toUpperCase()} PDF
            </Button>
          ) : c.status !== "rejected" ? (
            <>
              <Button variant="teal" size="sm" onClick={onAdvance} disabled={!allCleared && c.status === "principal-sign"}>
                Advance <ChevronRight className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="sm" onClick={onReject}>
                <X className="h-3.5 w-3.5" /> Reject
              </Button>
            </>
          ) : null}
        </div>
      </div>

      {c.status === "issued" || c.status === "delivered" ? (
        <div className="border-t border-border/60 bg-muted/30 px-4 py-2 text-[11px] text-muted-foreground">
          <FileText className="mr-1 inline h-3 w-3" />
          Signed by {c.principalName} ·{" "}
          {c.issuedOn ? format(new Date(c.issuedOn), "MMM d, yyyy") : "—"} · Format:{" "}
          {c.format.toUpperCase()} ·{" "}
          {c.attendancePct != null ? `Attendance ${c.attendancePct}%` : ""}{" "}
          {c.conductRemark ? ` · ${c.conductRemark}` : ""}
        </div>
      ) : null}
    </li>
  );
}

function NewCertSheet({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreated: () => void;
}) {
  const [kind, setKind] = useState<CertificateKind>("bonafide");
  const [studentId, setStudentId] = useState<string>("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const valid = !!studentId && reason.trim().length >= 6;

  const onSave = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      const cur = await requestCertificate({ kind, studentId, reason: reason.trim() });
      toast({ title: `${cur.serial} created`, description: KIND_LABEL[kind] });
      setStudentId("");
      setReason("");
      onCreated();
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <FileSignature className="h-4 w-4" /> New certificate request
          </SheetTitle>
          <SheetDescription>
            Creates a new entry in the certificate queue. The four-step clearance chain runs
            automatically; the Principal signs at the end.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label>Kind <RequiredMark /></Label>
            <Select value={kind} onValueChange={(v) => setKind(v as CertificateKind)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="tc">Transfer Certificate (TC)</SelectItem>
                <SelectItem value="bonafide">Bonafide certificate</SelectItem>
                <SelectItem value="character">Character certificate</SelectItem>
                <SelectItem value="transcript">Transcript (multi-year)</SelectItem>
                <SelectItem value="migration">Migration certificate</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Student <RequiredMark /></Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger>
                <SelectValue placeholder="Search student…" />
              </SelectTrigger>
              <SelectContent>
                {store.students.slice(0, 40).map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} — Grade {s.gradeLevel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Reason / purpose <RequiredMark /></Label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Passport application at PSK Mumbai"
              className="min-h-[90px] w-full rounded-md border border-input bg-background p-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          <div className="rounded-md bg-muted/40 p-3 text-[11px] text-muted-foreground">
            <ShieldCheck className="mr-1 inline h-3 w-3" />
            Audit trail entry will record this request with the registrar's user, timestamp, and
            justification. Cannot be deleted — only retracted.
          </div>
        </div>

        <SheetFooter className="mt-6">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="teal" onClick={onSave} disabled={!valid || saving}>
            {saving ? "Creating…" : "Create request"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
