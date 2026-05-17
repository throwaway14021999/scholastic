import { useState } from "react";
import { BookOpen } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { RequiredMark } from "@/components/ui/required-mark";
import { store } from "@/mock/seed";
import { createCourse } from "@/mock/courses";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (id: string) => void;
}

export function CreateCourseDialog({ open, onOpenChange, onCreated }: Props) {
  const me = useCurrentUser();
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState(store.subjects[0]!.id);
  const [description, setDescription] = useState("");
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const valid = title.trim().length >= 3 && sectionIds.length > 0;
  const subject = store.subjects.find((s) => s.id === subjectId);

  const toggleSection = (id: string) =>
    setSectionIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const close = () => {
    onOpenChange(false);
    setTitle("");
    setDescription("");
    setSectionIds([]);
  };

  const onSave = async () => {
    if (!valid) return;
    setSaving(true);
    try {
      const c = await createCourse({
        title,
        subjectId,
        teacherId: me.id,
        sectionIds,
        description: description || `A semester course in ${subject?.name}.`,
        coverColor: subject?.color ?? "hsl(178 60% 30%)",
      });
      toast({ title: "Course created", description: c.title });
      onCreated?.(c.id);
      close();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (!o ? close() : onOpenChange(o))}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> New course
          </DialogTitle>
          <DialogDescription>
            Starts empty. Add modules and lessons once it's created.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="c-title">
              Title <RequiredMark />
            </Label>
            <Input
              id="c-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              aria-required="true"
              placeholder="e.g. Algebra Foundations"
              autoFocus
            />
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

          <div className="space-y-1.5">
            <Label htmlFor="c-desc">Description</Label>
            <textarea
              id="c-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A short pitch — what students will leave knowing."
              className="min-h-[80px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label>Publish to sections</Label>
            <div className="flex flex-wrap gap-1.5">
              {store.sections.map((s) => (
                <label
                  key={s.id}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs",
                    sectionIds.includes(s.id)
                      ? "border-teal-deep bg-teal-deep/10"
                      : "border-border bg-card",
                  )}
                >
                  <Checkbox
                    checked={sectionIds.includes(s.id)}
                    onCheckedChange={() => toggleSection(s.id)}
                  />
                  {s.name}
                </label>
              ))}
            </div>
            {sectionIds.length === 0 ? (
              <p className="text-[11px] text-amber-deep">Pick at least one section.</p>
            ) : null}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button variant="teal" onClick={onSave} disabled={!valid || saving}>
            {saving ? "Creating…" : "Create course"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
