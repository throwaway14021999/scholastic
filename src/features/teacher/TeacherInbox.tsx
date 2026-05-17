import { useState } from "react";
import { format } from "date-fns";
import { Languages, Send, Sparkles } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { store } from "@/mock/seed";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

export default function TeacherInbox() {
  const threads = store.threads;
  const [activeId, setActiveId] = useState(threads[0]!.id);
  const active = threads.find((t) => t.id === activeId)!;
  const other = store.guardians.find((g) => active.participantIds.includes(g.id));
  const [draft, setDraft] = useState("");

  const messages: Array<{ sender: "me" | "other"; body: string; at: string }> = [
    { sender: "other", body: "Hi, I wanted to check how Sana is doing in algebra. She mentioned the last quiz felt tough.", at: "09:12" },
    { sender: "me", body: "Hello — thanks for reaching out. Sana scored 18/25 on the last quiz, which is solid. She struggled with the word problems, but her foundational work is strong.", at: "09:34" },
    { sender: "other", body: "Got it. Should we do anything at home?", at: "09:36" },
    { sender: "me", body: "I'll send her the practice set for word problems — 10 minutes a day for a week should do it.", at: "09:40" },
  ];

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Parent inbox"
        title="One conversation at a time"
        description="Templates, translation, and PTM bookings — all without leaving the thread."
      />

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card>
          <CardContent className="p-0">
            <div className="border-b border-border/70 p-3">
              <Input placeholder="Search threads" aria-label="Search threads" />
            </div>
            <ul className="max-h-[560px] overflow-y-auto scrollarea-thin">
              {threads.map((t) => {
                const guardian = store.guardians.find((g) => t.participantIds.includes(g.id));
                const isActive = t.id === activeId;
                return (
                  <li key={t.id}>
                    <button
                      onClick={() => setActiveId(t.id)}
                      className={cn(
                        "flex w-full items-start gap-2 border-b border-border/60 p-3 text-left transition-colors",
                        isActive ? "bg-muted/60" : "hover:bg-muted/30",
                      )}
                    >
                      <Avatar className="h-9 w-9">
                        <AvatarFallback
                          className="text-[10px]"
                          style={{ backgroundColor: guardian?.avatarColor }}
                        >
                          {initials(guardian?.name ?? "PG")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-medium">{guardian?.name}</p>
                          <span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">
                            {format(new Date(t.lastMessageAt), "MMM d")}
                          </span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{t.subject}</p>
                        <p className="truncate text-[11px] text-muted-foreground/80">
                          {t.lastMessagePreview}
                        </p>
                      </div>
                      {t.unreadFor.length ? <Badge variant="teal">new</Badge> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-[620px] flex-col p-0">
            <div className="flex items-center gap-3 border-b border-border/70 p-4">
              <Avatar className="h-10 w-10">
                <AvatarFallback style={{ backgroundColor: other?.avatarColor }}>
                  {initials(other?.name ?? "PG")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{other?.name}</p>
                <p className="text-xs text-muted-foreground">
                  parent of Sana · {other?.preferredLanguage}
                </p>
              </div>
              <Button variant="outline" size="sm">
                <Languages className="h-4 w-4" /> Translate
              </Button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto scrollarea-thin p-4">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={cn("flex flex-col gap-1", m.sender === "me" ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "max-w-md rounded-2xl px-3 py-2 text-sm",
                      m.sender === "me"
                        ? "bg-teal-deep text-white"
                        : "bg-muted text-foreground",
                    )}
                  >
                    {m.body}
                  </div>
                  <span className="px-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {m.at}
                  </span>
                </div>
              ))}
            </div>

            <Separator />
            <div className="space-y-2 p-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Thanks for reaching out.",
                  "Let's set up a quick call.",
                  "Sana's recent work →",
                ].map((label) => (
                  <button
                    key={label}
                    onClick={() => setDraft(label)}
                    className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    <Sparkles className="mr-1 inline h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a reply…"
                  aria-label="Reply"
                />
                <Button
                  variant="teal"
                  onClick={() => {
                    if (!draft.trim()) return;
                    toast({ title: "Sent", description: "Reply queued." });
                    setDraft("");
                  }}
                >
                  <Send className="h-4 w-4" /> Send
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
