import { useCallback, useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { Archive, Check, Heart, Pencil, X } from "lucide-react";
import { PageHeading, SectionHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  listKudos,
  moderateKudo,
  themeMeta,
  KUDO_THEMES,
  type Kudo,
} from "@/mock/kudos";
import { store, studentById, teacherById, sectionById } from "@/mock/seed";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

function nameFor(id: string) {
  return (
    studentById(id)?.name ??
    teacherById(id)?.name ??
    store.staff.find((s) => s.id === id)?.name ??
    store.admins.find((a) => a.id === id)?.name ??
    "Unknown"
  );
}

function avatarColorFor(id: string) {
  return (
    studentById(id)?.avatarColor ??
    teacherById(id)?.avatarColor ??
    store.staff.find((s) => s.id === id)?.avatarColor ??
    "hsl(220 30% 78%)"
  );
}

export default function AdminRecognition() {
  const [all, setAll] = useState<Kudo[] | null>(null);

  const refresh = useCallback(() => {
    listKudos().then(setAll);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const pending = useMemo(() => all?.filter((k) => k.state === "pending") ?? [], [all]);
  const sent = useMemo(() => all?.filter((k) => k.state === "sent") ?? [], [all]);
  const declined = useMemo(() => all?.filter((k) => k.state === "declined") ?? [], [all]);

  const byTheme = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const k of sent) counts[k.theme] = (counts[k.theme] ?? 0) + 1;
    return KUDO_THEMES.map((t) => ({ ...t, count: counts[t.id] ?? 0 }));
  }, [sent]);

  const studentsWithZero = useMemo(() => {
    if (!sent) return [];
    const received = new Set(sent.map((k) => k.toId));
    return store.students.slice(0, 20).filter((s) => !received.has(s.id)).slice(0, 6);
  }, [sent]);

  const onDecide = async (id: string, action: "send" | "decline") => {
    await moderateKudo(
      id,
      action,
      action === "decline"
        ? "Try again with what they actually did well."
        : undefined,
    );
    toast({
      title: action === "send" ? "Sent" : "Declined privately",
      description:
        action === "send"
          ? "Recipient will see it next time they open their Today screen."
          : "Sender receives a private nudge; recipient is never notified.",
    });
    refresh();
  };

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Recognition"
        title="Specific, named, rare enough to mean something."
        description="Kudos accumulate quietly. Parents read them on Friday. No leaderboards. No streaks. No counters in the chrome."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="To moderate"
          value={pending.length}
          icon={<Heart className="h-4 w-4" />}
          trend={
            pending.length > 0
              ? { value: "homeroom review", tone: "amber" }
              : { value: "all clear", tone: "sage" }
          }
        />
        <StatCard
          label="Sent — this term"
          value={sent.length}
          hint="Recognition acts noticed"
        />
        <StatCard
          label="Declined — kept private"
          value={declined.length}
          hint="Sender nudged, recipient never sees it"
        />
        <StatCard
          label="Students not yet received"
          value={studentsWithZero.length}
          trend={{ value: "homeroom prompt", tone: "muted" }}
        />
      </div>

      <Tabs defaultValue="moderate">
        <TabsList>
          <TabsTrigger value="moderate">
            Moderation tray · {pending.length}
          </TabsTrigger>
          <TabsTrigger value="recent">Recent · {sent.length}</TabsTrigger>
          <TabsTrigger value="themes">Themes</TabsTrigger>
          <TabsTrigger value="prompts">Gentle prompts</TabsTrigger>
        </TabsList>

        <TabsContent value="moderate" className="space-y-3">
          {pending.length === 0 ? (
            <EmptyState
              icon={<Check className="h-4 w-4 text-sage-deep" />}
              title="Tray empty"
              description="No peer kudos waiting on a homeroom teacher's review right now."
            />
          ) : (
            pending.map((k) => (
              <ModerationCard
                key={k.id}
                k={k}
                onSend={() => onDecide(k.id, "send")}
                onDecline={() => onDecide(k.id, "decline")}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="recent" className="space-y-3">
          {sent.length === 0 ? (
            <EmptyState title="No kudos this term" />
          ) : (
            sent.slice(0, 12).map((k) => <KudoCard key={k.id} k={k} />)
          )}
        </TabsContent>

        <TabsContent value="themes">
          <SectionHeading
            title="Themes — texture of the term"
            description="Roll-up only. No comparison between students."
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {byTheme.map((t) => (
              <div key={t.id} className="rounded-lg border border-border/70 bg-card p-5">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: t.color }}
                  />
                  <p className="text-sm font-medium">{t.label}</p>
                </div>
                <p className="mt-2 font-display text-3xl tracking-tight tabular-nums">
                  {t.count}
                </p>
                <p className="text-xs text-muted-foreground">acts noticed</p>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="prompts">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Students worth a fresh look</CardTitle>
              <CardDescription>
                Private to homeroom teachers. Not for parents. The intent is one specific noticing —
                never manufactured pity-praise.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {studentsWithZero.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center gap-3 rounded-md border border-border/70 p-3"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback
                      className="text-[10px]"
                      style={{ backgroundColor: s.avatarColor }}
                    >
                      {initials(s.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm">{s.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {sectionById(s.sectionId)?.name} · roll {s.rollNumber}
                    </p>
                  </div>
                  <Badge variant="muted">no kudos yet</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ModerationCard({
  k,
  onSend,
  onDecline,
}: {
  k: Kudo;
  onSend: () => void;
  onDecline: () => void;
}) {
  const theme = themeMeta(k.theme);
  return (
    <Card>
      <CardContent className="grid grid-cols-1 gap-4 p-5 md:grid-cols-[1fr_auto]">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>
              From <strong className="text-foreground">{nameFor(k.fromId)}</strong>
            </span>
            <span>→</span>
            <span>
              To <strong className="text-foreground">{nameFor(k.toId)}</strong>
            </span>
            <span>·</span>
            <span>{format(new Date(k.createdAt), "MMM d, HH:mm")}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{ background: theme.color }}
            />
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              {theme.label}
            </span>
          </div>
          <p className="mt-3 font-display text-xl leading-snug tracking-tight">
            "{k.body}"
          </p>
        </div>

        <div className="flex flex-row gap-2 md:flex-col md:items-end">
          <Button variant="teal" size="sm" onClick={onSend}>
            <Check className="h-3.5 w-3.5" /> Send
          </Button>
          <Button variant="outline" size="sm">
            <Pencil className="h-3.5 w-3.5" /> Edit & send
          </Button>
          <Button variant="ghost" size="sm" onClick={onDecline}>
            <X className="h-3.5 w-3.5" /> Decline privately
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function KudoCard({ k }: { k: Kudo }) {
  const theme = themeMeta(k.theme);
  return (
    <Card>
      <CardContent className="grid grid-cols-[40px_1fr_auto] items-start gap-3 p-4">
        <Avatar className={cn("h-9 w-9")}>
          <AvatarFallback
            className="text-[10px]"
            style={{ backgroundColor: avatarColorFor(k.toId) }}
          >
            {initials(nameFor(k.toId))}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">{nameFor(k.fromId)}</strong> noticed{" "}
            <strong className="text-foreground">{nameFor(k.toId)}</strong>
          </p>
          <p className="mt-1 font-display text-base leading-snug">{k.body}</p>
          <div className="mt-2 flex items-center gap-2">
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{ background: theme.color }}
            />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {theme.label}
            </span>
            <Separator orientation="vertical" className="h-3" />
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {format(new Date(k.createdAt), "MMM d")}
            </span>
            {k.isPeer ? <Badge variant="muted">peer</Badge> : null}
          </div>
        </div>
        <Button variant="ghost" size="icon" aria-label="Archive">
          <Archive className="h-3.5 w-3.5" />
        </Button>
      </CardContent>
    </Card>
  );
}
