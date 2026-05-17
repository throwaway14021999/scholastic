import * as React from "react";
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  CircleDashed,
  Clock,
  CloudOff,
  Copy,
  Cloud,
  Loader2,
  MinusCircle,
  MoreHorizontal,
  Search,
  ShieldCheck,
  Undo2,
  Users,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Kbd } from "@/components/ui/kbd";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  carriedOverFor,
  getAttendanceForSession,
  getStudentsForSession,
  REASON_LABELS,
  saveAttendanceForSession,
} from "@/mock/attendance";
import { store, sectionById, subjectById } from "@/mock/seed";
import type {
  AttendanceReasonCode,
  AttendanceRecord,
  AttendanceStatus,
  Student,
} from "@/mock/types";
import { cn, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

// ----- Per-student attendance entry -----------------------------------------

type Entry = {
  status: AttendanceStatus;
  reason?: AttendanceReasonCode;
  note?: string;
  lateMinutes?: number;
  leftEarlyAt?: string;
};

type Marks = Record<string, Entry>;

type State = {
  marks: Marks;
  history: Marks[];
  saveState: "idle" | "saving" | "saved" | "offline-queued" | "error";
  lastSavedAt?: string;
  offline: boolean;
  defaultApplied: boolean; // true once "Mark all present" has been pressed (or auto)
};

type Action =
  | { type: "SET"; studentId: string; entry: Partial<Entry> & { status?: AttendanceStatus } }
  | { type: "BULK_DEFAULT"; status: AttendanceStatus; studentIds: string[] }
  | { type: "UNDO" }
  | { type: "HYDRATE"; marks: Marks; defaultApplied: boolean }
  | { type: "SAVING" }
  | { type: "SAVED"; at: string }
  | { type: "QUEUED" }
  | { type: "SAVE_FAILED" }
  | { type: "TOGGLE_OFFLINE" };

const STATUS_CYCLE: AttendanceStatus[] = ["present", "late", "absent", "excused"];

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET": {
      const prev = state.marks[action.studentId];
      const merged: Entry = {
        status: action.entry.status ?? prev?.status ?? "present",
        reason: action.entry.reason ?? prev?.reason,
        note: action.entry.note ?? prev?.note,
        lateMinutes: action.entry.lateMinutes ?? prev?.lateMinutes,
        leftEarlyAt: action.entry.leftEarlyAt ?? prev?.leftEarlyAt,
      };
      return {
        ...state,
        history: [...state.history, state.marks],
        marks: { ...state.marks, [action.studentId]: merged },
      };
    }
    case "BULK_DEFAULT": {
      const next: Marks = { ...state.marks };
      for (const id of action.studentIds) {
        next[id] = { status: action.status };
      }
      return {
        ...state,
        history: [...state.history, state.marks],
        marks: next,
        defaultApplied: true,
      };
    }
    case "UNDO": {
      if (state.history.length === 0) return state;
      const prev = state.history[state.history.length - 1]!;
      return { ...state, marks: prev, history: state.history.slice(0, -1) };
    }
    case "HYDRATE":
      return { ...state, marks: action.marks, defaultApplied: action.defaultApplied };
    case "SAVING":
      return { ...state, saveState: "saving" };
    case "SAVED":
      return { ...state, saveState: "saved", lastSavedAt: action.at };
    case "QUEUED":
      return { ...state, saveState: "offline-queued", lastSavedAt: new Date().toISOString() };
    case "SAVE_FAILED":
      return { ...state, saveState: "error" };
    case "TOGGLE_OFFLINE":
      return { ...state, offline: !state.offline };
  }
}

const STATUS_KEYS: Record<string, AttendanceStatus> = {
  p: "present",
  a: "absent",
  l: "late",
  e: "excused",
};

