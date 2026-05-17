import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, AlertCircle, ShieldAlert } from "lucide-react";

const VISITS = [
  { id: "h1", student: "Aanya Sharma · 9-A", reason: "Headache", action: "Rested 20 min, returned to class", chronic: false, time: "09:42" },
  { id: "h2", student: "Liam Walker · 6-A", reason: "Twisted ankle (PE)", action: "Ice pack, sent home with parent", chronic: false, time: "11:18" },
  { id: "h3", student: "Pari Iyer · 7-A", reason: "Inhaler refill", action: "Two puffs, monitored", chronic: true, time: "12:05" },
];

export default function StaffHealth() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Health"
        title="Sick-room log"
        description="One row per visit. Chronic conditions flagged so we never forget."
        actions={
          <Button variant="teal" size="sm">
            <Plus className="h-4 w-4" /> Log a visit
          </Button>
        }
      />

      <Card className="border-amber/30 bg-amber/5">
        <CardContent className="flex items-start gap-3 p-4">
          <ShieldAlert className="mt-0.5 h-4 w-4 text-amber-deep" />
          <p className="text-sm">
            3 students with chronic conditions are in school today. Their plans
            are linked on each row — open before treating.
          </p>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {VISITS.map((v) => (
          <Card key={v.id}>
            <CardContent className="grid grid-cols-1 items-start gap-3 p-4 md:grid-cols-[1.4fr_1fr_auto]">
              <div>
                <p className="text-sm font-medium">{v.student}</p>
                <p className="text-xs text-muted-foreground">{v.time}</p>
              </div>
              <div>
                <p className="text-sm">{v.reason}</p>
                <p className="text-xs text-muted-foreground">{v.action}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                {v.chronic ? (
                  <Badge variant="amber">
                    <AlertCircle className="h-3 w-3" /> chronic
                  </Badge>
                ) : null}
                <Button variant="outline" size="sm">Open plan</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
