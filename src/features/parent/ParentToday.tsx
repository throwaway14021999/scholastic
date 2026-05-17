import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { ArrowRight, Check, CreditCard, Megaphone, MessageSquare } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/ui/reveal";
import { store, sectionById } from "@/mock/seed";
import { cn, formatCurrency, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

export default function ParentToday() {
  // Pretend this parent has two kids — choose two students for the demo
  const kids = useMemo(() => {
    return [store.students[2]!, store.students[57]!];
  }, []);
  const [activeKidId, setActiveKidId] = useState<string>("all");

  const visibleKids = activeKidId === "all" ? kids : kids.filter((k) => k.id === activeKidId);

  const dueItems = useMemo(
    () =>
      visibleKids.flatMap((kid) =>
        store.assignments
          .filter((a) => a.sectionId === kid.sectionId)
          .filter((a) => a.status === "open" || a.status === "late")
          .slice(0, 2)
          .map((a) => ({ kid, assignment: a })),
      ),
    [visibleKids],
  );

  const announcements = store.announcements.filter((a) => a.audience.roles?.includes("parent")).slice(0, 3);

  const feesForVisible = visibleKids.flatMap((kid) =>
    store.fees.filter((f) => f.studentId === kid.id && f.status !== "paid"),
  );
  const owedTotal = feesForVisible.reduce((s, f) => s + f.totalAmount, 0);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={format(new Date(), "EEEE, MMM d")}
        title="Your Tuesday at a glance"
        description="Two children, four actions, two minutes. We've kept it short."
      />

      {/* Kid filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="ornament text-xs">Showing —</span>
        <KidChip active={activeKidId === "all"} onClick={() => setActiveKidId("all")}>
          Both kids
        </KidChip>
        {kids.map((k) => (
          <KidChip key={k.id} active={activeKidId === k.id} onClick={() => setActiveKidId(k.id)}>
            <Avatar className="h-5 w-5">
              <AvatarFallback
                className="text-[9px]"
                style={{ backgroundColor: k.avatarColor }}
              >
                {initials(k.name)}
              </AvatarFallback>
            </Avatar>
            {k.name.split(" ")[0]} · {sectionById(k.sectionId)?.name}
          </KidChip>
        ))}
      </div>

      {/* Pay all dues — hero action */}
      {owedTotal > 0 ? (
        <Reveal>
          <Card className="border-amber/40 bg-amber/5 transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-[0_18px_44px_-18px_hsl(var(--ink)/0.16)]">
            <CardContent className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="ornament text-xs">A small thing, settled in seconds</p>
                <p className="mt-1 font-display text-2xl tracking-tight">
                  {formatCurrency(owedTotal)} due across {feesForVisible.length}{" "}
                  invoice{feesForVisible.length === 1 ? "" : "s"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  One payment covers all children. UPI · Apple Pay · cards.
                </p>
              </div>
              <Button
                variant="teal"
                size="lg"
                onClick={() => toast({ title: "Mock payment initiated", description: "In a real app, you'd be redirected to your bank's confirm screen." })}
              >
                <CreditCard className="h-4 w-4" /> Pay all in one tap
              </Button>
            </CardContent>
          </Card>
        </Reveal>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        {visibleKids.map((kid, kidIdx) => {
          const section = sectionById(kid.sectionId);
          const attendanceForKid = store.attendance.filter((a) => a.studentId === kid.id);
          const present = attendanceForKid.filter((a) => a.status === "present").length;
          const total = attendanceForKid.length || 1;
          const rate = Math.round((present / total) * 100);

          return (
            <Reveal key={kid.id} delay={kidIdx * 60}>
              <Card className="h-full transition-all duration-200 ease-spring hover:-translate-y-px hover:shadow-[0_14px_36px_-16px_hsl(var(--ink)/0.18)]">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback style={{ backgroundColor: kid.avatarColor }}>
                      {initials(kid.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{kid.name}</CardTitle>
                    <CardDescription>
                      {section?.name} · Grade {kid.gradeLevel} · Roll {kid.rollNumber}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <MiniStat label="Attendance" value={`${rate}%`} tone="sage" />
                  <MiniStat label="Avg. grade" value="B+" tone="teal" />
                  <MiniStat label="Open work" value="3" tone="amber" />
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="ornament text-[11px]">Today</p>
                  <p className="text-sm">6 periods · school dismisses 14:00</p>
                  <p className="text-sm text-muted-foreground">
                    Bus 02 South — running 12 min late (you'll be notified at boarding).
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/parent/progress">See progress</Link>
                  </Button>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/parent/messages">
                      Message teacher <MessageSquare className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
            </Reveal>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <CardTitle>Things due in the next 7 days</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/parent/assignments">
                Open <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {dueItems.length === 0 ? (
            <p className="rounded-md border border-dashed border-border/80 p-4 text-sm text-muted-foreground">
              Nothing pressing. Enjoy the quiet.
            </p>
          ) : (
            dueItems.map(({ kid, assignment }) => {
              const days = Math.ceil(
                (new Date(assignment.dueAt).getTime() - Date.now()) / 86_400_000,
              );
              return (
                <div
                  key={assignment.id}
                  className="grid grid-cols-1 items-center gap-2 rounded-md border border-border/70 p-3 md:grid-cols-[28px_1fr_auto]"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback
                      className="text-[10px]"
                      style={{ backgroundColor: kid.avatarColor }}
                    >
                      {initials(kid.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{assignment.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {kid.name.split(" ")[0]} · due {format(new Date(assignment.dueAt), "EEE, MMM d")}
                    </p>
                  </div>
                  <Badge variant={days <= 1 ? "amber" : "muted"}>
                    {days <= 0 ? "today" : `${days}d`}
                  </Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-end justify-between">
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-4 w-4" /> School announcements
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/parent/announcements">
                All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {announcements.map((a) => (
            <div key={a.id} className="rounded-md border border-border/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {format(new Date(a.publishedAt), "MMM d")} · 60-second read
                  </p>
                </div>
                {a.pinned ? <Badge variant="amber">important</Badge> : null}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{a.body}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => toast({ title: "Acknowledged", description: a.title })}
              >
                <Check className="h-3.5 w-3.5" /> Got it
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function KidChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-ink bg-ink text-cream"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function MiniStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "sage" | "amber" | "rose" | "teal";
}) {
  return (
    <div className="rounded-md border border-border/70 bg-card p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 font-display text-xl tracking-tight tabular-nums",
          tone === "amber" && "text-amber-deep",
          tone === "rose" && "text-rose-deep",
          tone === "sage" && "text-sage-deep",
          tone === "teal" && "text-teal-deep",
        )}
      >
        {value}
      </p>
    </div>
  );
}
