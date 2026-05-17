import { useState } from "react";
import { format } from "date-fns";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { RequiredMark } from "@/components/ui/required-mark";
import { store } from "@/mock/seed";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

type EntryKind = "assignment" | "quiz" | "project" | "participation";

const KIND_LABEL: Record<EntryKind, string> = {
  assignment: "Assignment",
  quiz: "Quiz",
  project: "Project",
  participation: "Participation",
};

const CATEGORY_WEIGHTS: Record<EntryKind, number> = {
  assignment: 40,
  quiz: 25,
  project: 25,
  participation: 10,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultSectionId?: string;
}

export function GradebookNewEntrySheet({ open, onOpenChange, defaultSectionId }: Props) {
  const [kind, setKind] = useState<EntryKind>("assignment");
  const [title, setTitle] = useState("");
  const [points, setPoints] = useState(25);
  const [sectionId, setSectionId] = useState(defaultSectionId ?? store.sections[0]!.id);
  const [subjectId, setSubjectId] = useState(store.subjects[0]!.id);
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 7 * 86_400_000), "yyyy-MM-dd"));
  const [useRubric, setUseRubric] = useState(true);
  const [publishNow, setPublishNow] = useState(true);

  const valid = title.trim().length >= 3 && points > 0;

  const onSave = () => {
    if (!valid) return;
    toast({
      title: "Entry created",
      description: `${KIND_LABEL[kind]} "${title.trim()}" · ${points} pts · ${publishNow ? "published" : "saved as draft"}`,
    });
    onOpenChange(false);
    // reset
    setTitle("");
    setPoints(25);
    setUseRubric(true);
    setPublishNow(true);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>New gradebook entry</SheetTitle>
          <SheetDescription>
            Creates a column in the gradebook and, if published, an assignment your students will see.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          <div>
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Type</Label>
            <div className="mt-1.5 grid grid-cols-4 gap-1">
              {(Object.keys(KIND_LABEL) as EntryKind[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  aria-pressed={kind === k}
                  className={cn(
                    "rounded-md border px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    kind === k
                      ? "border-teal-deep bg-teal-deep text-white"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {KIND_LABEL[k]}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Category weight: <span className="font-mono">{CATEGORY_WEIGHTS[kind]}%</span> of term grade
            </p>
          </div>

          <Separator />

          <div className="space-y-1.5">
            <Label htmlFor="title">
              Title <RequiredMark />
            </Label>
            <Input
              id="title"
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
              <Label htmlFor="points">Points</Label>
              <Input
                id="points"
                type="number"
                inputMode="numeric"
                min={1}
                max={200}
                value={points}
                onChange={(e) => setPoints(Number(e.target.value) || 0)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="due">Due date</Label>
              <Input
                id="due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Section</Label>
              <Select value={sectionId} onValueChange={setSectionId}>
                <SelectTrigger>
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
            </div>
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
          </div>

          <Separator />

          <div className="space-y-3">
            <Row
              label="Attach rubric (4 criteria)"
              hint="Re-uses your standard rubric template — editable per entry."
            >
              <Checkbox
                checked={useRubric}
                onCheckedChange={(c) => setUseRubric(!!c)}
                aria-label="Attach rubric"
              />
            </Row>
            <Row
              label="Publish to students now"
              hint="Off saves as a private draft."
            >
              <Checkbox
                checked={publishNow}
                onCheckedChange={(c) => setPublishNow(!!c)}
                aria-label="Publish now"
              />
            </Row>
          </div>

          <Separator />

          <div className="rounded-md border border-border/70 bg-muted/50 p-3 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Preview</p>
            <p className="mt-1">
              <Badge variant="muted" className="mr-1">{KIND_LABEL[kind]}</Badge>
              <span className="font-medium text-foreground">{title || "Untitled"}</span> · {points} pts ·
              due {format(new Date(dueDate), "EEE MMM d")} · {store.sections.find((s) => s.id === sectionId)?.name}
            </p>
          </div>
        </div>

        <SheetFooter className="mt-6 gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="teal" onClick={onSave} disabled={!valid}>
            Create entry
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label className="text-sm">{label}</Label>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}
