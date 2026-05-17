import { useCallback, useEffect, useMemo, useState } from "react";
import { format, formatDistanceToNowStrict } from "date-fns";
import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Eye,
  FileText,
  Inbox,
  Languages,
  MessageCircle,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  CATEGORY_LABEL,
  STATE_TONE,
  deliveryStats,
  listBroadcasts,
  listMessages,
  listTemplates,
  sendTestMessage,
} from "@/mock/whatsapp";
import type {
  WaBroadcast,
  WaMessage,
  WaTemplate,
} from "@/mock/types";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const LANG_LABEL: Record<string, string> = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
  ta: "தமிழ்",
  te: "తెలుగు",
  bn: "বাংলা",
  kn: "ಕನ್ನಡ",
};

export default function AdminWhatsapp() {
  const [templates, setTemplates] = useState<WaTemplate[]>([]);
  const [broadcasts, setBroadcasts] = useState<WaBroadcast[]>([]);
  const [messages, setMessages] = useState<WaMessage[]>([]);
  const [tab, setTab] = useState<"overview" | "templates" | "broadcasts" | "log">("overview");

  const refresh = useCallback(async () => {
    const [t, b, m] = await Promise.all([listTemplates(), listBroadcasts(), listMessages()]);
    setTemplates(t);
    setBroadcasts(b);
    setMessages(m);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const stats = useMemo(() => deliveryStats(messages), [messages]);

  const inFlight = broadcasts.find((b) => b.state === "in-flight");
  const recentCompleted = broadcasts.filter((b) => b.state === "complete").slice(0, 4);

  const approvedTemplates = templates.filter((t) => t.status === "approved").length;
  const pendingTemplates = templates.filter((t) => t.status === "pending").length;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Communications · WhatsApp Business API"
        title={
          <>
            WhatsApp{" "}
            <span className="italic text-teal-deep">— the channel parents actually open</span>
          </>
        }
        description="DLT-compliant templates, audience-targeted broadcasts, delivery + read receipts, SMS fallback. The same Meta Cloud API used by Razorpay; we obsess over the four integrations a school IT head asks about."
        actions={
          <>
            <Button variant="outline" size="sm">
              <ShieldCheck className="h-4 w-4" /> DLT registration
            </Button>
            <Button variant="teal" size="sm">
              <Send className="h-4 w-4" /> New broadcast
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Messages last 30 days"
            value={stats.total}
            icon={<MessageCircle className="h-4 w-4" />}
            hint="across broadcasts + transactional"
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Delivered"
            value={`${stats.deliveredPct}%`}
            icon={<CheckCircle2 className="h-4 w-4" />}
            trend={{ value: "98% on Indian numbers", tone: "sage" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Read"
            value={`${stats.readPct}%`}
            icon={<Eye className="h-4 w-4" />}
            trend={{ value: "vs 22% email open", tone: "sage" }}
            hint="median 4 minutes"
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Failed → SMS fallback"
            value={`${stats.failedPct}%`}
            icon={<AlertTriangle className="h-4 w-4" />}
            trend={{ value: "auto-routed", tone: "muted" }}
          />
        </Reveal>
      </div>

      {inFlight ? (
        <Card className="overflow-hidden border-l-4 border-l-teal-deep">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-teal/15 text-teal-deep">
                <Play className="h-3.5 w-3.5" />
              </span>
              <div className="flex-1 min-w-[200px]">
                <p className="ornament text-[11px]">
                  Broadcast in flight · {inFlight.templateName}
                </p>
                <p className="font-display text-lg tracking-tight">{inFlight.audience}</p>
              </div>
              <Badge variant="teal">
                {inFlight.counts.sent + inFlight.counts.delivered + inFlight.counts.read}/{inFlight.audienceCount}
              </Badge>
            </div>
            <Progress
              value={
                ((inFlight.counts.sent + inFlight.counts.delivered + inFlight.counts.read) /
                  inFlight.audienceCount) *
                100
              }
              className="h-2"
            />
            <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-5">
              <KV label="Queued" value={inFlight.counts.queued} />
              <KV label="Sent" value={inFlight.counts.sent} />
              <KV label="Delivered" value={inFlight.counts.delivered} tone="teal" />
              <KV label="Read" value={inFlight.counts.read} tone="sage" />
              <KV label="Failed" value={inFlight.counts.failed} tone="rose" />
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="templates">
            Templates ({approvedTemplates}+{pendingTemplates})
          </TabsTrigger>
          <TabsTrigger value="broadcasts">Broadcasts ({broadcasts.length})</TabsTrigger>
          <TabsTrigger value="log">Delivery log</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 pt-3">
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <Wand2 className="h-4 w-4" /> Recent broadcasts
              </CardTitle>
              <CardDescription>
                Quick read of the last week. Every send leaves an entry in the audit log.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentCompleted.map((b) => (
                <BroadcastRow key={b.id} b={b} />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" /> Integration health
              </CardTitle>
              <CardDescription>The four dealbreaker integrations every IT head asks about.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
              <Integration name="WhatsApp Business API · Meta Cloud" status="ok" hint="Webhook verified · phone-number-id linked" />
              <Integration name="Razorpay (payment + settlement)" status="ok" hint="Live keys · settlement T+1 healthy · MDR 1.95%" />
              <Integration name="Tally export · accountant" status="ok" hint="Daily 22:30 IST · ledger sync 174 entries" />
              <Integration name="DigiLocker · TC + Bonafide" status="setup" hint="Sandbox keys · production verification in progress" />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="pt-3">
          <TemplateList templates={templates} onTest={refresh} />
        </TabsContent>

        <TabsContent value="broadcasts" className="pt-3">
          <Card>
            <CardContent className="divide-y divide-border/60 p-0">
              {broadcasts.map((b) => (
                <BroadcastRow key={b.id} b={b} variant="row" />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="log" className="pt-3">
          <DeliveryLog rows={messages} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function KV({
  label,
  value,
  tone = "muted",
}: {
  label: string;
  value: number;
  tone?: "muted" | "teal" | "sage" | "rose";
}) {
  return (
    <div className="rounded-md border border-border/60 bg-card p-2">
      <p className="text-[9px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-display tabular-nums text-base",
          tone === "teal" && "text-teal-deep",
          tone === "sage" && "text-sage-deep",
          tone === "rose" && "text-rose-deep",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function BroadcastRow({
  b,
  variant = "card",
}: {
  b: WaBroadcast;
  variant?: "card" | "row";
}) {
  const total =
    b.counts.delivered + b.counts.sent + b.counts.read + b.counts.queued + b.counts.failed;
  return (
    <div
      className={cn(
        "grid gap-2 sm:grid-cols-[2fr_1fr_auto] sm:items-center",
        variant === "row" ? "px-4 py-3" : "rounded-md border border-border/60 p-3",
      )}
    >
      <div>
        <p className="ornament text-[10px]">
          {b.startedAt ? format(new Date(b.startedAt), "MMM d HH:mm") : "—"} · {b.templateName}
        </p>
        <p className="font-display text-base tracking-tight">{b.audience}</p>
        <p className="text-[11px] text-muted-foreground">
          {b.audienceCount.toLocaleString()} recipients ·{" "}
          {b.completedAt
            ? `completed in ${Math.max(
                1,
                Math.round(
                  (new Date(b.completedAt).getTime() - new Date(b.startedAt ?? "").getTime()) /
                    60_000,
                ),
              )} min`
            : "in progress"}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-1 sm:grid-cols-3">
        <Mini label="Delivered" value={b.counts.delivered} pct={total ? b.counts.delivered / total : 0} tone="teal" />
        <Mini label="Read" value={b.counts.read} pct={total ? b.counts.read / total : 0} tone="sage" />
        <Mini label="Failed" value={b.counts.failed} pct={total ? b.counts.failed / total : 0} tone="rose" />
      </div>
      <Badge variant={b.state === "in-flight" ? "teal" : b.state === "complete" ? "sage" : "muted"}>
        {b.state}
      </Badge>
    </div>
  );
}

function Mini({
  label,
  value,
  pct,
  tone,
}: {
  label: string;
  value: number;
  pct: number;
  tone: "teal" | "sage" | "rose";
}) {
  return (
    <div className="rounded-md border border-border/60 bg-card p-1.5 text-[10px] tabular-nums">
      <p className="uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-display text-sm",
          tone === "teal" && "text-teal-deep",
          tone === "sage" && "text-sage-deep",
          tone === "rose" && "text-rose-deep",
        )}
      >
        {value.toLocaleString()}{" "}
        <span className="text-muted-foreground">({Math.round(pct * 100)}%)</span>
      </p>
    </div>
  );
}

function Integration({
  name,
  status,
  hint,
}: {
  name: string;
  status: "ok" | "setup" | "down";
  hint: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-md border border-border/60 p-3">
      <span
        className={cn(
          "mt-0.5 flex h-7 w-7 items-center justify-center rounded-full",
          status === "ok" && "bg-sage/15 text-sage-deep",
          status === "setup" && "bg-amber/15 text-amber-deep",
          status === "down" && "bg-rose/15 text-rose-deep",
        )}
      >
        {status === "ok" ? (
          <CheckCircle2 className="h-3.5 w-3.5" />
        ) : (
          <AlertTriangle className="h-3.5 w-3.5" />
        )}
      </span>
      <div>
        <p className="font-medium">{name}</p>
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}

function TemplateList({
  templates,
  onTest,
}: {
  templates: WaTemplate[];
  onTest: () => void;
}) {
  const [testingId, setTestingId] = useState<string | null>(null);
  const onSend = async (id: string) => {
    setTestingId(id);
    const m = await sendTestMessage(id, "+919876543210");
    setTestingId(null);
    onTest();
    toast({
      title: "Test message sent",
      description: `${m.templateName} → ${m.toPhone} · ${m.state}`,
    });
  };
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2" className="flex items-center gap-2">
          <FileText className="h-4 w-4" /> Approved + pending templates
        </CardTitle>
        <CardDescription>
          Each template carries a DLT registration. Variables map to live data at send-time.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 lg:grid-cols-2">
        {templates.map((t) => (
          <div key={t.id} className="rounded-md border border-border/70 bg-card p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="muted">{CATEGORY_LABEL[t.category]}</Badge>
              <Badge variant={t.status === "approved" ? "sage" : "amber"}>
                {t.status}
              </Badge>
              <Badge variant="muted">
                <Languages className="mr-1 h-3 w-3 inline" />
                {LANG_LABEL[t.language] ?? t.language}
              </Badge>
            </div>
            <p className="mt-1 font-mono text-xs">{t.name}</p>
            <p className="mt-2 rounded-md border-l-2 border-border bg-muted/30 px-2 py-1.5 text-[12px] leading-relaxed">
              {t.body}
            </p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {t.dltHeader ? `DLT ${t.dltHeader}` : "DLT pending"}
              </p>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onSend(t.id)}
                disabled={t.status !== "approved" || testingId === t.id}
              >
                {testingId === t.id ? "Sending…" : "Send test"}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function DeliveryLog({ rows }: { rows: WaMessage[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2" className="flex items-center gap-2">
          <Inbox className="h-4 w-4" /> Delivery log
        </CardTitle>
        <CardDescription>
          Last 30 transactional messages. Persistent for 90 days; failed deliveries auto-fallback to
          SMS via MSG91.
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-border/60 bg-muted/40 text-left text-[10px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2">To</th>
              <th className="px-3 py-2">Template</th>
              <th className="px-3 py-2">State</th>
              <th className="px-3 py-2">Trace</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id} className="border-b border-border/40 last:border-b-0">
                <td className="px-3 py-2 font-mono text-xs tabular-nums text-muted-foreground">
                  {m.sentAt ? format(new Date(m.sentAt), "MMM d HH:mm") : "—"}
                </td>
                <td className="px-3 py-2 text-xs">
                  <p className="font-medium">{m.toName}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {m.toPhone}
                  </p>
                </td>
                <td className="px-3 py-2 text-xs font-mono">{m.templateName}</td>
                <td className="px-3 py-2">
                  <Badge variant={STATE_TONE[m.state]}>{m.state}</Badge>
                  {m.state === "read" && m.readAt ? (
                    <span className="ml-1 text-[10px] text-muted-foreground">
                      {formatDistanceToNowStrict(new Date(m.readAt))} ago
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-2 text-[11px] text-muted-foreground">
                  {m.state === "failed" ? (
                    <span className="text-rose-deep">{m.failureReason}</span>
                  ) : m.deliveredAt ? (
                    <span>
                      <CheckCheck className="mr-1 inline h-3 w-3" />
                      delivered {format(new Date(m.deliveredAt), "HH:mm:ss")}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Separator />
        <p className="px-3 py-2 text-[11px] text-muted-foreground">
          <Sparkles className="mr-1 inline h-3 w-3" />
          Cost per delivered: ₹0.115 (Meta utility tariff) · monthly run ~₹4,200 for typical school.
        </p>
      </CardContent>
    </Card>
  );
}
