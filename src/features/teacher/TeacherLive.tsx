import { useState } from "react";
import { format } from "date-fns";
import {
  Captions,
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Video as VideoIcon,
  VideoOff,
  Users,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { store, sectionById, subjectById } from "@/mock/seed";
import { cn, initials } from "@/lib/utils";

export default function TeacherLive() {
  const liveSession = store.classSessions[0]!;
  const subject = subjectById(liveSession.subjectId);
  const section = sectionById(liveSession.sectionId);
  const students = store.students.filter((s) => s.sectionId === liveSession.sectionId).slice(0, 16);

  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [captions, setCaptions] = useState(true);
  const [hands, setHands] = useState(2);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Live lecture"
        title={`${subject?.name} · ${section?.name}`}
        description={`Live now · started ${format(new Date(liveSession.start), "HH:mm")}`}
      />

      <div className="grid gap-4 lg:grid-cols-[1.8fr_1fr]">
        <Card className="overflow-hidden">
          <div
            className="relative aspect-video w-full"
            style={{
              background:
                "radial-gradient(60% 80% at 20% 0%, hsl(var(--teal)/0.25), transparent 60%), radial-gradient(70% 60% at 100% 100%, hsl(var(--ink)/0.5), hsl(var(--ink)/0.9))",
            }}
          >
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <Avatar className="mx-auto h-16 w-16">
                  <AvatarFallback className="text-lg" style={{ backgroundColor: "hsl(178 40% 70%)" }}>
                    AM
                  </AvatarFallback>
                </Avatar>
                <p className="mt-3 font-display text-2xl text-cream">Ms. Aishwarya Menon</p>
                <p className="text-sm text-cream/70">presenting · {liveSession.topic}</p>
              </div>
            </div>
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-rose px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Live
            </span>
            {captions ? (
              <div
                role="region"
                aria-live="polite"
                aria-label="Live captions"
                className="absolute inset-x-0 bottom-16 px-4 text-center"
              >
                <p className="mx-auto inline-block max-w-2xl rounded bg-ink/70 px-3 py-1.5 text-sm text-cream">
                  …so when we square both sides, we have to remember that we
                  introduce extraneous roots, which is why we always check our
                  answers in the original equation.
                </p>
              </div>
            ) : null}
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
              <CtrlBtn label={mic ? "Mute" : "Unmute"} active={mic} onClick={() => setMic(!mic)}>
                {mic ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </CtrlBtn>
              <CtrlBtn label={cam ? "Stop video" : "Start video"} active={cam} onClick={() => setCam(!cam)}>
                {cam ? <VideoIcon className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </CtrlBtn>
              <CtrlBtn label={captions ? "Captions on" : "Captions off"} active={captions} onClick={() => setCaptions(!captions)}>
                <Captions className="h-4 w-4" />
              </CtrlBtn>
              <CtrlBtn label="Hands raised" active onClick={() => setHands(0)} badge={hands}>
                <Hand className="h-4 w-4" />
              </CtrlBtn>
              <CtrlBtn label="Leave" active onClick={() => undefined} destructive>
                <PhoneOff className="h-4 w-4" />
              </CtrlBtn>
            </div>
          </div>
          <CardContent className="flex items-center gap-3 p-4 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              {students.length + 2} present in room
            </span>
            <Badge variant="sage">recording</Badge>
            <span className="ml-auto text-xs text-muted-foreground">
              Captions auto-translated for 3 students · EAL setting
            </span>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col p-0">
            <div className="border-b border-border/70 p-4">
              <p className="font-display text-base tracking-tight">Roster</p>
              <p className="text-xs text-muted-foreground">{students.length} students · 0 absent</p>
            </div>
            <ul className="flex-1 overflow-y-auto scrollarea-thin p-2">
              {students.map((s, i) => (
                <li
                  key={s.id}
                  className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/40"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback
                      className="text-[10px]"
                      style={{ backgroundColor: s.avatarColor }}
                    >
                      {initials(s.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="truncate text-sm">{s.name}</span>
                  {i < 2 ? <Badge variant="amber">hand</Badge> : null}
                </li>
              ))}
            </ul>
            <div className="border-t border-border/70 p-3">
              <Button variant="outline" size="sm" className="w-full">
                <MessageSquare className="h-3.5 w-3.5" /> Open chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function CtrlBtn({
  children,
  active,
  destructive,
  badge,
  label,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  destructive?: boolean;
  badge?: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className={cn(
        "relative grid h-9 w-9 place-items-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        destructive
          ? "border-rose/40 bg-rose text-white hover:bg-rose-deep"
          : active
          ? "border-cream/30 bg-ink/80 text-cream hover:bg-ink"
          : "border-cream/30 bg-cream/15 text-cream hover:bg-cream/25",
      )}
    >
      {children}
      {badge && badge > 0 ? (
        <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-amber px-1 text-[9px] font-medium text-ink">
          {badge}
        </span>
      ) : null}
    </button>
  );
}
