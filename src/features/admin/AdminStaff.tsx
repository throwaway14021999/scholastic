import { useMemo, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store, subjectById } from "@/mock/seed";
import { initials } from "@/lib/utils";

export default function AdminStaff() {
  const [q, setQ] = useState("");

  const teachers = useMemo(
    () =>
      store.teachers.filter((t) => t.name.toLowerCase().includes(q.toLowerCase())),
    [q],
  );
  const ops = useMemo(
    () =>
      store.staff.filter((s) => s.name.toLowerCase().includes(q.toLowerCase())),
    [q],
  );

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Staff & teachers"
        title="The whole faculty roster"
        description="Open a card to see classes, free periods, and substitute history."
        actions={
          <Button variant="teal" size="sm">
            <UserPlus className="h-4 w-4" /> Add staff
          </Button>
        }
      />

      <Tabs defaultValue="teachers">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="teachers">Teachers · {store.teachers.length}</TabsTrigger>
            <TabsTrigger value="ops">Operations · {store.staff.length}</TabsTrigger>
          </TabsList>
          <div className="relative w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search staff"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search staff"
            />
          </div>
        </div>

        <TabsContent value="teachers" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {teachers.map((t) => (
            <Card key={t.id}>
              <CardContent className="flex items-start gap-3 p-4">
                <Avatar>
                  <AvatarFallback style={{ backgroundColor: t.avatarColor }}>
                    {initials(t.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.email}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.subjectIds.slice(0, 3).map((sid) => (
                      <Badge key={sid} variant="muted">
                        {subjectById(sid)?.code}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="ops" className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {ops.map((s) => (
            <Card key={s.id}>
              <CardContent className="flex items-start gap-3 p-4">
                <Avatar>
                  <AvatarFallback style={{ backgroundColor: s.avatarColor }}>
                    {initials(s.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.title}</p>
                  <Badge variant="muted" className="mt-2">{s.department}</Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
