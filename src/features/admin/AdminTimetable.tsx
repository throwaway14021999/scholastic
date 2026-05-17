import { useCallback, useEffect, useMemo, useState } from "react";
import { format, addDays, startOfWeek } from "date-fns";
import { AlertTriangle, Plus, Trash } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { store, sectionById, subjectById, teacherById } from "@/mock/seed";
import {
  createSession,
  deleteSession,
  detectConflicts,
  listSessionsForSection,
  updateSession,
} from "@/mock/timetable";
import type { ClassSession } from "@/mock/types";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

const PERIODS = [
  { label: "P1", start: 8 },
  { label: "P2", start: 9 },
  { label: "P3", start: 10 },
  { label: "P4", start: 11 },
  { label: "P5", start: 12 },
  { label: "P6", start: 13 },
];
const DAYS = 5;

export default function AdminTimetable() {
  const [sectionId, setSectionId] = useState(store.sections[0]!.id);
  const [sessions, setSessions] = useState<ClassSession[]>([]);
  const [editing, setEditing] = useState<{
    session?: ClassSession;
    dayIdx: number;
    hour: number;
  } | null>(null);

  const refresh = useCallback(() => {
    listSessionsForSection(sectionId).then(setSessions);
  }, [sectionId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const grid = useMemo(() => {
    const g: Record<string, ClassSession | undefined> = {};
    for (const s of sessions) {
      const d = new Date(s.start);
      const dayIdx = (d.getDay() + 6) % 7;
      if (dayIdx > 4) continue;
      g[`${dayIdx}-${d.getHours()}`] = s;
    }
    return g;
  }, [sessions]);

  const conflicts = useMemo(() => detectConflicts(), [sessions]);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Sections & timetable"
        title="Weekly timetable editor"
        description="Click a cell to schedule a class. Conflicts are flagged immediately."
        actions={
          <Select value={sectionId} onValueChange={setSectionId}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {store.sections.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {conflicts.length ? (
        <Card className="border-rose/40 bg-rose/5">
          <CardContent className="flex items-start gap-3 p-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 text-rose-deep" />
            <div className="flex-1">
              <p className="text-sm font-medium">
                {conflicts.length} conflict{conflicts.length === 1 ? "" : "s"} across the school
              </p>
              <p className="text-xs text-muted-foreground">
                Same teacher or same room booked in overlapping periods. Resolve to clear the
                board.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="p-3 sm:p-5">
          <div className="overflow-x-auto">
            <div
              role="grid"
              aria-label="Timetable editor"
              className="grid min-w-[640px] gap-1.5"
              style={{ gridTemplateColumns: `64px repeat(${DAYS}, minmax(0, 1fr))` }}
            >
              <div />
              {Array.from({ length: DAYS }).map((_, i) => {
                const day = addDays(weekStart, i);
                return (
                  <div
                    key={i}
                    role="columnheader"
                    className="rounded-md border border-border/70 bg-paper/40 px-2 py-1.5 text-center"
                  >
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {format(day, "EEE")}
                    </p>
                  </div>
                );
              })}

              {PERIODS.map((p) => (
                <Row key={p.label}>
                  <div className="flex items-center justify-end pr-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {p.label}
                  </div>
                  {Array.from({ length: DAYS }).map((_, dayIdx) => {
                    const s = grid[`${dayIdx}-${p.start}`];
                    if (!s) {
                      return (
                        <button
                          key={dayIdx}
                          onClick={() => setEditing({ dayIdx, hour: p.start })}
                          className="grid h-16 place-items-center rounded-md border border-dashed border-border/60 bg-card/30 text-muted-foreground/60 hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          aria-label={`Add class on day ${dayIdx + 1} period ${p.label}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      );
                    }
                    const subj = subjectById(s.subjectId);
                    const t = teacherById(s.teacherId);
                    return (
                      <button
                        key={dayIdx}
                        onClick={() => setEditing({ session: s, dayIdx, hour: p.start })}
                        className="group relative flex h-16 flex-col justify-between overflow-hidden rounded-md border border-border/70 bg-card p-2 text-left hover:-translate-y-px hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span
                          aria-hidden
                          className="absolute inset-y-0 left-0 w-1"
                          style={{ background: subj?.color }}
                        />
                        <p className="line-clamp-1 pl-1.5 text-[11px] font-medium">
                          {subj?.code}
                        </p>
                        <p className="line-clamp-1 pl-1.5 text-[10px] text-muted-foreground">
                          {t?.name.split(" ").pop()} · {s.room}
                        </p>
                      </button>
                    );
                  })}
                </Row>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 text-xs text-muted-foreground">
          <p>
            <Badge variant="muted" className="mr-1">
              tip
            </Badge>
            Drag-and-drop swaps come in v2. Today: click an empty cell to schedule, click an
            existing class to edit or remove.
          </p>
        </CardContent>
      </Card>

      {editing ? (
        <SessionEditor
          state={editing}
          sectionId={sectionId}
          onClose={() => setEditing(null)}
          onSaved={() => {
            refresh();
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function SessionEditor({
  state,
  sectionId,
  onClose,
  onSaved,
}: {
  state: { session?: ClassSession; dayIdx: number; hour: number };
  sectionId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { session, dayIdx, hour } = state;
  const [subjectId, setSubjectId] = useState(session?.subjectId ?? store.subjects[0]!.id);
  const [teacherId, setTeacherId] = useState(session?.teacherId ?? store.teachers[0]!.id);
  const [room, setRoom] = useState(session?.room ?? "A-101");
  const [topic, setTopic] = useState(session?.topic ?? "");
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    setSaving(true);
    try {
      if (session) {
        await updateSession(session.id, { subjectId, teacherId, room, topic });
        toast({ title: "Updated" });
      } else {
        const day = new Date();
        day.setHours(hour, 0, 0, 0);
        const dayDiff = dayIdx - ((day.getDay() + 6) % 7);
        day.setDate(day.getDate() + dayDiff);
        const end = new Date(day);
        end.setMinutes(50);
        await createSession({
          sectionId,
          subjectId,
          teacherId,
          room,
          topic,
          start: day.toISOString(),
          end: end.toISOString(),
        });
        toast({ title: "Scheduled" });
      }
      onSaved();
    } catch (e: unknown) {
      toast({
        title: "Couldn't save",
        description: e instanceof Error ? e.message : "Try again",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!session) return;
    if (!confirm("Remove this class from the timetable?")) return;
    await deleteSession(session.id);
    toast({ title: "Removed" });
    onSaved();
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{session ? "Edit class" : "Schedule class"}</DialogTitle>
          <DialogDescription>
            {sectionById(sectionId)?.name} · Day {dayIdx + 1} · {String(hour).padStart(2, "0")}:00
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Subject</Label>
            <Select value={subjectId} onValueChange={setSubjectId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {store.subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Teacher</Label>
            <Select value={teacherId} onValueChange={setTeacherId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {store.teachers.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="room">Room</Label>
              <Input id="room" value={room} onChange={(e) => setRoom(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="topic">Topic</Label>
              <Input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <Separator />
          <p className="text-[11px] text-muted-foreground">
            Saving runs a conflict check. If the teacher is already scheduled in another room at
            this time, we'll block the save and tell you which class to resolve first.
          </p>
        </div>
        <DialogFooter className={cn("flex-row gap-2", session ? "justify-between" : "justify-end")}>
          {session ? (
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash className="h-3.5 w-3.5" /> Remove
            </Button>
          ) : null}
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="teal" onClick={onSave} disabled={saving}>
              {saving ? "Saving…" : session ? "Save" : "Schedule"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
