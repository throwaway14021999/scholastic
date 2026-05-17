import { useState } from "react";
import { Heart, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { KUDO_THEMES, sendKudo, type KudoTheme } from "@/mock/kudos";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { studentById, store } from "@/mock/seed";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  recipientId: string | null;
  isPeerSender?: boolean;
}

const SOFT_LIMIT = 240;
const HARD_LIMIT = 280;

export function GiveKudoDialog({ open, onOpenChange, recipientId, isPeerSender = false }: Props) {
  const me = useCurrentUser();
  const recipient =
    studentById(recipientId ?? "") ||
    store.teachers.find((t) => t.id === recipientId) ||
    store.staff.find((s) => s.id === recipientId);
  const [theme, setTheme] = useState<KudoTheme>("effort");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const valid = body.trim().length >= 10 && body.length <= HARD_LIMIT;
  const negativeWarn =
    /\b(but|however|though|sadly|unfortunately|wish|should have)\b/i.test(body);

  const close = () => {
    onOpenChange(false);
    setBody("");
    setTheme("effort");
  };

  const onSend = async () => {
    if (!recipient || !valid) return;
    setSending(true);
    try {
      await sendKudo({
        fromId: me.id,
        toId: recipient.id,
        theme,
        body: body.trim(),
        isPeer: isPeerSender,
      });
      toast({
        title: isPeerSender ? "Sent for moderation" : "Sent",
        description: isPeerSender
          ? "Your homeroom teacher will review and pass it along."
          : `${recipient.name} will see it when they look — no push.`,
      });
      close();
    } finally {
      setSending(false);
    }
  };

  if (!recipient) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => (!o ? close() : onOpenChange(o))}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-rose-deep" /> Give a kudos
          </DialogTitle>
          <DialogDescription>
            One sentence. Specific. Something only you saw.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Recipient */}
          <div className="flex items-center gap-3 rounded-md border border-border/70 bg-muted/30 p-3">
            <Avatar>
              <AvatarFallback style={{ backgroundColor: recipient.avatarColor }}>
                {initials(recipient.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{recipient.name}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {"gradeLevel" in recipient ? `Grade ${recipient.gradeLevel}` : recipient.role}
              </p>
            </div>
          </div>

          {/* Theme picker */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Theme</Label>
            <div className="grid grid-cols-3 gap-1.5">
              {KUDO_THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  aria-pressed={theme === t.id}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    theme === t.id
                      ? "border-ink bg-ink text-cream"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    aria-hidden
                    className="h-2 w-2 rounded-full"
                    style={{ background: t.color }}
                  />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="space-y-1.5">
            <Label htmlFor="kudo-body">One sentence</Label>
            <textarea
              id="kudo-body"
              value={body}
              onChange={(e) => setBody(e.target.value.slice(0, HARD_LIMIT))}
              placeholder="e.g. Helped a new student find their locker on the first day — without being asked."
              autoFocus
              className="min-h-[100px] w-full rounded-md border border-input bg-background p-3 text-sm leading-relaxed shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
              aria-describedby="kudo-count"
            />
            <div
              id="kudo-count"
              className={cn(
                "flex items-center justify-between text-[11px]",
                body.length > SOFT_LIMIT ? "text-amber-deep" : "text-muted-foreground",
              )}
            >
              <span>
                {body.length}/{HARD_LIMIT}
              </span>
              {negativeWarn ? (
                <span className="text-amber-deep">
                  <Sparkles className="mr-1 inline h-3 w-3" />
                  This sounds like feedback — a progress note may fit better.
                </span>
              ) : null}
            </div>
          </div>

          <Separator />

          <div className="space-y-1 rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">No push.</span> The recipient will see
              this when they look — usually quietly, on their Today screen.
            </p>
            <p>
              <span className="font-medium text-foreground">Parents</span> see kudos only in the
              Friday weekly digest. Never as a real-time notification.
            </p>
            {isPeerSender ? (
              <p>
                <span className="font-medium text-foreground">Peer kudos</span> are reviewed by your
                homeroom teacher before delivery. 3 per week — used wisely.
              </p>
            ) : null}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={close}>
            Not now
          </Button>
          <Button variant="teal" disabled={!valid || sending} onClick={onSend}>
            {sending ? "Sending…" : isPeerSender ? "Send for review" : "Send"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
