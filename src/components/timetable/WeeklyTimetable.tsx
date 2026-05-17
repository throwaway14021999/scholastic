import { useMemo } from "react";
import { format, addDays, startOfWeek } from "date-fns";
import { Video } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ClassSession } from "@/mock/types";
import { sectionById, subjectById, teacherById } from "@/mock/seed";
import { cn } from "@/lib/utils";

interface Props {
  sessions: ClassSession[];
  /**
   * What to render in each cell. "subject" for students/parents (default),
   * "section" for teachers seeing what class they're going to.
   */
  cellMode?: "subject" | "section";
  onCellClick?: (session: ClassSession) => void;
  emptyHint?: string;
}

const PERIODS = [
  { label: "P1", start: 8 },
  { label: "P2", start: 9 },
  { label: "P3", start: 10 },
  { label: "P4", start: 11 },
  { label: "P5", start: 12 },
  { label: "P6", start: 13 },
];

const DAYS = 5; // Mon–Fri

export function WeeklyTimetable({ sessions, cellMode = "subject", onCellClick, emptyHint }: Props) {
  const weekStart = useMemo(() => startOfWeek(new Date(), { weekStartsOn: 1 }), []);

  // Group sessions by day-index (0..4) and period (start hour)
  const grid = useMemo(() => {
    const g: Record<string, ClassSession | undefined> = {};
    for (const s of sessions) {
      const d = new Date(s.start);
      const dayIdx = (d.getDay() + 6) % 7; // Mon=0
      if (dayIdx > 4) continue;
      const hour = d.getHours();
      g[`${dayIdx}-${hour}`] = s;
    }
    return g;
  }, [sessions]);

  return (
    <div className="space-y-3">
      {/* Mobile: list view by day */}
      <div className="space-y-3 md:hidden">
        {Array.from({ length: DAYS }).map((_, dayIdx) => {
          const day = addDays(weekStart, dayIdx);
          const todays = PERIODS.map((p) => grid[`${dayIdx}-${p.start}`]).filter(Boolean) as ClassSession[];
          return (
            <Card key={dayIdx}>
              <CardContent className="p-4">
                <p className="ornament text-[11px]">
                  {format(day, "EEEE")} · <span className="font-mono">{format(day, "MMM d")}</span>
                </p>
                {todays.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">No classes</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {todays.map((s) => {
                      const subj = subjectById(s.subjectId);
                      const sec = sectionById(s.sectionId);
                      return (
                        <li key={s.id}>
                          <button
                            onClick={() => onCellClick?.(s)}
                            className="flex w-full items-center gap-3 rounded-md border border-border/70 bg-card p-2.5 text-left transition hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span
                              aria-hidden
                              className="h-8 w-1 rounded-full"
                              style={{ background: subj?.color }}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium">
                                {cellMode === "section" ? sec?.name : subj?.name}
                                <span className="ml-1.5 text-xs text-muted-foreground">
                                  · {format(new Date(s.start), "HH:mm")}
                                </span>
                              </p>
                              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                                {cellMode === "section" ? subj?.name : sec?.name} · Room {s.room}
                              </p>
                            </div>
                            {s.isLive ? <Badge variant="rose">live</Badge> : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Desktop/tablet: grid view */}
      <div className="hidden overflow-x-auto md:block">
        <div
          role="grid"
          aria-label="Weekly timetable"
          className="grid min-w-[640px] gap-1.5"
          style={{ gridTemplateColumns: `64px repeat(${DAYS}, minmax(0, 1fr))` }}
        >
          {/* Header row */}
          <div role="columnheader" className="text-[10px] uppercase tracking-wider text-muted-foreground" />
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
                <p className="font-mono text-xs tabular-nums">{format(day, "MMM d")}</p>
              </div>
            );
          })}

          {/* Period rows */}
          {PERIODS.map((p) => (
            <Row key={p.label}>
              <div
                role="rowheader"
                className="flex items-center justify-end pr-2 text-[10px] uppercase tracking-wider text-muted-foreground"
              >
                {p.label}
                <span className="ml-1 font-mono text-[10px] normal-case tracking-normal text-muted-foreground/80">
                  {String(p.start).padStart(2, "0")}:00
                </span>
              </div>
              {Array.from({ length: DAYS }).map((_, dayIdx) => {
                const s = grid[`${dayIdx}-${p.start}`];
                if (!s) {
                  return (
                    <button
                      key={dayIdx}
                      onClick={() => onCellClick?.({} as ClassSession)}
                      className="h-16 rounded-md border border-dashed border-border/60 bg-card/30 text-[10px] text-muted-foreground/50 hover:bg-card/60"
                      aria-label="No class"
                    >
                      —
                    </button>
                  );
                }
                const subj = subjectById(s.subjectId);
                const sec = sectionById(s.sectionId);
                const teacher = teacherById(s.teacherId);
                const isLive = new Date(s.start) <= new Date() && new Date() <= new Date(s.end);
                return (
                  <button
                    key={dayIdx}
                    onClick={() => onCellClick?.(s)}
                    className={cn(
                      "group relative flex h-16 flex-col justify-between overflow-hidden rounded-md border border-border/70 bg-card p-2 text-left transition hover:-translate-y-px hover:shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-0 w-1"
                      style={{ background: subj?.color }}
                    />
                    <div className="flex items-start justify-between gap-1 pl-1.5">
                      <p className="line-clamp-1 text-[11px] font-medium">
                        {cellMode === "section" ? sec?.name : subj?.name}
                      </p>
                      {isLive ? (
                        <Video className="h-3 w-3 shrink-0 text-rose-deep" />
                      ) : null}
                    </div>
                    <p className="line-clamp-1 pl-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      {cellMode === "section" ? subj?.name : teacher?.name?.split(" ")[1] ?? sec?.name}
                      <span className="ml-1 normal-case tracking-normal text-muted-foreground/80">
                        · {s.room}
                      </span>
                    </p>
                  </button>
                );
              })}
            </Row>
          ))}
        </div>
      </div>

      {sessions.length === 0 && emptyHint ? (
        <p className="text-sm text-muted-foreground">{emptyHint}</p>
      ) : null}
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
