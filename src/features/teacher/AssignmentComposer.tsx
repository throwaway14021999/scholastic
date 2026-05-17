import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar, FileText, ListChecks, PaperclipIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RequiredMark } from "@/components/ui/required-mark";
import { store, courseById } from "@/mock/seed";
import {
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from "@/mock/assignments";
import type { Assignment } from "@/mock/types";
import { toast } from "@/components/ui/toaster";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: Assignment | null;
  defaultCourseId?: string;
  onSaved?: () => void;
}

export function AssignmentComposer({
  open,
  onOpenChange,
  editing = null,
  defaultCourseId,
  onSaved,
}: Props) {
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState(defaultCourseId ?? store.courses[0]!.id);
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const [dueAt, setDueAt] = useState(format(new Date(Date.now() + 7 * 86_400_000), "yyyy-MM-dd'T'HH:mm"));
  const [points, setPoints] = useState(25);
  const [description, setDescription] = useState("");
  const [allowLate, setAllowLate] = useState(true);
  const [includeRubric, setIncludeRubric] = useState(true);
  const [submissionType, setSubmissionType] = useState<"any" | "file" | "text" | "photo">("any");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      setCourseId(editing.courseId);
      setSectionIds([editing.sectionId]);
      setDueAt(format(new Date(editing.dueAt), "yyyy-MM-dd'T'HH:mm"));
      setPoints(editing.points);
      setDescription(editing.description);
    } else {
      setTitle("");
      setCourseId(defaultCourseId ?? store.courses[0]!.id);
      setSectionIds([]);
      setDueAt(format(new Date(Date.now() + 7 * 86_400_000), "yyyy-MM-dd'T'HH:mm"));
      setPoints(25);
      setDescription("");
    }
  }, [editing, defaultCourseId, open]);

  const course = courseById(courseId);
  const availableSections = course?.sectionIds ?? [];

  const toggleSection = (id: string) =>
    setSectionIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const valid = title.trim().length >= 3 && sectionIds.length > 0 && points > 0;

  const onSave = async (asDraft = false) => {
    if (!valid) return;
    setSaving(true);
    try {
      if (editing) {
        await updateAssignment(editing.id, {
          title,
          courseId,
          sectionId: sectionIds[0]!,
          dueAt: new Date(dueAt).toISOString(),
          points,
          description,
        });
        toast({ title: "Updated", description: title });
      } else {
        for (const sid of sectionIds) {
          await createAssignment({
            title,
            courseId,
            sectionId: sid,
            dueAt: new Date(dueAt).toISOString(),
            points,
            description,
            status: asDraft ? "draft" : "open",
          });
        }
        toast({
          title: asDraft ? "Saved as draft" : "Published",
          description: `${title} → ${sectionIds.length} section${sectionIds.length === 1 ? "" : "s"}`,
        });
      }
      onSaved?.();
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!editing) return;
    if (!confirm("Delete this assignment? Submissions will be retained for record.")) return;
    await deleteAssignment(editing.id);
    toast({ title: "Deleted" });
    onSaved?.();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> {editing ? "Edit assignment" : "New assignment"}
          </SheetTitle>
          <SheetDescription>
            Multi-section publish. Rubric attaches automatically.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="a-title">
              Title <RequiredMark />
            </Label>
            <Input
              id="a-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Quadratic equations practice"
              autoFocus
              required
              aria-required="true"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Course</Label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {store.courses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="a-points">Points</Label>
              <Input
                id="a-points"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                value={points}
                onChange={(e) => setPoints(Number(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Publish to sections</Label>
            <div className="flex flex-wrap gap-2">
              {(availableSections.length ? availableSections : store.sections.map((s) => s.id)).map(
                (sid) => {
                  const s = store.sections.find((x) => x.id === sid)!;
                  return (
                    <label
                      key={sid}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs"
                    >
                      <Checkbox
                        checked={sectionIds.includes(sid)}
                        onCheckedChange={() => toggleSection(sid)}
                      />
                      {s.name}
                    </label>
                  );
                },
              )}
            </div>
            {sectionIds.length === 0 ? (
              <p className="text-[11px] text-amber-deep">Select at least one section.</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="a-due" className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Due
            </Label>
            <Input
              id="a-due"
              type="datetime-local"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="a-desc">Description</Label>
            <textarea
              id="a-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What students should do. Resources to use. Anything specific to this section."
              className="min-h-[120px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            />
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Submission type</Label>
              <div className="grid grid-cols-4 gap-1">
                {(["any", "file", "text", "photo"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSubmissionType(t)}
                    aria-pressed={submissionType === t}
                    className={`rounded-md border px-2 py-1.5 text-xs font-medium capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      submissionType === t
                        ? "border-teal-deep bg-teal-deep text-white"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <Row label="Attach rubric (4 criteria)">
              <Checkbox checked={includeRubric} onCheckedChange={(c) => setIncludeRubric(!!c)} />
            </Row>
            <Row label="Allow late submissions (48h, 15% penalty)">
              <Checkbox checked={allowLate} onCheckedChange={(c) => setAllowLate(!!c)} />
            </Row>
          </div>

          <Separator />

          <div className="rounded-md bg-muted/40 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Going to</p>
            <p className="mt-1">
              <Badge variant="muted" className="mr-1">
                <ListChecks className="h-3 w-3" /> {sectionIds.length} section{sectionIds.length === 1 ? "" : "s"}
              </Badge>
              <Badge variant="muted" className="mr-1">
                <PaperclipIcon className="h-3 w-3" /> {submissionType} submissions
              </Badge>
              {includeRubric ? <Badge variant="muted">rubric attached</Badge> : null}
            </p>
          </div>
        </div>

        <SheetFooter className="mt-6 flex-row justify-between gap-2">
          {editing ? (
            <Button variant="ghost" size="sm" onClick={onDelete}>
              Delete
            </Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => onSave(true)} disabled={!valid}>
              Save as draft
            </Button>
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button variant="teal" disabled={!valid || saving} onClick={() => onSave(false)}>
              {saving ? "Saving…" : editing ? "Save changes" : "Publish"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <Label className="text-sm">{label}</Label>
      {children}
    </div>
  );
}
