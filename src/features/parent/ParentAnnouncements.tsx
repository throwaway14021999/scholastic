import { format } from "date-fns";
import { Check } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { store } from "@/mock/seed";
import { toast } from "@/components/ui/toaster";

export default function ParentAnnouncements() {
  const items = store.announcements.filter((a) =>
    a.audience.roles?.includes("parent") || !a.audience.roles,
  );

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Announcements"
        title="Read in 60 seconds"
        description="Every announcement is a TL;DR you can acknowledge with one tap. We never spam."
      />
      <div className="space-y-3">
        {items.map((a) => (
          <Card key={a.id}>
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-display text-lg tracking-tight">{a.title}</p>
                    {a.pinned ? <Badge variant="amber">important</Badge> : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Posted {format(new Date(a.publishedAt), "EEEE, MMM d")}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast({ title: "Acknowledged", description: a.title })}
                >
                  <Check className="h-3.5 w-3.5" /> Got it
                </Button>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{a.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