export default function TeacherAttendanceSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const session = store.classSessions.find((s) => s.id === sessionId);

  const [students, setStudents] = useState<Student[] | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [query, setQuery] = useState("");
  const [editor, setEditor] = useState<{ studentId: string } | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [carryOver, setCarryOver] = useState<Map<string, AttendanceRecord>>(new Map());

  const [state, dispatch] = useReducer(reducer, {
    marks: {},
    history: [],
    saveState: "idle",
    offline: false,
    defaultApplied: false,
  });

  // Load students + existing attendance + carry-over hints
  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    (async () => {
      const [studs, existing, carried] = await Promise.all([
        getStudentsForSession(sessionId),
        getAttendanceForSession(sessionId),
        carriedOverFor(sessionId),
      ]);
      if (cancelled) return;
      setStudents(studs);
      setCarryOver(carried);
      const hydrated: Marks = {};
      for (const r of existing) {
        hydrated[r.studentId] = {
          status: r.status,
          reason: r.reason,
          note: r.note,
          lateMinutes: r.lateMinutes,
          leftEarlyAt: r.leftEarlyAt,
        };
      }
      dispatch({ type: "HYDRATE", marks: hydrated, defaultApplied: Object.keys(hydrated).length > 0 });
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const filtered = useMemo(() => {
    if (!students) return [];
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || String(s.rollNumber).includes(q),
    );
  }, [students, query]);

  const counts = useMemo(() => {
    const out = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0 };
    if (!students) return out;
    for (const s of students) {
      const m = state.marks[s.id];
      if (!m) out.unmarked++;
      else out[m.status]++;
    }
    return out;
  }, [students, state.marks]);

  // Cycle status on tap (mobile-friendly)
  const cycleStatus = useCallback(
    (studentId: string) => {
      const cur = state.marks[studentId]?.status;
      const i = cur ? STATUS_CYCLE.indexOf(cur) : -1;
      const next = STATUS_CYCLE[(i + 1) % STATUS_CYCLE.length]!;
      dispatch({ type: "SET", studentId, entry: { status: next } });
    },
    [state.marks],
  );

  const setStatus = useCallback(
    (studentId: string, status: AttendanceStatus) => {
      dispatch({ type: "SET", studentId, entry: { status } });
    },
    [],
  );

  // Handle save (with offline + error simulation)
  const handleSave = useCallback(async () => {
    if (!sessionId || !students) return;
    dispatch({ type: "SAVING" });
    const records = students
      .filter((s) => state.marks[s.id])
      .map((s) => {
        const e = state.marks[s.id]!;
        return {
          studentId: s.id,
          status: e.status,
          reason: e.reason,
          note: e.note,
          lateMinutes: e.lateMinutes,
          leftEarlyAt: e.leftEarlyAt,
        };
      });
    try {
      if (state.offline) {
        dispatch({ type: "QUEUED" });
        toast({
          title: "Saved locally",
          description: `${records.length} marks queued — syncs when online.`,
        });
        return;
      }
      const { savedCount } = await saveAttendanceForSession(sessionId, records);
      dispatch({ type: "SAVED", at: new Date().toISOString() });
      toast({
        title: "Attendance saved",
        description: `${savedCount} students marked. ${counts.unmarked} unmarked.`,
      });
    } catch {
      dispatch({ type: "SAVE_FAILED" });
      toast({
        title: "Couldn't save",
        description: "Will retry automatically.",
        variant: "destructive",
      });
    }
  }, [sessionId, students, state.marks, state.offline, counts.unmarked]);

  // Keyboard handler
  const listboxRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      const inListbox =
        listboxRef.current === document.activeElement ||
        !!listboxRef.current?.contains(document.activeElement);
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        e.preventDefault();
        dispatch({ type: "UNDO" });
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        void handleSave();
        return;
      }
      if (e.key === "/") {
        const inp = document.getElementById("attendance-search") as HTMLInputElement | null;
        if (inp) {
          e.preventDefault();
          inp.focus();
        }
        return;
      }
      if (!inListbox) return;
      const target = filtered[activeIdx];
      if (!target) return;
      const status = STATUS_KEYS[e.key.toLowerCase()];
      if (status) {
        e.preventDefault();
        setStatus(target.id, status);
        return;
      }
      if (e.key === " ") {
        e.preventDefault();
        cycleStatus(target.id);
        return;
      }
      if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setEditor({ studentId: target.id });
        return;
      }
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, activeIdx, cycleStatus, setStatus, handleSave]);

  // Live region — describe latest mark
  const [liveMessage, setLiveMessage] = useState("");
  useEffect(() => {
    if (!students) return;
    const markedIds = Object.keys(state.marks);
    if (!markedIds.length) return;
    const lastId = markedIds[markedIds.length - 1]!;
    const s = students.find((x) => x.id === lastId);
    const e = state.marks[lastId];
    if (s && e) {
      setLiveMessage(
        `Marked ${e.status}: ${s.name}. ${markedIds.length} of ${students.length} students marked.`,
      );
    }
  }, [state.marks, students]);

  if (!session) {
    return (
      <div className="space-y-6">
        <PageHeading title="Session not found" />
        <Button variant="outline" asChild>
          <Link to="/teacher/attendance">
            <ArrowLeft className="h-4 w-4" /> Back to attendance
          </Link>
        </Button>
      </div>
    );
  }

  if (students === null) {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <div className="h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-2/3 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-md bg-muted/70" />
          ))}
        </div>
        <Card>
          <CardContent className="space-y-2 p-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-md bg-muted/60" />
            ))}
          </CardContent>
        </Card>
        <span className="sr-only">Loading roster…</span>
      </div>
    );
  }

  const section = sectionById(session.sectionId);
  const subject = subjectById(session.subjectId);

  return (
    <div className="space-y-6 pb-24 md:pb-0">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <Link
            to="/teacher/attendance"
            className="ornament inline-flex items-center gap-1 text-sm hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Back
          </Link>
          <h1 className="mt-1 font-display text-2xl tracking-tight sm:text-3xl md:text-4xl">
            {subject?.name}
            <span className="ml-2 font-normal italic text-muted-foreground sm:ml-3">
              {section?.name}
            </span>
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            {format(new Date(session.start), "EEE, MMM d · HH:mm")} – {format(new Date(session.end), "HH:mm")} · Room{" "}
            {session.room}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch({ type: "TOGGLE_OFFLINE" })}
            aria-pressed={state.offline}
            title={state.offline ? "Offline mode is ON (simulated)" : "Going offline disables sync"}
          >
            {state.offline ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
            <span className="hidden sm:inline">{state.offline ? "Offline" : "Online"}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch({ type: "UNDO" })}
            disabled={state.history.length === 0}
          >
            <Undo2 className="h-4 w-4" />
            <span className="hidden sm:inline">Undo</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => setBulkOpen(true)}>
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Bulk…</span>
          </Button>
          <Button
            variant="teal"
            onClick={handleSave}
            disabled={state.saveState === "saving"}
            className="hidden md:inline-flex"
          >
            <Check className="h-4 w-4" /> {state.saveState === "saving" ? "Saving…" : "Save attendance"}
          </Button>
        </div>
      </div>

      {/* Live regions */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveMessage}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {state.saveState === "saved"
          ? `Attendance saved at ${state.lastSavedAt ? format(new Date(state.lastSavedAt), "HH:mm:ss") : ""}`
          : state.saveState === "offline-queued"
          ? "Attendance queued for sync"
          : ""}
      </div>

      {/* Fast-path bar — only when no marks yet */}
      {!state.defaultApplied ? (
        <Card className="border-teal/30 bg-teal/5">
          <CardContent className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-base tracking-tight sm:text-lg">
                Start by marking everyone present.
              </p>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Then tap the few who aren't. Most classes take {students.length > 25 ? "20" : "12"}{" "}
                seconds.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="teal"
                size="lg"
                onClick={() =>
                  dispatch({
                    type: "BULK_DEFAULT",
                    status: "present",
                    studentIds: students.map((s) => s.id),
                  })
                }
              >
                <CheckCheck className="h-4 w-4" /> Mark all present
              </Button>
              <Button variant="outline" onClick={() => setBulkOpen(true)}>
                <Copy className="h-4 w-4" /> Copy from earlier…
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Counts strip */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        <CountTile label="Total" value={students.length} />
        <CountTile label="Present" value={counts.present} tone="sage" />
        <CountTile label="Late" value={counts.late} tone="amber" />
        <CountTile label="Absent" value={counts.absent} tone="rose" />
        <CountTile label="Unmarked" value={counts.unmarked} tone="muted" />
      </div>

      {/* Roster */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <div className="relative max-w-xs flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="attendance-search"
                placeholder="Search name or roll"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter students"
                className="pl-9"
              />
            </div>
            <span className="ml-auto hidden text-xs text-muted-foreground lg:inline-flex lg:items-center lg:gap-1.5">
              <Kbd>Space</Kbd> cycle · <Kbd>P</Kbd>/<Kbd>A</Kbd>/<Kbd>L</Kbd>/<Kbd>E</Kbd> mark ·{" "}
              <Kbd>N</Kbd> note · <Kbd>⌘S</Kbd> save · <Kbd>⌘Z</Kbd> undo
            </span>
          </div>

          <ul
            ref={listboxRef}
            role="listbox"
            aria-label="Students roster — arrow keys to navigate, Space to cycle, P/A/L/E to mark"
            aria-activedescendant={filtered[activeIdx] ? `roster-${filtered[activeIdx].id}` : undefined}
            tabIndex={0}
            className="divide-y divide-border/60 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {filtered.map((s, i) => {
              const entry = state.marks[s.id];
              const isActive = i === activeIdx;
              const carried = carryOver.get(s.id);
              const status = entry?.status;
              return (
                <li
                  key={s.id}
                  id={`roster-${s.id}`}
                  role="option"
                  aria-selected={isActive}
                  className={cn(
                    "flex flex-col gap-2 px-2 py-3 transition-colors sm:grid sm:grid-cols-[28px_36px_minmax(0,1fr)_auto] sm:items-center sm:gap-3",
                    isActive && "bg-muted/60",
                  )}
                  onMouseEnter={() => setActiveIdx(i)}
                >
                  {/* Top half (mobile): roll + avatar + name */}
                  <div className="flex items-center gap-2 sm:contents">
                    <span className="font-mono text-xs tabular-nums text-muted-foreground sm:w-7">
                      {s.rollNumber}
                    </span>
                    <Avatar className="h-9 w-9">
                      <AvatarFallback
                        className="text-[10px]"
                        style={{ backgroundColor: s.avatarColor }}
                      >
                        {initials(s.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.name}</p>
                      <div className="flex items-center gap-1.5">
                        {entry?.reason ? (
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {REASON_LABELS[entry.reason]}
                            {entry.lateMinutes ? ` · ${entry.lateMinutes}m late` : ""}
                          </span>
                        ) : carried && carried.status !== "present" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-amber-deep">
                            <Copy className="h-3 w-3" /> {carried.status} earlier today
                          </span>
                        ) : s.accommodations.length ? (
                          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            {s.accommodations.join(", ")}
                          </span>
                        ) : null}
                        {entry?.note ? (
                          <span className="truncate text-[10px] italic text-muted-foreground">
                            · "{entry.note}"
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Buttons row: 4 explicit status buttons + details */}
                  <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] items-center gap-1.5 sm:flex sm:gap-1.5">
                    <StatusBtn
                      label="Present"
                      tone="sage"
                      active={status === "present"}
                      onClick={() => setStatus(s.id, "present")}
                      icon={<Check className="h-3.5 w-3.5" />}
                      shortcut="P"
                    />
                    <StatusBtn
                      label="Late"
                      tone="amber"
                      active={status === "late"}
                      onClick={() => setStatus(s.id, "late")}
                      icon={<Clock className="h-3.5 w-3.5" />}
                      shortcut="L"
                    />
                    <StatusBtn
                      label="Absent"
                      tone="rose"
                      active={status === "absent"}
                      onClick={() => setStatus(s.id, "absent")}
                      icon={<X className="h-3.5 w-3.5" />}
                      shortcut="A"
                    />
                    <StatusBtn
                      label="On leave"
                      tone="muted"
                      active={status === "excused"}
                      onClick={() => setStatus(s.id, "excused")}
                      icon={<MinusCircle className="h-3.5 w-3.5" />}
                      shortcut="E"
                    />
                    {/* Desktop: popover details. Mobile: opens sheet via setEditor. */}
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Add note or reason for ${s.name}`}
                          onClick={(e) => {
                            // On mobile, prefer the bottom sheet; on >= md, let popover open.
                            if (window.matchMedia("(max-width: 767px)").matches) {
                              e.preventDefault();
                              setEditor({ studentId: s.id });
                            }
                          }}
                          className="h-11 w-11 shrink-0 sm:h-9 sm:w-9"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        align="end"
                        className="hidden w-72 p-3 md:block"
                      >
                        <DetailsForm
                          studentId={s.id}
                          entry={entry}
                          onChange={(patch) =>
                            dispatch({ type: "SET", studentId: s.id, entry: patch })
                          }
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      {/* Mobile sticky save bar with 4-state indicator */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-border/70 bg-card/95 px-4 py-3 shadow-card backdrop-blur md:hidden"
        role="region"
        aria-label="Attendance save bar"
      >
        <SaveIndicator state={state.saveState} offline={state.offline} />
        <span className="text-xs text-muted-foreground">
          <span className="font-mono tabular-nums">
            {counts.present + counts.late + counts.absent + counts.excused}
          </span>{" "}
          of {students.length} marked
        </span>
        <Button
          variant="teal"
          className="ml-auto h-11"
          onClick={handleSave}
          disabled={state.saveState === "saving"}
        >
          <Check className="h-4 w-4" />
          {state.saveState === "saving" ? "Saving…" : "Save"}
        </Button>
      </div>

      {/* Mobile per-student editor sheet */}
      {editor ? (
        <Sheet
          open
          onOpenChange={(o) => !o && setEditor(null)}
        >
          <SheetContent side="bottom" className="rounded-t-2xl border-t md:hidden">
            <SheetHeader>
              <SheetTitle>
                {students.find((s) => s.id === editor.studentId)?.name}
              </SheetTitle>
              <SheetDescription>Status, reason, and a note.</SheetDescription>
            </SheetHeader>
            <div className="mt-3 space-y-4">
              <DetailsForm
                studentId={editor.studentId}
                entry={state.marks[editor.studentId]}
                onChange={(patch) =>
                  dispatch({ type: "SET", studentId: editor.studentId, entry: patch })
                }
              />
            </div>
            <SheetFooter className="mt-4">
              <Button variant="teal" className="w-full" onClick={() => setEditor(null)}>
                Done
              </Button>
            </SheetFooter>
          </SheetContent>
          {/* Tablet/desktop variant: side popover already in row, nothing to render here */}
        </Sheet>
      ) : null}

      {/* Bulk dialog: school event / copy from earlier */}
      <BulkDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        onSchoolEvent={() => {
          if (!students) return;
          dispatch({
            type: "BULK_DEFAULT",
            status: "excused",
            studentIds: students.map((s) => s.id),
          });
          // Set reason to school-event for everyone
          students.forEach((s) =>
            dispatch({ type: "SET", studentId: s.id, entry: { reason: "school-event" } }),
          );
          setBulkOpen(false);
          toast({ title: "Marked all excused", description: "Reason: school event" });
        }}
        onCopyEarlier={() => {
          if (!students) return;
          let n = 0;
          for (const s of students) {
            const c = carryOver.get(s.id);
            if (c) {
              dispatch({
                type: "SET",
                studentId: s.id,
                entry: { status: c.status, reason: c.reason, note: c.note },
              });
              n++;
            }
          }
          dispatch({
            type: "BULK_DEFAULT",
            status: "present",
            studentIds: students
              .filter((s) => !carryOver.has(s.id))
              .map((s) => s.id),
          });
          setBulkOpen(false);
          toast({
            title: "Copied from earlier",
            description: `${n} marks brought forward · ${students.length - n} defaulted to present`,
          });
        }}
      />
    </div>
  );
}

// ----- Small helpers --------------------------------------------------------

function statusButtonClass(status?: AttendanceStatus) {
  switch (status) {
    case "present":
      return "border-sage/40 bg-sage/15 text-sage-deep";
    case "late":
      return "border-amber/40 bg-amber/15 text-amber-deep";
    case "absent":
      return "border-rose/40 bg-rose/15 text-rose-deep";
    case "excused":
      return "border-border bg-muted text-foreground";
    default:
      return "border-dashed border-border bg-card text-muted-foreground";
  }
}

function StatusIcon({ status }: { status?: AttendanceStatus }) {
  switch (status) {
    case "present":
      return <Check className="h-3.5 w-3.5" />;
    case "late":
      return <Clock className="h-3.5 w-3.5" />;
    case "absent":
      return <X className="h-3.5 w-3.5" />;
    case "excused":
      return <MinusCircle className="h-3.5 w-3.5" />;
    default:
      return <CircleDashed className="h-3.5 w-3.5" />;
  }
}

function CountTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone?: "sage" | "amber" | "rose" | "muted";
}) {
  return (
    <div className="rounded-md border border-border/70 bg-card p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 font-display text-xl tracking-tight tabular-nums sm:text-2xl",
          tone === "sage" && "text-sage-deep",
          tone === "amber" && "text-amber-deep",
          tone === "rose" && "text-rose-deep",
          tone === "muted" && "text-muted-foreground",
        )}
      >
        {value}
      </p>
    </div>
  );
}

function StatusBtn({
  label,
  shortcut,
  icon,
  active,
  tone,
  onClick,
}: {
  label: string;
  shortcut: string;
  icon: React.ReactNode;
  active?: boolean;
  tone: "sage" | "amber" | "rose" | "muted";
  onClick: () => void;
}) {
  const statusForTone =
    tone === "sage" ? "present" : tone === "amber" ? "late" : tone === "rose" ? "absent" : "excused";
  const cls = active
    ? statusButtonClass(statusForTone)
    : "border-border bg-card text-muted-foreground hover:text-foreground";
  return (
    <button
      onClick={onClick}
      aria-label={`Mark ${label}`}
      aria-pressed={active}
      title={`${label} · ${shortcut}`}
      className={cn(
        // Mobile: 44px tap target, icon + short label · Tablet+: compact 32px with full label
        "inline-flex h-11 min-w-0 items-center justify-center gap-1 rounded-md border px-1.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:px-2 sm:text-xs",
        cls,
      )}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

function SaveIndicator({ state, offline }: { state: State["saveState"]; offline: boolean }) {
  if (offline || state === "offline-queued") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-amber" />
        <CloudOff className="h-3.5 w-3.5 text-amber-deep" />
        <span className="font-medium text-amber-deep">Offline · queued</span>
      </span>
    );
  }
  if (state === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
        <span className="text-muted-foreground">Saving…</span>
      </span>
    );
  }
  if (state === "saved") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sage" />
        <ShieldCheck className="h-3.5 w-3.5 text-sage-deep" />
        <span className="font-medium text-sage-deep">Saved</span>
      </span>
    );
  }
  if (state === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs">
        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-rose" />
        <span className="font-medium text-rose-deep">Save failed — retry</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <Cloud className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="text-muted-foreground">Unsaved</span>
    </span>
  );
}

// ----- Details form (used by both popover on lg+ and bottom sheet on mobile) ---

function DetailsForm({
  studentId,
  entry,
  onChange,
}: {
  studentId: string;
  entry?: Entry;
  onChange: (patch: Partial<Entry>) => void;
}) {
  return (
    <div className="space-y-4" key={studentId}>
      {/* Status quick picker */}
      <div>
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">Status</Label>
        <div className="mt-1.5 grid grid-cols-4 gap-1">
          {STATUS_CYCLE.map((s) => (
            <button
              key={s}
              onClick={() => onChange({ status: s })}
              aria-pressed={entry?.status === s}
              className={cn(
                "inline-flex h-9 items-center justify-center rounded-md border text-xs font-medium capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                entry?.status === s ? statusButtonClass(s) : "border-border bg-card text-muted-foreground",
              )}
            >
              {s === "excused" ? "On leave" : s}
            </button>
          ))}
        </div>
      </div>

      {/* Reason */}
      {(entry?.status === "absent" || entry?.status === "late" || entry?.status === "excused") ? (
        <div>
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Reason</Label>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {(Object.keys(REASON_LABELS) as AttendanceReasonCode[]).map((code) => (
              <button
                key={code}
                onClick={() => onChange({ reason: code })}
                aria-pressed={entry?.reason === code}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  entry?.reason === code
                    ? "border-ink bg-ink text-cream"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {REASON_LABELS[code]}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Late minutes */}
      {entry?.status === "late" ? (
        <div className="space-y-1.5">
          <Label htmlFor="late-min" className="text-xs uppercase tracking-wider text-muted-foreground">
            Minutes late
          </Label>
          <Input
            id="late-min"
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            value={entry.lateMinutes ?? ""}
            placeholder="e.g. 12"
            onChange={(e) => onChange({ lateMinutes: Number(e.target.value) || undefined })}
          />
        </div>
      ) : null}

      {/* Left early at */}
      {(entry?.status === "present" || entry?.status === "late") ? (
        <div className="space-y-1.5">
          <Label htmlFor="left-early" className="text-xs uppercase tracking-wider text-muted-foreground">
            Left early at (optional)
          </Label>
          <Input
            id="left-early"
            type="time"
            value={entry.leftEarlyAt ?? ""}
            onChange={(e) => onChange({ leftEarlyAt: e.target.value || undefined })}
          />
        </div>
      ) : null}

      {/* Note */}
      <div className="space-y-1.5">
        <Label htmlFor="note" className="text-xs uppercase tracking-wider text-muted-foreground">
          Note
        </Label>
        <textarea
          id="note"
          value={entry?.note ?? ""}
          onChange={(e) => onChange({ note: e.target.value || undefined })}
          placeholder="e.g. With parent permission · doctor's note in office"
          className="min-h-[60px] w-full rounded-md border border-input bg-background p-2 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
        />
        <p className="text-[10px] text-muted-foreground">
          Visible to homeroom + admin. Subject-only details (medical) stay separate.
        </p>
      </div>
    </div>
  );
}

// ----- Bulk dialog -----------------------------------------------------------

function BulkDialog({
  open,
  onOpenChange,
  onSchoolEvent,
  onCopyEarlier,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSchoolEvent: () => void;
  onCopyEarlier: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Bulk operations</DialogTitle>
          <DialogDescription>
            Save time on whole-class scenarios. You can still adjust individuals after.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <button
            onClick={onCopyEarlier}
            className="flex w-full items-start gap-3 rounded-md border border-border/70 p-3 text-left transition hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Copy className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">Copy from an earlier period today</p>
              <p className="text-xs text-muted-foreground">
                Everyone marked in homeroom carries forward. Defaults the rest to present.
              </p>
            </div>
          </button>
          <button
            onClick={onSchoolEvent}
            className="flex w-full items-start gap-3 rounded-md border border-border/70 p-3 text-left transition hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Users className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">School event — mark all excused</p>
              <p className="text-xs text-muted-foreground">
                Field trip, assembly, drill. Reason set to "school event."
              </p>
            </div>
          </button>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
