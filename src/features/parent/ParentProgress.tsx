import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store } from "@/mock/seed";

export default function ParentProgress() {
  const kids = [store.students[2]!, store.students[57]!];

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Progress"
        title="How they're really doing"
        description="Weekly digest, not a firehose. Context — not just numbers."
      />

      <Tabs defaultValue={kids[0]!.id}>
        <TabsList>
          {kids.map((k) => (
            <TabsTrigger key={k.id} value={k.id}>
              {k.name.split(" ")[0]}
            </TabsTrigger>
          ))}
        </TabsList>
        {kids.map((kid) => {
          const chart = store.subjects.slice(0, 6).map((subj) => ({
            subject: subj.code,
            you: 65 + ((kid.id.length * 7 + subj.id.length * 11) % 30),
            classAvg: 70 + ((subj.id.length * 5) % 20),
          }));
          return (
            <TabsContent key={kid.id} value={kid.id} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Term average" value="B+" trend={{ value: "+1 grade", tone: "sage" }} />
                <StatCard label="Attendance" value="96%" trend={{ value: "1 late this term", tone: "amber" }} />
                <StatCard label="On-time work" value="94%" hint="3 late out of 48" />
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>{kid.name} vs. class</CardTitle>
                  <CardDescription>
                    Side-by-side, by subject. We show class context so you can see where the whole class needs a hand.
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chart} barGap={4}>
                      <CartesianGrid strokeDasharray="2 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis dataKey="subject" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                      <ChartTooltip
                        contentStyle={{
                          background: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="you" fill="hsl(var(--teal-deep))" radius={[4, 4, 0, 0]} name={kid.name.split(" ")[0]} />
                      <Bar dataKey="classAvg" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} name="Class avg." />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>This week's notes from teachers</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Note teacher="Ms. Menon · Math" body="Sana asked an excellent question about extraneous roots — keep that curiosity!" tone="sage" />
                  <Note teacher="Mr. Adeyemi · English" body="Reading reflection due Friday — Sana has started but not submitted." tone="amber" />
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

function Note({ teacher, body, tone }: { teacher: string; body: string; tone: "sage" | "amber" }) {
  return (
    <div className="rounded-md border border-border/70 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{teacher}</p>
        <Badge variant={tone}>{tone === "sage" ? "praise" : "nudge"}</Badge>
      </div>
      <p className="mt-1 text-sm">{body}</p>
    </div>
  );
}
