import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Calendar,
  Megaphone,
  PenLine,
  Pin,
  Send,
  ShieldCheck,
  Trash,
  Users,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RequiredMark } from "@/components/ui/required-mark";
import { store } from "@/mock/seed";
import type { Announcement, Persona } from "@/mock/types";
import {
  createAnnouncement,
  deleteAnnouncement,
  updateAnnouncement,
} from "@/mock/announcements";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { useCurrentUser } from "@/hooks/useCurrentUser";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing?: Announcement | null;
  onSaved?: () => void;
  onDeleted?: () => void;
}

const ROLES: { id: Persona; label: string }[] = [
  { id: "admin", label: "Admins" },
  { id: "teacher", label: "Teachers" },
  { id: "student", label: "Students" },
  { id: "parent", label: "Parents" },
  { id: "staff", label: "Ops staff" },
];

type Mode = "now" | "schedule";

export function AnnouncementComposer({
  open,
  onOpenChange,
  editing = null,
  onSaved,
  onDeleted,
}: Props) {
  const me = useCurrentUser();
  const [title, setTitle] = useState("");
  const [tldr, setTldr] = useState("");
  const [body, setBody] = useState("");
  const [roles, setRoles] = useState<Persona[]>(["parent"]);
  const [audienceMode, setAudienceMode] = useState<"all" | "roles" | "sections">("roles");
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const [pinned, setPinned] = useState(false);
  const [requireAck, setRequireAck] = useState(true);
  const [mode, setMode] = useState<Mode>("now");
  const [scheduleAt, setScheduleAt] = useState(
    format(new Date(Date.now() + 60 * 60_000), "yyyy-MM-dd'T'HH:mm"),
  );
  const [saving, setSaving] = useState(false);

  // Hydrate when editing
  useEffect(() => {
    if (editing) {
      setTitle(editing.title);
      const split = editing.body.split("\n\n");
      setTldr(split[0]?.startsWith("TL;DR:") ? split[0].replace("TL;DR:", "").trim() : "");
      setBody(split[0]?.startsWith("TL;DR:") ? split.slice(1).join("\n\n") : editing.body);
      setRoles(editing.audience.roles ?? []);
      setAudienceMode(editing.audience.roles?.length ? "roles" : editing.audience.sectionIds?.length ? "sections" : "all");
      setSectionIds(editing.audience.sectionIds ?? []);
      setPinned(!!editing.pinned);
    } else {
      setTitle("");
      setTldr("");
      setBody("");
      setRoles(["parent"]);
      setAudienceMode("roles");
      setSectionIds([]);
      setPinned(false);
      setRequireAck(true);
      setMode("now");
    }
  }, [editing, open]);

  const toggleRole = (r: Persona) =>
    setRoles((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  const toggleSection = (id: string) =>
    setSectionIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const audienceSummary = useMemo(() => {
    if (audienceMode === "all") return "Everyone in the school";
    if (audienceMode === "sections") {
      return sectionIds.length
        ? `${sectionIds.length} section${sectionIds.length === 1 ? "" : "s"}`
        : "No sections selected";
    }
    return roles.length ? roles.join(", ") : "No audience selected";
  }, [audienceMode, roles, sectionIds]);

  const audienceCount = useMemo(() => {
    if (audienceMode === "all") {
      return store.students.length + store.guardians.length + store.teachers.length + store.staff.length;
    }
    if (audienceMode === "sections") {
      return store.students.filter((s) => sectionIds.includes(s.sectionId)).length;
    }
    let n = 0;
    for (const r of roles) {
      if (r === "student") n += store.students.length;
      else if (r === "parent") n += store.guardians.length;
      else if (r === "teacher") n += store.teachers.length;
      else if (r === "staff") n += store.staff.length;
      else if (r === "admin") n += store.admins.length;
    }
    return n;
  }, [audienceMode, sectionIds, roles]);

  const valid = title.trim().length >= 4 && body.trim().length >= 10;

  const composedBody = tldr.trim() ? `TL;DR: ${tldr.trim()}\n\n${body.trim()}` : body.trim();

  const audience = useMemo(() => {
    if (audienceMode === "all") return {};
    if (audienceMode === "sections") return { sectionIds };
    return { roles };
  }, [audienceMode, sectionIds, roles]);

  const onSave = async (asDraft = false) => {
    if (!valid) return;
    setSaving(true);
    try {
      if (editing) {
        await updateAnnouncement(editing.id, {
          title,
          body: composedBody,
          audience,
          pinned,
        });
        toast({ title: "Updated", description: title });
      } else {
        await createAnnouncement({
          title,
          body: composedBody,
          authorId: me.id,
          audience,
          pinned,
          publishedAt:
            mode === "schedule" && !asDraft ? new Date(scheduleAt).toISOString() : undefined,
        });
        toast({
          title: asDraft ? "Saved as draft" : mode === "schedule" ? "Scheduled" : "Published",
          description: title,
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
    if (!confirm("Delete this announcement? This can't be undone.")) return;
    await deleteAnnouncement(editing.id);
    toast({ title: "Deleted" });
    onDeleted?.();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Megaphone className="h-4 w-4" /> {editing ? "Edit announcement" : "New announcement"}
          </SheetTitle>
          <SheetDescription>
            TL;DR first. Audience second. The rest second-and-a-half.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="compose" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="compose">
              <PenLine className="h-3.5 w-3.5" /> Compose
            </TabsTrigger>
            <TabsTrigger value="audience">
              <Users className="h-3.5 w-3.5" /> Audience
            </TabsTrigger>
            <TabsTrigger value="settings">
              <ShieldCheck className="h-3.5 w-3.5" /> Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="space-y-5 pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">
                Title <RequiredMark />
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 80))}
                placeholder="e.g. Parent–teacher conferences open booking"
                autoFocus
                required
                aria-required="true"
                aria-describedby="title-count"
              />
              <p
                id="title-count"
                className={cn(
                  "text-[11px] tabular-nums",
                  title.length >= 64 ? "text-amber-deep" : "text-muted-foreground",
                )}
              >
                {title.length}/80
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tldr" className="flex items-center gap-1.5">
                TL;DR <Badge variant="muted">parents see this first</Badge>
              </Label>
              <textarea
                id="tldr"
                value={tldr}
                onChange={(e) => setTldr(e.target.value.slice(0, 140))}
                placeholder="One sentence: what they need to do, by when. (max 140 chars)"
                className="min-h-[60px] w-full rounded-md border border-input bg-background p-3 text-sm shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
              />
              <p className="text-[11px] text-muted-foreground tabular-nums">{tldr.length}/140</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="body">Body</Label>
              <textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Context. The full story for those who want it."
                className="min-h-[180px] w-full rounded-md border border-input bg-background p-3 text-sm leading-relaxed shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
              />
            </div>

            <Separator />
            <div className="rounded-md bg-muted/40 p-3">
              <p className="ornament text-xs">Preview</p>
              <p className="mt-1 font-display text-lg tracking-tight">{title || "Untitled"}</p>
              {tldr ? <p className="mt-1 text-sm font-medium">{tldr}</p> : null}
              <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-muted-foreground">
                {body || "Body preview…"}
              </p>
            </div>
          </TabsContent>

          <TabsContent value="audience" className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Send to
              </Label>
              <div className="grid grid-cols-3 gap-1">
                {(["all", "roles", "sections"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setAudienceMode(m)}
                    aria-pressed={audienceMode === m}
                    className={cn(
                      "rounded-md border px-2 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      audienceMode === m
                        ? "border-teal-deep bg-teal-deep text-white"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {m === "all" ? "School-wide" : m === "roles" ? "By role" : "By section"}
                  </button>
                ))}
              </div>
            </div>

            {audienceMode === "roles" ? (
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Roles</Label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLES.map((r) => (
                    <label
                      key={r.id}
                      className="flex items-center gap-2 rounded-md border border-border/70 bg-card px-3 py-2 text-sm"
                    >
                      <Checkbox
                        checked={roles.includes(r.id)}
                        onCheckedChange={() => toggleRole(r.id)}
                      />
                      {r.label}
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            {audienceMode === "sections" ? (
              <div className="space-y-2">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Sections
                </Label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {store.sections.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-1.5 rounded-md border border-border/70 bg-card px-2 py-1.5 text-xs"
                    >
                      <Checkbox
                        checked={sectionIds.includes(s.id)}
                        onCheckedChange={() => toggleSection(s.id)}
                      />
                      {s.name}
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            <Separator />
            <div className="rounded-md border border-border/70 bg-card p-3 text-sm">
              <p className="ornament text-xs">Going to</p>
              <p className="mt-1 font-medium">{audienceSummary}</p>
              <p className="text-xs text-muted-foreground">
                ≈ <span className="font-mono tabular-nums">{audienceCount}</span> recipients
              </p>
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-4 pt-4">
            <SettingRow
              title="Pin to top"
              hint="Pinned announcements stay above newer items for the audience."
            >
              <label className="flex items-center gap-2">
                <Checkbox checked={pinned} onCheckedChange={(c) => setPinned(!!c)} />
                <Pin className="h-3.5 w-3.5" />
              </label>
            </SettingRow>
            <Separator />
            <SettingRow
              title="Require acknowledgment"
              hint="Parents see 'Got it' button; we track who has read it."
            >
              <Checkbox checked={requireAck} onCheckedChange={(c) => setRequireAck(!!c)} />
            </SettingRow>
            <Separator />
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                When to send
              </Label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setMode("now")}
                  aria-pressed={mode === "now"}
                  className={cn(
                    "rounded-md border px-2 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === "now"
                      ? "border-teal-deep bg-teal-deep text-white"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Send className="mr-1 inline h-3 w-3" /> Send now
                </button>
                <button
                  onClick={() => setMode("schedule")}
                  aria-pressed={mode === "schedule"}
                  className={cn(
                    "rounded-md border px-2 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    mode === "schedule"
                      ? "border-teal-deep bg-teal-deep text-white"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Calendar className="mr-1 inline h-3 w-3" /> Schedule
                </button>
              </div>
              {mode === "schedule" ? (
                <Input
                  type="datetime-local"
                  value={scheduleAt}
                  onChange={(e) => setScheduleAt(e.target.value)}
                  aria-label="Schedule date and time"
                />
              ) : null}
            </div>
          </TabsContent>
        </Tabs>

        <SheetFooter className="mt-6 flex-row justify-between gap-2 sm:flex-row sm:justify-between">
          {editing ? (
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash className="h-3.5 w-3.5" /> Delete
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
              {saving ? "Saving…" : editing ? "Save changes" : mode === "schedule" ? "Schedule" : "Publish"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function SettingRow({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Label className="text-sm">{title}</Label>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}
