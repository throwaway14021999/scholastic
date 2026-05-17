import { useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import {
  AlertTriangle,
  Building2,
  Bus,
  CalendarClock,
  CalendarRange,
  ChevronRight,
  Download,
  Droplets,
  FileCheck,
  Flame,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wrench,
  Zap,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  complianceSummary,
  listCompliance,
  startRenewal,
  STATUS_TONE,
  CATEGORY_LABEL,
} from "@/mock/compliance";
import type { ComplianceCategory, ComplianceCertificate, ComplianceStatus } from "@/mock/types";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const CATEGORY_ICON: Record<ComplianceCategory, typeof Flame> = {
  "fire-safety": Flame,
  building: Building2,
  electrical: Zap,
  fssai: Utensils,
  water: Droplets,
  lift: Wrench,
  transport: Bus,
  insurance: ShieldCheck,
  affiliation: ScrollText,
  labour: ScrollText,
  environment: Droplets,
};

const STATUS_LABEL: Record<ComplianceStatus, string> = {
  valid: "Valid",
  "due-renewal": "Due renewal",
  expiring: "Expiring soon",
  expired: "Expired",
  "in-progress": "Renewal in progress",
};

export default function AdminCompliance() {
  const [list, setList] = useState<ComplianceCertificate[]>([]);
  const [tab, setTab] = useState<"all" | "expiring" | "expired">("all");

  const refresh = async () => setList(await listCompliance());
  useEffect(() => {
    void refresh();
  }, []);

  const summary = useMemo(() => complianceSummary(list), [list]);

  const filtered = useMemo(() => {
    const sorted = [...list].sort(
      (a, b) => new Date(a.expiresOn).getTime() - new Date(b.expiresOn).getTime(),
    );
    if (tab === "expiring") return sorted.filter((c) => c.status === "expiring" || c.status === "expired");
    if (tab === "expired") return sorted.filter((c) => c.status === "expired");
    return sorted;
  }, [list, tab]);

  const inspectionReady = summary.expired === 0 && summary.expiring <= 1;

  const onRenew = async (c: ComplianceCertificate) => {
    await startRenewal(c.id);
    toast({
      title: `${c.name} — renewal started`,
      description: `Owner: ${c.owner}. Tracking in compliance log.`,
    });
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Operations · Compliance"
        title={
          <>
            Compliance{" "}
            <span className="italic text-teal-deep">calendar & inspection binder</span>
          </>
        }
        description="Every statutory licence, certificate, and inspection that keeps the school's gates open. Reminders are owner-routed; the binder is one click away when the inspector arrives."
        actions={
          <>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4" /> Inspection binder (PDF)
            </Button>
            <Button variant="outline" size="sm">
              <CalendarRange className="h-4 w-4" /> 12-month calendar
            </Button>
          </>
        }
      />

      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Valid"
            value={summary.valid}
            icon={<FileCheck className="h-4 w-4" />}
            trend={{ value: "no action", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Due in 90 days"
            value={summary.dueSoon}
            icon={<CalendarClock className="h-4 w-4" />}
            trend={{ value: "owner notified", tone: "muted" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Expiring in 30 days"
            value={summary.expiring}
            icon={<AlertTriangle className="h-4 w-4" />}
            trend={{ value: "act now", tone: "amber" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Expired"
            value={summary.expired}
            icon={<AlertTriangle className="h-4 w-4" />}
            trend={{ value: "blocks operations", tone: "rose" }}
          />
        </Reveal>
      </div>

      <Card
        className={cn(
          "overflow-hidden border-l-4",
          inspectionReady ? "border-l-sage" : "border-l-amber",
        )}
      >
        <CardContent className="flex flex-wrap items-center gap-4 p-4">
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full",
              inspectionReady ? "bg-sage/15 text-sage-deep" : "bg-amber/15 text-amber-deep",
            )}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="flex-1 min-w-[280px]">
            <p className="ornament text-[11px]">Inspection-readiness</p>
            <p className="font-display text-lg tracking-tight">
              {inspectionReady
                ? "The school can pass a surprise inspection today."
                : `${summary.expiring + summary.expired} certificates need attention before the next inspection.`}
            </p>
            <p className="text-xs text-muted-foreground">
              Inspectors check certificates against the binder above; this page is the binder.
            </p>
          </div>
          <Button variant={inspectionReady ? "outline" : "teal"} size="sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            {inspectionReady ? "Re-verify" : "Prioritise"}
          </Button>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="all">All ({list.length})</TabsTrigger>
          <TabsTrigger value="expiring">Expiring + expired ({summary.expiring + summary.expired})</TabsTrigger>
          <TabsTrigger value="expired">Expired ({summary.expired})</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="pt-3">
          {filtered.length === 0 ? (
            <EmptyState title="Nothing to act on" description="The binder is clean." />
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {filtered.map((c) => (
                <CertCard key={c.id} c={c} onRenew={() => onRenew(c)} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CertCard({ c, onRenew }: { c: ComplianceCertificate; onRenew: () => void }) {
  const Icon = CATEGORY_ICON[c.category];
  const expiresInDays = Math.round(
    (new Date(c.expiresOn).getTime() - Date.now()) / 86_400_000,
  );
  const urgent = c.status === "expired" || c.status === "expiring";
  const cost = c.costAnnual;

  return (
    <Card
      className={cn(
        "transition-shadow duration-200 ease-spring hover:shadow-card",
        c.status === "expired" && "border-rose/40 bg-rose/5",
        c.status === "expiring" && "border-amber/40 bg-amber/5",
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-9 w-9 flex-none items-center justify-center rounded-full",
              c.status === "expired"
                ? "bg-rose/15 text-rose-deep"
                : c.status === "expiring"
                ? "bg-amber/15 text-amber-deep"
                : "bg-teal/15 text-teal-deep",
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {CATEGORY_LABEL[c.category]} · {c.owner}
            </p>
            <h3 className="font-display text-lg tracking-tight">{c.name}</h3>
            <p className="text-xs text-muted-foreground">{c.issuingAuthority}</p>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
              <Badge variant={STATUS_TONE[c.status]}>{STATUS_LABEL[c.status]}</Badge>
              <span className="text-muted-foreground">
                Issued {format(new Date(c.issuedOn), "MMM d, yyyy")}
              </span>
              <span className="text-muted-foreground">·</span>
              <span
                className={cn(
                  expiresInDays < 0
                    ? "text-rose-deep"
                    : expiresInDays < 30
                    ? "text-amber-deep"
                    : "text-muted-foreground",
                )}
              >
                Expires {format(new Date(c.expiresOn), "MMM d, yyyy")} ·{" "}
                {expiresInDays >= 0
                  ? `in ${formatDistanceToNowStrict(new Date(c.expiresOn))}`
                  : `${formatDistanceToNowStrict(new Date(c.expiresOn))} ago`}
              </span>
            </div>

            {c.notes ? (
              <p
                className={cn(
                  "mt-2 rounded-md border-l-2 px-2 py-1 text-[11px]",
                  urgent
                    ? "border-rose/60 bg-rose/10 text-rose-deep"
                    : "border-border bg-muted/40 text-muted-foreground",
                )}
              >
                {c.notes}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
          <p className="text-[11px] text-muted-foreground">
            {cost ? `Annual cost ₹${cost.toLocaleString()}` : "Annual cost: in fee structure"}
            {c.renewalLeadDays ? ` · Lead time ${c.renewalLeadDays} days` : ""}
          </p>
          <div className="flex gap-1.5">
            <Button variant="ghost" size="sm">
              <Download className="h-3.5 w-3.5" /> Download {c.artifactName ? "PDF" : "scan"}
            </Button>
            <Button variant={urgent ? "teal" : "outline"} size="sm" onClick={onRenew}>
              Start renewal <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
