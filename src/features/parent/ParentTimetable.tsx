import { useEffect, useMemo, useState } from "react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WeeklyTimetable } from "@/components/timetable/WeeklyTimetable";
import { listSessionsForSection } from "@/mock/timetable";
import { store, sectionById } from "@/mock/seed";
import type { ClassSession } from "@/mock/types";

export default function ParentTimetable() {
  const kids = useMemo(() => [store.students[2]!, store.students[57]!], []);
  const [byKid, setByKid] = useState<Record<string, ClassSession[]>>({});

  useEffect(() => {
    Promise.all(kids.map((k) => listSessionsForSection(k.sectionId).then((s) => [k.id, s] as const))).then(
      (entries) => setByKid(Object.fromEntries(entries)),
    );
  }, [kids]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Timetable"
        title="Your kids' weeks"
        description="Plan dinners, pickups, and homework around the rhythm of their school day."
      />

      <Tabs defaultValue={kids[0]!.id}>
        <TabsList>
          {kids.map((k) => (
            <TabsTrigger key={k.id} value={k.id}>
              {k.name.split(" ")[0]} · {sectionById(k.sectionId)?.name}
            </TabsTrigger>
          ))}
        </TabsList>
        {kids.map((k) => (
          <TabsContent key={k.id} value={k.id}>
            <Card>
              <CardContent className="p-3 sm:p-5">
                <WeeklyTimetable sessions={byKid[k.id] ?? []} cellMode="subject" />
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
