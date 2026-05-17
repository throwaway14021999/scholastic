import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Bell, Check, Sparkles } from "lucide-react";
import { toast } from "@/components/ui/toaster";
import { initials } from "@/lib/utils";

const ABSENT = [
  {
    id: "ab_1",
    name: "Karthik Joshi",
    color: "hsl(178 40% 70%)",
    reason: "Sick leave · day 1 of 2",
    periods: [
      {
        period: "Period 3 · 10:00–10:50",
        subject: "Mathematics",
        section: "9-A",
        room: "A-101",
        suggested: [
          { name: "Ms. Aishwarya Menon", color: "hsl(32 70% 78%)", reason: "Free period · MATH match · 3 covers this term" },
          { name: "Mr. Wei Tan", color: "hsl(220 30% 78%)", reason: "Free period · MATH match · 1 cover this term" },
          { name: "Ms. Ines Lefebvre", color: "hsl(350 55% 80%)", reason: "Free period · related subject" },
        ],
      },
      {
        period: "Period 5 · 12:00–12:50",
        subject: "Mathematics",
        section: "10-A",
        room: "B-205",
        suggested: [
          { name: "Mr. Yusuf Khan", color: "hsl(145 28% 68%)", reason: "Free period · MATH match · 0 covers this term" },
        ],
      },
    ],
  },
  {
    id: "ab_2",
    name: "Lakshmi Iyer",
    color: "hsl(32 70% 78%)",
    reason: "Family emergency",
    periods: [
      {
        period: "Period 4 · 11:00–11:50",
        subject: "Biology",
        section: "10-B",
        room: "Lab-2",
        suggested: [
          { name: "Ms. Fatima Hassan", color: "hsl(280 30% 80%)", reason: "Free period · BIOL match · qualified for labs" },
          { name: "Mr. Diego Marquez", color: "hsl(178 40% 70%)", reason: "Free period · related subject" },
        ],
      },
    ],
  },
];

export default function AdminCoverage() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Coverage"
        title="Substitute & coverage console"
        description="One screen. The right teachers, ranked. Assign and notify in two clicks."
      />

      <div className="space-y-6">
        {ABSENT.map((teacher) => (
          <Card key={teacher.id}>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-start gap-3">
                <Avatar>
                  <AvatarFallback style={{ backgroundColor: teacher.color }}>
                    {initials(teacher.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-display text-lg tracking-tight">
                    {teacher.name}{" "}
                    <span className="font-normal text-muted-foreground">— absent today</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{teacher.reason}</p>
                </div>
                <Badge variant="amber">{teacher.periods.length} period{teacher.periods.length === 1 ? "" : "s"} to cover</Badge>
              </div>

              <Separator />

              <div className="space-y-4">
                {teacher.periods.map((p, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium">{p.period}</span>
                      <Badge variant="muted">{p.subject}</Badge>
                      <Badge variant="muted">{p.section}</Badge>
                      <span className="text-xs text-muted-foreground">Room {p.room}</span>
                    </div>
                    <ul className="space-y-1.5">
                      {p.suggested.map((s, j) => (
                        <li
                          key={j}
                          className="grid grid-cols-1 items-center gap-2 rounded-md border border-border/70 p-3 md:grid-cols-[28px_1fr_auto]"
                        >
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-[10px]" style={{ backgroundColor: s.color }}>
                              {initials(s.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{s.name}</p>
                            <p className="text-xs text-muted-foreground">
                              <Sparkles className="mr-1 inline h-3 w-3" />
                              {s.reason}
                            </p>
                          </div>
                          <div className="flex gap-2 md:justify-end">
                            <Button variant="ghost" size="sm">
                              <Bell className="h-3.5 w-3.5" /> Ping
                            </Button>
                            <Button
                              variant="teal"
                              size="sm"
                              onClick={() =>
                                toast({ title: "Cover assigned", description: `${s.name} → ${p.period}` })
                              }
                            >
                              <Check className="h-3.5 w-3.5" /> Assign
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
