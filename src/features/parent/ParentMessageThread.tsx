import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  Languages,
  Paperclip,
  Send,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { store } from "@/mock/seed";
import { getMessages, sendMessage } from "@/mock/messages";
import type { Message } from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

const TEMPLATES = [
  "Thanks for the update.",
  "Could we schedule a brief call?",
  "Got it, we'll work on this at home.",
  "Could you share an example?",
];

export default function ParentMessageThread() {
  const { threadId } = useParams<{ threadId: string }>();
  const thread = useMemo(() => store.threads.find((t) => t.id === threadId), [threadId]);

  const me = store.guardians[0]!; // current parent for the demo
  const teacher = useMemo(
    () =>
      thread
        ? store.teachers.find((t) => thread.participantIds.includes(t.id))
        : undefined,
    [thread],
  );

  const [messages, setMessages] = useState<Message[] | null>(null);
  const [draft, setDraft] = useState("");
  const [translate, setTranslate] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!threadId) return;
    let cancelled = false;
    getMessages(threadId).then((m) => {
      if (!cancelled) setMessages(m);
    });
    return () => {
      cancelled = true;
    };
  }, [threadId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages?.length]);

  const onSend = useCallback(async () => {
    if (!threadId || !draft.trim()) return;
    const body = draft.trim();
    setDraft("");
    // Optimistic
    const tmp: Message = {
      id: `tmp-${Date.now()}`,
      threadId,
      senderId: me.id,
      body,
      sentAt: new Date().toISOString(),
    };
    setMessages((m) => [...(m ?? []), tmp]);
    try {
      const real = await sendMessage(threadId, me.id, body);
      setMessages((m) => (m ?? []).map((x) => (x.id === tmp.id ? real : x)));
      toast({ title: "Sent" });
    } catch {
      toast({ title: "Couldn't send", variant: "destructive" });
    }
  }, [threadId, draft, me.id]);

  if (!thread || !teacher) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/parent/messages">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <EmptyState title="Thread not found" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-7rem)] flex-col gap-4">
      <Breadcrumb
        items={[
          { label: "Parent", to: "/parent" },
          { label: "Messages", to: "/parent/messages" },
          { label: thread.subject },
        ]}
      />

      <Card className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-border/70 p-4">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback style={{ backgroundColor: teacher.avatarColor }}>
                {initials(teacher.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{teacher.name}</p>
              <p className="text-xs text-muted-foreground">
                {thread.subject} · responds usually within a day
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            aria-pressed={translate}
            onClick={() => setTranslate((t) => !t)}
          >
            <Languages className="h-4 w-4" />
            {translate ? `Translating to ${me.preferredLanguage}` : "Translate"}
          </Button>
        </header>

        <CardContent ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto scrollarea-thin p-4">
          {messages === null ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-2xl bg-muted/60" />
              ))}
            </div>
          ) : (
            <ul aria-label="Conversation" role="log" aria-live="polite" className="space-y-3">
              {messages.map((m, i) => {
                const mine = m.senderId === me.id;
                const author = mine ? me : teacher;
                const showAuthor = i === 0 || messages[i - 1]!.senderId !== m.senderId;
                return (
                  <li
                    key={m.id}
                    className={cn("flex gap-2", mine ? "justify-end" : "justify-start")}
                  >
                    {!mine && showAuthor ? (
                      <Avatar className="h-8 w-8">
                        <AvatarFallback
                          className="text-[10px]"
                          style={{ backgroundColor: author.avatarColor }}
                        >
                          {initials(author.name)}
                        </AvatarFallback>
                      </Avatar>
                    ) : (
                      <span className={cn(!mine && "w-8")} aria-hidden />
                    )}
                    <div className="flex max-w-md flex-col gap-1">
                      {showAuthor ? (
                        <span className="px-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                          {mine ? "You" : teacher.name} · {format(new Date(m.sentAt), "HH:mm")}
                        </span>
                      ) : null}
                      <div
                        className={cn(
                          "rounded-2xl px-3 py-2 text-sm",
                          mine ? "bg-teal-deep text-white" : "bg-muted text-foreground",
                        )}
                      >
                        {m.body}
                        {translate && !mine ? (
                          <p className="mt-2 border-t border-foreground/10 pt-1 text-[11px] italic opacity-80">
                            — translated to {me.preferredLanguage}
                          </p>
                        ) : null}
                      </div>
                      {m.attachments?.map((a, j) => (
                        <a
                          key={j}
                          href="#"
                          onClick={(e) => e.preventDefault()}
                          className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted"
                        >
                          <Paperclip className="h-3 w-3" /> {a.name}
                          <span className="text-muted-foreground">· {a.sizeKb}KB</span>
                        </a>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>

        <Separator />

        <div className="space-y-2 p-4">
          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map((t) => (
              <button
                key={t}
                onClick={() => setDraft(t)}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <Sparkles className="mr-1 inline h-3 w-3" />
                {t}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void onSend();
            }}
            className="flex items-center gap-2"
          >
            <Button type="button" variant="ghost" size="icon" aria-label="Attach file">
              <Paperclip className="h-4 w-4" />
            </Button>
            <label htmlFor="message-input" className="sr-only">
              Write a message
            </label>
            <Input
              id="message-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Reply to ${teacher.name.split(" ")[0]}…`}
            />
            <Button type="submit" variant="teal" disabled={!draft.trim()}>
              <Send className="h-4 w-4" /> Send
            </Button>
          </form>
          <p className="text-[11px] text-muted-foreground">
            <Badge variant="muted" className="mr-1">Tone</Badge>
            Be kind — the teacher reads every message themselves.
          </p>
        </div>
      </Card>
    </div>
  );
}
