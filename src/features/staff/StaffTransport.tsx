import { Bus, MapPin, Phone, AlertTriangle } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { store } from "@/mock/seed";
import { cn } from "@/lib/utils";

export default function StaffTransport() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Transport"
        title="Live bus map"
        description="One route per card. Delay = automatic parent notifications."
        actions={
          <Button variant="teal" size="sm">
            <AlertTriangle className="h-4 w-4" /> Announce delay
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {store.routes.map((r) => {
          const status = r.status;
          const utilization = Math.round((r.studentsOnboardCount / r.capacity) * 100);
          return (
            <Card key={r.id}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg tracking-tight">{r.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.driver} · {r.vehicleNo}
                    </p>
                  </div>
                  <Badge
                    variant={
                      status === "delayed"
                        ? "amber"
                        : status === "on-time"
                        ? "sage"
                        : "muted"
                    }
                  >
                    {status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <KV label="Onboard">
                    <span className="tabular-nums">{r.studentsOnboardCount}/{r.capacity}</span>
                  </KV>
                  <KV label="Utilization">
                    <span className="tabular-nums">{utilization}%</span>
                  </KV>
                  <KV label="ETA to school">
                    <span className="tabular-nums">{r.stops[r.stops.length - 1]?.etaMinutes}m</span>
                  </KV>
                </div>

                <Separator />

                <div>
                  <p className="ornament text-[11px]">Stops</p>
                  <ol className="mt-2 space-y-2">
                    {r.stops.map((s, i) => {
                      const isCurrent = i === 1;
                      const isPast = i === 0;
                      return (
                        <li key={i} className="flex items-center gap-3 text-sm">
                          <span
                            className={cn(
                              "grid h-6 w-6 place-items-center rounded-full text-[10px] font-medium",
                              isCurrent
                                ? "bg-teal-deep text-white"
                                : isPast
                                ? "bg-sage/20 text-sage-deep"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {i + 1}
                          </span>
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                          <span className="flex-1">{s.name}</span>
                          <span className="font-mono tabular-nums text-xs text-muted-foreground">
                            {isPast ? "done" : `${s.etaMinutes}m`}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="flex gap-2 pt-1">
                  <Button variant="outline" size="sm">
                    <Bus className="h-3.5 w-3.5" /> Open map
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Phone className="h-3.5 w-3.5" /> Call driver
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function KV({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border/70 bg-card p-2.5">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono">{children}</p>
    </div>
  );
}
