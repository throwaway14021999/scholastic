import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, Filter, Pencil, Plus } from "lucide-react";
import { GradebookNewEntrySheet } from "./GradebookNewEntrySheet";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Kbd } from "@/components/ui/kbd";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { store, studentsInSection } from "@/mock/seed";
import type { Grade } from "@/mock/types";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

type CellKey = `${string}-${string}`; // studentId-assignmentId
type LocalGrade = { scorePoints?: number; maxPoints: number };

export default function TeacherGradebook() {
  const sections = store.sections;
  const [sectionId, setSectionId] = useState(sections[0]!.id);
  const [newEntryOpen, setNewEntryOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<CellKey | null>(null);
  const [draft, setDraft] = useState("");
  const [overrides, setOverrides] = useState<Map<CellKey, number>>(new Map());
  const inputRef = useRef<HTMLInputElement>(null);

  const students = useMemo(() => studentsInSection(sectionId), [sectionId]);

  // Build columns: 6 assignments across the term
  const columns = useMemo(
    () => store.assignments.filter((a) => a.sectionId === sectionId).slice(0, 6),
    [sectionId],
  );

  // Look up grade for a cell, applying any local override
  const cellGrade = useCallback(
    (studentId: string, assignmentId: string): LocalGrade | null => {
      const key = `${studentId}-${assignmentId}` as CellKey;
      const ov = overrides.get(key);
      const assignment = columns.find((a) => a.id === assignmentId);
      const max = assignment?.points ?? 25;
      if (ov != null) return { scorePoints: ov, maxPoints: max };
      const g = store.grades.find(
        (gx: Grade) => gx.studentId === studentId && gx.assignmentId === assignmentId,
      );
      if (g) return { scorePoints: g.scorePoints, maxPoints: g.maxPoints };
      return null;
    },
    [overrides, columns],
  );

  useEffect(() => {
    if (editingKey) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingKey]);

  const startEdit = (studentId: string, assignmentId: string) => {
    const key = `${studentId}-${assignmentId}` as CellKey;
    const current = cellGrade(studentId, assignmentId);
    setEditingKey(key);
    setDraft(current?.scorePoints != null ? String(current.scorePoints) : "");
  };

  const commitEdit = (studentId: string, assignmentId: string, advance: "row" | "col" | "none" = "none") => {
    const key = `${studentId}-${assignmentId}` as CellKey;
    const assignment = columns.find((a) => a.id === assignmentId);
    const max = assignment?.points ?? 25;
    const raw = draft.trim();
    if (raw === "") {
      // Clear
      const next = new Map(overrides);
      next.delete(key);
      setOverrides(next);
      setEditingKey(null);
      return;
    }
    const n = Number(raw);
    if (Number.isNaN(n) || n < 0 || n > max) {
      toast({ title: "Invalid score", description: `Enter a number 0–${max}`, variant: "destructive" });
      return;
    }
    const next = new Map(overrides);
    next.set(key, n);
    setOverrides(next);
    setEditingKey(null);
    // Advance focus
    if (advance === "row") {
      const studentIdx = students.findIndex((s) => s.id === studentId);
      const nextStudent = students[studentIdx + 1];
      if (nextStudent) {
        setTimeout(() => startEdit(nextStudent.id, assignmentId), 0);
      }
    } else if (advance === "col") {
      const colIdx = columns.findIndex((c) => c.id === assignmentId);
      const nextCol = columns[colIdx + 1];
      if (nextCol) {
        setTimeout(() => startEdit(studentId, nextCol.id), 0);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Gradebook"
        title="Weighted gradebook"
        description="Click any cell to enter a grade. ⏎ saves and moves down, Tab moves across, Esc cancels."
        actions={
          <>
            <Button variant="outline" size="sm" className="hidden sm:inline-flex">
              <Filter className="h-4 w-4" /> Filters
            </Button>
            <Button variant="outline" size="sm" className="hidden sm:inline-flex">
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button variant="teal" size="sm" onClick={() => setNewEntryOpen(true)}>
              <Plus className="h-4 w-4" /> New entry
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="ornament text-xs">Section —</span>
        <Select value={sectionId} onValueChange={setSectionId}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sections.map((s) => (
              <SelectItem key={s.id} value={s.id}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-muted-foreground">
          {students.length} students · {columns.length} entries
        </span>
        <span className="ml-auto hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
          <Kbd>⏎</Kbd> next student · <Kbd>Tab</Kbd> next column · <Kbd>Esc</Kbd> cancel
        </span>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col" className="sticky left-0 z-10 bg-card">
                  Student
                </TableHead>
                {columns.map((col) => (
                  <TableHead key={col.id} scope="col" className="text-right">
                    <div className="ml-auto inline-flex max-w-[120px] flex-col items-end">
                      <span className="line-clamp-1 text-foreground">{col.title}</span>
                      <span className="text-[10px] normal-case tracking-normal text-muted-foreground">
                        / {col.points} pts
                      </span>
                    </div>
                  </TableHead>
                ))}
                <TableHead scope="col" className="text-right">
                  Avg.
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => {
                const cells = columns.map((col) => ({
                  col,
                  g: cellGrade(s.id, col.id),
                }));
                const earned = cells.reduce((a, x) => a + (x.g?.scorePoints ?? 0), 0);
                const max = cells.reduce(
                  (a, x) => a + (x.g?.maxPoints ?? x.col.points),
                  0,
                ) || 1;
                const pct = earned / max;
                return (
                  <TableRow key={s.id}>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 whitespace-nowrap bg-card p-3 align-middle text-left font-normal"
                    >
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          Roll {s.rollNumber}
                        </p>
                      </div>
                    </th>
                    {cells.map(({ col, g }) => {
                      const key = `${s.id}-${col.id}` as CellKey;
                      const isEditing = editingKey === key;
                      if (isEditing) {
                        return (
                          <TableCell key={col.id} className="p-1 text-right">
                            <input
                              ref={inputRef}
                              type="number"
                              inputMode="numeric"
                              value={draft}
                              onChange={(e) => setDraft(e.target.value)}
                              onBlur={() => commitEdit(s.id, col.id)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  commitEdit(s.id, col.id, "row");
                                } else if (e.key === "Tab") {
                                  e.preventDefault();
                                  commitEdit(s.id, col.id, "col");
                                } else if (e.key === "Escape") {
                                  e.preventDefault();
                                  setEditingKey(null);
                                }
                              }}
                              className="h-7 w-16 rounded-md border border-teal-deep bg-background px-1.5 text-right text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              aria-label={`${s.name} — ${col.title}`}
                              max={col.points}
                              min={0}
                            />
                          </TableCell>
                        );
                      }
                      const pctCell = g ? (g.scorePoints ?? 0) / g.maxPoints : 0;
                      return (
                        <TableCell key={col.id} className="text-right">
                          <button
                            onClick={() => startEdit(s.id, col.id)}
                            className={cn(
                              "inline-flex h-7 min-w-[58px] items-center justify-end gap-1 rounded-md px-1.5 text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              g == null && "text-muted-foreground hover:bg-muted",
                              g != null && pctCell >= 0.85 && "bg-sage/15 text-sage-deep hover:bg-sage/25",
                              g != null && pctCell >= 0.6 && pctCell < 0.85 && "text-foreground hover:bg-muted",
                              g != null && pctCell < 0.6 && "bg-rose/10 text-rose-deep hover:bg-rose/15",
                            )}
                            aria-label={
                              g
                                ? `${g.scorePoints} of ${g.maxPoints} — click to edit`
                                : `No grade — click to add for ${col.title}`
                            }
                          >
                            {g ? (
                              <>
                                <span className="font-medium">{g.scorePoints}</span>
                                <span className="text-muted-foreground">/{g.maxPoints}</span>
                              </>
                            ) : (
                              <Pencil className="h-3 w-3" aria-hidden />
                            )}
                          </button>
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-right">
                      <Badge
                        variant={pct >= 0.85 ? "sage" : pct >= 0.6 ? "muted" : "rose"}
                        className="tabular-nums"
                      >
                        {Math.round(pct * 100)}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <GradebookNewEntrySheet
        open={newEntryOpen}
        onOpenChange={setNewEntryOpen}
        defaultSectionId={sectionId}
      />
    </div>
  );
}
