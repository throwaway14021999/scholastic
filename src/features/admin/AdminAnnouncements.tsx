import { useCallback, useEffect, useState } from "react";
import { format } from "date-fns";
import { Pencil, Pin, Plus, Trash } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { store } from "@/mock/seed";
import { listAnnouncements, deleteAnnouncement } from "@/mock/announcements";
import type { Announcement } from "@/mock/types";
import { AnnouncementComposer } from "./AnnouncementComposer";
import { toast } from "@/components/ui/toaster";

export default function AdminAnnouncements() {
  const [list, setList] = useState<Announcement[] | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);

  const refresh = useCallback(() => {
    listAnnouncements().then(setList);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const pinned = (list ?? []).filter((a) => a.pinned);
  const recent = (list ?? []).filter((a) => !a.pinned);

  const openCompose = (a: Announcement | null = null) => {
    setEditing(a);
    setComposerOpen(true);
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this announcement?")) return;
    await deleteAnnouncement(id);
    toast({ title: "Deleted" });
    refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Announcements"
        title="Speak once, well"
        description="TL;DR-first. Audience targeted. Acknowledgement tracked."
        actions={
          <Button variant="teal" size="sm" onClick={() => openCompose(null)}>
            <Plus className="h-4 w-4" /> New announcement
          </Button>
        }
      />

      <Tabs defaultValue="published">
        <TabsList>
          <TabsTrigger value="published">Published · {list?.length ?? 0}</TabsTrigger>
          <TabsTrigger value="drafts">Drafts · 0</TabsTrigger>
        </TabsList>

        <TabsContent value="published" className="space-y-6">
          {pinned.length ? (
            <section className="space-y-3">
              <p className="ornament text-xs">Pinned</p>
              {pinned.map((a) => (
                <Row key={a.id} a={a} onEdit={openCompose} onDelete={onDelete} />
              ))}
            </section>
          ) : null}

          {recent.length ? (
            <section className="space-y-3">
              <p className="ornament text-xs">Recent</p>
              {recent.map((a) => (
                <Row key={a.id} a={a} onEdit={openCompose} onDelete={onDelete} />
              ))}
            </section>
          ) : (
            <EmptyState
              title="No announcements yet"
              description="Write one — the school will read it."
              action={
                <Button variant="teal" size="sm" onClick={() => openCompose(null)}>
                  <Plus className="h-4 w-4" /> New announcement
                </Button>
              }
            />
          )}
        </TabsContent>

        <TabsContent value="drafts">
          <EmptyState title="No drafts" />
        </TabsContent>
      </Tabs>

      <AnnouncementComposer
        open={composerOpen}
        onOpenChange={setComposerOpen}
        editing={editing}
        onSaved={refresh}
        onDeleted={refresh}
      />
    </div>
  );
}

function Row({
  a,
  onEdit,
  onDelete,
}: {
  a: Announcement;
  onEdit: (a: Announcement) => void;
  onDelete: (id: string) => void;
}) {
  const author = store.admins.find((x) => x.id === a.authorId);
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-display text-lg tracking-tight">{a.title}</p>
              {a.pinned ? (
                <Badge variant="amber">
                  <Pin className="h-3 w-3" /> pinned
                </Badge>
              ) : null}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              by {author?.name} · {format(new Date(a.publishedAt), "EEE, MMM d HH:mm")} ·{" "}
              {(a.audience.roles ?? a.audience.sectionIds ?? ["school-wide"]).join(", ")}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onEdit(a)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDelete(a.id)}>
              <Trash className="h-3.5 w-3.5" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{a.body}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Badge variant="sage">86% read</Badge>
          <Badge variant="muted">312 acknowledged</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
