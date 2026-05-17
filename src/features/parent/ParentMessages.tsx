import { Link } from "react-router-dom";
import { format } from "date-fns";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MessageSquarePlus } from "lucide-react";
import { store } from "@/mock/seed";
import { initials } from "@/lib/utils";

export default function ParentMessages() {
  const threads = store.threads;
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Messages"
        title="Messages with teachers"
        description="One thread per conversation. Templates and translation included."
        actions={
          <Button variant="teal" size="sm">
            <MessageSquarePlus className="h-4 w-4" /> New thread
          </Button>
        }
      />

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border/70 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search teachers, students, subjects" aria-label="Search messages" />
            </div>
          </div>
          <ul className="divide-y divide-border/60">
            {threads.map((t) => {
              const teacher = store.teachers.find((tt) => t.participantIds.includes(tt.id));
              return (
                <li key={t.id}>
                  <Link
                    to={`/parent/messages/${t.id}`}
                    className="flex items-start gap-3 p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar>
                      <AvatarFallback style={{ backgroundColor: teacher?.avatarColor }}>
                        {initials(teacher?.name ?? "T")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-medium">{teacher?.name}</p>
                        <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                          {format(new Date(t.lastMessageAt), "MMM d")}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{t.subject}</p>
                      <p className="mt-1 truncate text-sm text-muted-foreground/80">
                        {t.lastMessagePreview}
                      </p>
                    </div>
                    {t.unreadFor.length ? <Badge variant="teal">new</Badge> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
