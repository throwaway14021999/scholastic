import { Link } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowRight,
  Bus,
  CreditCard,
  HeartPulse,
  Inbox,
  Library,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import { Reveal } from "@/components/ui/reveal";
import { store } from "@/mock/seed";
import { formatCurrency } from "@/lib/utils";

export default function StaffToday() {
  const overdueLoans = store.loans.filter(
    (l) => !l.returnedOn && new Date(l.dueOn) < new Date(),
  ).length;
  const feeOverdue = store.fees.filter((f) => f.status === "overdue").length;
  const feeOutstanding = store.fees
    .filter((f) => f.status === "overdue" || f.status === "due")
    .reduce((s, f) => s + f.totalAmount, 0);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow={format(new Date(), "EEEE, MMM d")}
        title="Operations — today"
        description="The school runs smoothly when this page is calm."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Reveal delay={0}>
          <StatCard
            label="Visitors checked-in"
            value="7"
            icon={<Inbox className="h-4 w-4" />}
            hint="2 awaiting host"
          />
        </Reveal>
        <Reveal delay={40}>
          <StatCard
            label="Library — overdue"
            value={overdueLoans}
            icon={<Library className="h-4 w-4" />}
            trend={{ value: "reminders queued", tone: "muted" }}
          />
        </Reveal>
        <Reveal delay={80}>
          <StatCard
            label="Fees outstanding"
            value={formatCurrency(feeOutstanding)}
            icon={<CreditCard className="h-4 w-4" />}
            trend={{ value: `${feeOverdue} overdue`, tone: "amber" }}
          />
        </Reveal>
        <Reveal delay={120}>
          <StatCard
            label="Health visits today"
            value="3"
            icon={<HeartPulse className="h-4 w-4" />}
            hint="1 sent home with parent"
          />
        </Reveal>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bus className="h-4 w-4" /> Transport — live
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/staff/transport">
                  Open map <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <CardDescription>Three routes, 90 students en route.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {store.routes.map((r) => (
              <div
                key={r.id}
                className="rounded-md border border-border/70 p-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{r.name}</p>
                  <Badge
                    variant={
                      r.status === "delayed"
                        ? "amber"
                        : r.status === "on-time"
                        ? "sage"
                        : "muted"
                    }
                  >
                    {r.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.driver} · {r.vehicleNo} · {r.studentsOnboardCount}/{r.capacity} students
                </p>
                <p className="mt-1 text-xs font-mono tabular-nums text-muted-foreground">
                  Next stop: {r.stops[Math.min(1, r.stops.length - 1)]?.name} · ETA {" "}
                  {r.stops[Math.min(1, r.stops.length - 1)]?.etaMinutes}m
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-end justify-between">
              <CardTitle className="flex items-center gap-2">
                <Library className="h-4 w-4" /> Library — circulation
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/staff/library">
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <CardDescription>
              {store.library.length} titles · {store.loans.length} active loans
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {store.library.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="flex items-baseline justify-between rounded-md border border-border/70 p-3"
              >
                <div>
                  <p className="text-sm font-medium">{b.title}</p>
                  <p className="text-xs text-muted-foreground">{b.author} · {b.category}</p>
                </div>
                <Badge variant={b.copiesAvailable === 0 ? "rose" : "muted"}>
                  {b.copiesAvailable}/{b.copiesTotal}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Counter queue</CardTitle>
          <CardDescription>People at the front desk right now.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <QueueRow
            name="Ms. Rao (parent)"
            reason="Paying Term 1 — Aanya · 9-A"
            wait="2 min"
          />
          <QueueRow name="Mr. Sharma (vendor)" reason="Lab equipment delivery" wait="5 min" />
          <QueueRow name="Ms. Diaz" reason="Early pickup — Liam · 6-A" wait="just arrived" />
        </CardContent>
      </Card>
    </div>
  );
}

function QueueRow({ name, reason, wait }: { name: string; reason: string; wait: string }) {
  return (
    <div className="flex items-center justify-between rounded-md border border-border/70 p-3">
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-muted-foreground">{reason}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">{wait}</span>
        <Button variant="teal" size="sm">
          Call
        </Button>
      </div>
    </div>
  );
}
