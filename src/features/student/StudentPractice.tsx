import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Flame, BookMarked } from "lucide-react";

export default function StudentPractice() {
  const sets = [
    { id: "p1", title: "Quadratic equations", level: "Grade 10 · CBSE", left: 3, total: 25, mastery: 0.78, color: "hsl(178 60% 30%)" },
    { id: "p2", title: "Photosynthesis — light reactions", level: "Grade 10 · CBSE", left: 12, total: 20, mastery: 0.42, color: "hsl(145 45% 35%)" },
    { id: "p3", title: "Macbeth — themes", level: "Grade 10 · ICSE", left: 8, total: 14, mastery: 0.55, color: "hsl(32 70% 45%)" },
    { id: "p4", title: "Trigonometric identities", level: "Grade 10 · CBSE", left: 6, total: 30, mastery: 0.65, color: "hsl(178 60% 30%)" },
  ];

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Practice hub"
        title="Quiet, deliberate practice"
        description="Board-aligned questions, past papers, spaced-repetition flashcards. No streaks, no badges — just mastery."
      />

      <Card className="wash-teal">
        <CardContent className="flex flex-col items-start gap-3 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="ornament text-xs">
              <Flame className="mr-1 inline h-3 w-3" /> Today's nudge
            </p>
            <p className="mt-1 font-display text-2xl tracking-tight">
              15 minutes of trigonometry will close one weak spot.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Based on your last quiz, sin/cos identities are where one more pass will pay off.
            </p>
          </div>
          <Button variant="teal">
            <Sparkles className="h-4 w-4" /> Start 15-min set
          </Button>
        </CardContent>
      </Card>

      <section>
        <h2 className="font-display text-lg tracking-tight">Continue practicing</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {sets.map((s) => {
            const done = s.total - s.left;
            return (
              <Card key={s.id}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div
                      aria-hidden
                      className="grid h-10 w-10 place-items-center rounded-md text-white"
                      style={{ background: s.color }}
                    >
                      <BookMarked className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{s.title}</p>
                      <p className="text-xs text-muted-foreground">{s.level}</p>
                    </div>
                    <Badge variant={s.mastery > 0.7 ? "sage" : s.mastery > 0.5 ? "muted" : "amber"}>
                      {Math.round(s.mastery * 100)}% mastery
                    </Badge>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                      <span>{done}/{s.total} questions</span>
                      <span>{s.left} left</span>
                    </div>
                    <Progress value={(done / s.total) * 100} />
                  </div>
                  <Button variant="outline" size="sm" className="mt-3">
                    Continue
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
