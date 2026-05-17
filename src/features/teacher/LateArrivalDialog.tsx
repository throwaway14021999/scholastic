import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { ArrowRight, Check, Clock, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { REASON_LABELS, markLateArrival } from "@/mock/attendance";
import { sectionById, store, studentsInSection } from "@/mock/seed";
import type { AttendanceReasonCode, ClassSession } from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { toast } from "@/components/ui/toaster";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarked?: () => void;
  defaultSessionId?: string;
}

type Step = "find" | "details";

export function LateArrivalDialog({ open, onOpenChange, onMarked, defaultSessionId }: Props) {
  const user = useCurrentUser();
  const teacher = useMemo(
    () => store.teachers.find((t) => t.id === user.id) ?? store.teachers[0]!,
    [user.id],
  );

  const liveSession = useMemo(() => {
    const now = Date.now();
    return store.classSessions.find(
      (s) =>
        s.teacherId === teacher.id &&
        new Date(s.start).getTime() <= now &&
        new Date(s.end).getTime() >= now,
    );
  }, [teacher.id]);

  const recentSession = useMemo(() => {
    if (liveSession) return liveSession;
    return [...store.classSessions]
      .filter((s) => s.teacherId === teacher.id)
      .sort((a, b) => +new Date(b.start) - +new Date(a.start))[0];
  }, [teacher.id, liveSession]);

  const initialSessionId = defaultSessionId ?? recentSession?.id ?? "";

  const [step, setStep] = useState<Step>("find");
  const [sessionId, setSessionId] = useState<string>(initialSessionId);
  const [query, setQuery] = useState("");
  const [studentId, setStudentId] = useState<string | null>(null);
  const [minutes, setMinutes] = useState(10);
  const [reason, setReason] = useState<AttendanceReasonCode>("traffic");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Reset on open
  useEffect(() => {
    if (open) {
      setStep("find");
      setSessionId(initialSessionId);
      setQuery("");
      setStudentId(null);
      setMinutes(10);
      setReason("traffic");
      setNote("");
    }
  }, [open, initialSessionId]);

  const session = store.classSessions.find((s) => s.id === sessionId);
  const studentsInThisSection = session ? studentsInSection(session.sectionId) : [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return studentsInThisSection;
    return studentsInThisSection.filter(
      (s) => s.name.toLowerCase().includes(q) || String(s.rollNumber).includes(q),
    );
  }, [query, studentsInThisSection]);

  const chosenStudent = studentId ? studentsInThisSection.find((s) => s.id === studentId) : null;
  const existingMark = session && chosenStudent
    ? store.attendance.find(
        (r) => r.studentId === chosenStudent.id && r.classSessionId === session.id,
      )
    : undefined;
  const wasAbsent = existingMark?.status === "absent";

  const teacherSessions = useMemo(
    () =>
      [...store.classSessions]
        .filter((s) => s.teacherId === teacher.id)
        .sort((a, b) => +new Date(a.start) - +new Date(b.start))
        .slice(0, 8),
    [teacher.id],
  );

  const close = () => onOpenChange(false);

  const onConfirm = async () => {
    if (!session || !chosenStudent) return;
    setSubmitting(true);
    try {
      await markLateArrival(chosenStudent.id, session.id, minutes, reason, note || undefined);
      toast({
        title: wasAbsent ? "Upgraded to late" : "Marked late",
        description: `${chosenStudent.name} · ${minutes} min · ${session.id}`,
      });
      onMarked?.();
      close();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-4 w-4" /> Mark late arrival
          </DialogTitle>
          <DialogDescription>
            Fast path for a student who walks in mid-period. No need to re-open the full roster.
          </DialogDescription>
        </DialogHeader>

        <StepBar step={step} />

        {step === "find" ? (
          <div className="space-y-4">
            {/* Session picker — defaults to current/most-recent */}
            <div className="space-y-1.5">
              <Label>Class</Label>
              <Select value={sessionId} onValueChange={setSessionId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {teacherSessions.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {sessionLabel(s)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {liveSession && session?.id === liveSession.id ? (
                <p className="text-[11px] text-teal-deep">
                  Live now — {sessionLabel(liveSession)}
                </p>
              ) : null}
            </div>

            <Separator />

            {/* Student search */}
            <div className="space-y-1.5">
              <Label htmlFor="late-search">Student</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="late-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or roll number"
                  className="pl-9"
                  autoFocus
                />
              </div>
              <ScrollArea className="h-[220px] rounded-md border border-border/70">
                <ul className="divide-y divide-border/60">
                  {filtered.map((s) => {
                    const existing = session
                      ? store.attendance.find(
                          (r) => r.studentId === s.id && r.classSessionId === session.id,
                        )
                      : undefined;
                    return (
                      <li key={s.id}>
                        <button
                          onClick={() => {
                            setStudentId(s.id);
                            setStep("details");
                          }}
                          className="flex w-full items-center gap-3 p-2.5 text-left transition hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <span className="w-6 font-mono text-xs tabular-nums text-muted-foreground">
                            {s.rollNumber}
                          </span>
                          <Avatar className="h-8 w-8">
                            <AvatarFallback
                              className="text-[10px]"
                              style={{ backgroundColor: s.avatarColor }}
                            >
                              {initials(s.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="flex-1 truncate text-sm">{s.name}</span>
                          {existing?.status === "absent" ? (
                            <Badge variant="rose">absent</Badge>
                          ) : existing?.status === "late" ? (
                            <Badge variant="amber">late · {existing.lateMinutes ?? 0}m</Badge>
                          ) : existing?.status === "present" ? (
                            <Badge variant="sage">present</Badge>
                          ) : (
                            <Badge variant="muted">unmarked</Badge>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </ScrollArea>
            </div>
          </div>
        ) : null}

        {step === "details" && session && chosenStudent ? (
          <div className="space-y-4">
            {/* Recap */}
            <div className="rounded-md border border-border/70 bg-muted/40 p-3">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback
                    className="text-[10px]"
                    style={{ backgroundColor: chosenStudent.avatarColor }}
                  >
                    {initials(chosenStudent.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm font-medium">{chosenStudent.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {sectionById(session.sectionId)?.name ?? session.sectionId} · Roll {chosenStudent.rollNumber}
                  </p>
                </div>
                {wasAbsent ? (
                  <Badge variant="amber">upgrading from absent</Badge>
                ) : null}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Class started at <span className="font-mono">{format(new Date(session.start), "HH:mm")}</span>.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="late-min">Minutes late</Label>
                <Input
                  id="late-min"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={60}
                  value={minutes}
                  onChange={(e) => setMinutes(Math.max(1, Number(e.target.value) || 1))}
                />
                <p className="text-[10px] text-muted-foreground">
                  {minutes >= 20
                    ? "Significant — consider flagging for homeroom."
                    : minutes >= 10
                    ? "Note in the record."
                    : "Brief — usually no follow-up."}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Reason</Label>
                <Select value={reason} onValueChange={(v) => setReason(v as AttendanceReasonCode)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(REASON_LABELS) as AttendanceReasonCode[])
                      .filter((c) => c !== "unexplained" && c !== "school-event")
                      .map((c) => (
                        <SelectItem key={c} value={c}>
                          {REASON_LABELS[c]}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="late-note">Note (optional)</Label>
              <textarea
                id="late-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Bus 02 was delayed — three other students affected."
                className="min-h-[70px] w-full rounded-md border border-input bg-background p-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
              />
            </div>

            <div className="rounded-md bg-muted/40 p-3 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">No mass notification.</span> Marking
              late updates the record only — parent sees it in the weekly digest, not as a push.
            </div>
          </div>
        ) : null}

        <DialogFooter className={cn("gap-2", step === "details" ? "justify-between" : "")}>
          {step === "details" ? (
            <Button variant="ghost" onClick={() => setStep("find")}>
              ← Change student
            </Button>
          ) : null}
          <div className="flex gap-2">
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            {step === "details" ? (
              <Button variant="teal" onClick={onConfirm} disabled={submitting}>
                <Check className="h-4 w-4" />
                {submitting ? "Marking…" : wasAbsent ? "Upgrade to late" : "Mark late"}
              </Button>
            ) : (
              <Button variant="teal" disabled={!chosenStudent} onClick={() => setStep("details")}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function StepBar({ step }: { step: Step }) {
  const steps: Step[] = ["find", "details"];
  const labels: Record<Step, string> = { find: "Pick student", details: "Confirm" };
  const i = steps.indexOf(step);
  return (
    <ol className="flex items-center gap-2 text-xs">
      {steps.map((s, idx) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              "grid h-5 w-5 place-items-center rounded-full text-[10px] font-medium",
              idx <= i ? "bg-teal-deep text-white" : "bg-muted text-muted-foreground",
            )}
          >
            {idx + 1}
          </span>
          <span
            className={cn(
              "uppercase tracking-wider",
              idx <= i ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {labels[s]}
          </span>
          {idx < steps.length - 1 ? <span className="text-muted-foreground/60">→</span> : null}
        </li>
      ))}
    </ol>
  );
}

function sessionLabel(s: ClassSession) {
  const sec = sectionById(s.sectionId);
  return `${format(new Date(s.start), "HH:mm")} · ${sec?.name ?? s.sectionId} · Room ${s.room}`;
}

