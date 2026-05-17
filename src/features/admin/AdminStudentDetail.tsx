import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { format } from "date-fns";
import {
  ArrowLeft,
  CalendarCheck2,
  Heart,
  Mail,
  Phone,
  Receipt,
  ScrollText,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { GiveKudoDialog } from "@/features/recognition/GiveKudoDialog";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StatCard } from "@/components/ui/stat-card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/ui/empty-state";
import { store, sectionById, subjectById } from "@/mock/seed";
import { cn, formatCurrency, initials } from "@/lib/utils";

export default function AdminStudentDetail() {
  const { studentId } = useParams<{ studentId: string }>();
  const [kudoOpen, setKudoOpen] = useState(false);
  const student = useMemo(
    () => store.students.find((s) => s.id === studentId),
    [studentId],
  );

  const academic = useMemo(() => {
    if (!student) return null;
    const grades = store.grades.filter((g) => g.studentId === student.id);
    const earned = grades.reduce((s, g) => s + g.scorePoints, 0);
    const max = grades.reduce((s, g) => s + g.maxPoints, 0) || 1;
    const present = store.attendance.filter((a) => a.studentId === student.id && a.status === "present").length;
    const total = store.attendance.filter((a) => a.studentId === student.id).length || 1;
    const fee = store.fees.find((f) => f.studentId === student.id);
    return { gradePct: earned / max, presence: present / total, fee };
  }, [student]);

  if (!student || !academic) {
    return (
      <div className="space-y-6">
        <Button variant="outline" asChild>
          <Link to="/admin/students">
            <ArrowLeft className="h-4 w-4" /> Back to directory
          </Link>
        </Button>
        <EmptyState
          icon={<ShieldAlert className="h-4 w-4" />}
          title="Student not found"
          description="The roll number or ID didn't match an active record."
        />
      </div>
    );
  }

  const section = sectionById(student.sectionId);
  const guardians = store.guardians.filter((g) => student.guardianIds.includes(g.id));
  const siblings = store.students.filter(
    (s) =>
      s.id !== student.id &&
      s.guardianIds.some((g) => student.guardianIds.includes(g)),
  );
  const grades = store.grades.filter((g) => g.studentId === student.id).slice(0, 8);
  const loans = store.loans.filter((l) => l.borrowerId === student.id);

  return (
    <div className="space-y-8">
      <Breadcrumb
        items={[
          { label: "Admin", to: "/admin" },
          { label: "Students", to: "/admin/students" },
          { label: student.name },
        ]}
      />

      <header className="flex flex-col gap-4 border-b border-border/70 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback
              className="text-lg"
              style={{ backgroundColor: student.avatarColor }}
            >
              {initials(student.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="ornament text-xs">
              Roll {student.rollNumber} · joined {student.joinedOn}
            </p>
            <h1 className="font-display text-3xl tracking-tight md:text-4xl">
              {student.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Grade {student.gradeLevel} · {section?.name} · {student.email}
            </p>
            {student.accommodations.length ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {student.accommodations.map((a) => (
                  <Badge key={a} variant="teal">
                    <ShieldAlert className="h-3 w-3" /> {a}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={() => setKudoOpen(true)}>
            <Heart className="h-3.5 w-3.5 text-rose-deep" /> Give kudos
          </Button>
          <Button variant="outline" size="sm">
            <Mail className="h-3.5 w-3.5" /> Email
          </Button>
          <Button variant="outline" size="sm">
            <Phone className="h-3.5 w-3.5" /> Call household
          </Button>
          <Button variant="teal" size="sm">
            <ScrollText className="h-3.5 w-3.5" /> Open full record
          </Button>
        </div>
      </header>

      <GiveKudoDialog open={kudoOpen} onOpenChange={setKudoOpen} recipientId={student.id} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Term average"
          value={`${Math.round(academic.gradePct * 100)}%`}
          trend={{ value: "+2 vs last term", tone: "sage" }}
        />
        <StatCard
          label="Attendance — term"
          value={`${Math.round(academic.presence * 100)}%`}
          icon={<CalendarCheck2 className="h-4 w-4" />}
          trend={{
            value:
              academic.presence > 0.95
                ? "healthy"
                : academic.presence > 0.9
                ? "watch"
                : "at-risk",
            tone:
              academic.presence > 0.95 ? "sage" : academic.presence > 0.9 ? "amber" : "rose",
          }}
        />
        <StatCard
          label="Fees — Term 1"
          value={academic.fee ? formatCurrency(academic.fee.totalAmount) : "—"}
          icon={<Receipt className="h-4 w-4" />}
          trend={
            academic.fee
              ? {
                  value: academic.fee.status,
                  tone:
                    academic.fee.status === "paid"
                      ? "sage"
                      : academic.fee.status === "overdue"
                      ? "rose"
                      : "amber",
                }
              : undefined
          }
        />
        <StatCard label="Library loans" value={loans.length} hint={`${loans.filter((l) => !l.returnedOn).length} active`} />
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="academic">Academic</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="household">Household</TabsTrigger>
          <TabsTrigger value="notes">Notes & accommodations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Recent grades</CardTitle>
              <CardDescription>Last 5 graded items</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {grades.slice(0, 5).map((g) => {
                const subj = subjectById(g.subjectId);
                const pct = g.scorePoints / g.maxPoints;
                return (
                  <div key={`${g.studentId}-${g.assignmentId ?? g.quizId ?? Math.random()}`} className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="h-2 w-2 rounded-full"
                      style={{ background: subj?.color }}
                    />
                    <span className="flex-1 truncate text-sm">{subj?.name}</span>
                    <span className="font-mono tabular-nums text-xs text-muted-foreground">
                      {g.scorePoints}/{g.maxPoints}
                    </span>
                    <Badge variant={pct >= 0.85 ? "sage" : pct >= 0.6 ? "muted" : "rose"}>
                      {Math.round(pct * 100)}%
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle as="h2">Attention items</CardTitle>
              <CardDescription>Picked up automatically across systems</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {academic.presence < 0.92 ? (
                <Attention
                  tone="amber"
                  title="Attendance trending down"
                  body="Three late marks in the past two weeks. Counselor touch-point suggested."
                />
              ) : null}
              {academic.fee?.status === "overdue" ? (
                <Attention
                  tone="rose"
                  title="Fee overdue"
                  body={`${formatCurrency(academic.fee.totalAmount)} — last reminder sent two days ago.`}
                />
              ) : null}
              <Attention
                tone="sage"
                title="Improving in Mathematics"
                body="Quiz scores up 12 points over last three weeks. Worth recognizing."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="academic">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Subject performance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {store.subjects.slice(0, 6).map((subj) => {
                const subs = grades.filter((g) => g.subjectId === subj.id);
                const earned = subs.reduce((s, g) => s + g.scorePoints, 0);
                const max = subs.reduce((s, g) => s + g.maxPoints, 0) || 1;
                const pct = earned / max;
                return (
                  <div key={subj.id} className="grid grid-cols-[120px_1fr_60px] items-center gap-3 text-sm">
                    <span>{subj.name}</span>
                    <Progress value={pct * 100} />
                    <Badge variant={pct > 0.85 ? "sage" : pct > 0.6 ? "muted" : "rose"}>
                      {Math.round(pct * 100)}%
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Attendance log</CardTitle>
              <CardDescription>Last 10 marks</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Session</TableHead>
                    <TableHead>When</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {store.attendance
                    .filter((a) => a.studentId === student.id)
                    .slice(0, 10)
                    .map((a) => {
                      const session = store.classSessions.find((s) => s.id === a.classSessionId);
                      const subj = session ? subjectById(session.subjectId) : undefined;
                      return (
                        <TableRow key={`${a.studentId}-${a.classSessionId}`}>
                          <TableCell className="font-medium">{subj?.name}</TableCell>
                          <TableCell>
                            {session ? format(new Date(session.start), "MMM d, HH:mm") : "—"}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant={
                                a.status === "present"
                                  ? "sage"
                                  : a.status === "late"
                                  ? "amber"
                                  : a.status === "absent"
                                  ? "rose"
                                  : "muted"
                              }
                            >
                              {a.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="household">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Family record</CardTitle>
              <CardDescription>Guardians and siblings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="ornament text-xs">Guardians</p>
                <div className="mt-2 space-y-2">
                  {guardians.map((g) => (
                    <div key={g.id} className="flex items-center gap-3 rounded-md border border-border/70 p-3">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback style={{ backgroundColor: g.avatarColor }}>
                          {initials(g.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{g.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {g.email} · {g.phone} · {g.preferredLanguage}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Mail className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <p className="ornament text-xs">Siblings in school</p>
                {siblings.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">No siblings on roll.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {siblings.map((s) => (
                      <Link
                        key={s.id}
                        to={`/admin/students/${s.id}`}
                        className="flex items-center gap-3 rounded-md border border-border/70 p-3 transition hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Avatar className="h-8 w-8">
                          <AvatarFallback
                            className="text-[10px]"
                            style={{ backgroundColor: s.avatarColor }}
                          >
                            {initials(s.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="flex-1 text-sm">{s.name}</span>
                        <Badge variant="muted">{sectionById(s.sectionId)?.name}</Badge>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Accommodations & notes</CardTitle>
              <CardDescription>
                Accommodations sync automatically into quizzes and exam scheduling.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {student.accommodations.length === 0 ? (
                <p className="text-sm text-muted-foreground">No accommodations on file.</p>
              ) : (
                <div className="space-y-2">
                  {student.accommodations.map((a) => (
                    <div key={a} className="flex items-center gap-2 rounded-md border border-teal/30 bg-teal/5 p-3">
                      <Sparkles className="h-4 w-4 text-teal-deep" />
                      <span className="text-sm">{a}</span>
                    </div>
                  ))}
                </div>
              )}
              <Separator />
              <div className="space-y-2">
                <p className="ornament text-xs">Recent teacher notes</p>
                <NoteItem
                  author="Ms. Aishwarya · MATH"
                  date="3 days ago"
                  body="Excellent question in class about extraneous roots. Encouraged to keep that curiosity."
                />
                <NoteItem
                  author="Mr. Adeyemi · ENGL"
                  date="last week"
                  body="Reading reflection submission was 6 hours late but high quality. Discussed time management."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Attention({ tone, title, body }: { tone: "amber" | "sage" | "rose"; title: string; body: string }) {
  return (
    <div
      className={cn(
        "rounded-md border p-3",
        tone === "amber" && "border-amber/30 bg-amber/5",
        tone === "sage" && "border-sage/30 bg-sage/5",
        tone === "rose" && "border-rose/30 bg-rose/5",
      )}
    >
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{body}</p>
    </div>
  );
}

function NoteItem({ author, date, body }: { author: string; date: string; body: string }) {
  return (
    <div className="rounded-md border border-border/70 p-3">
      <div className="flex items-baseline justify-between">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{author}</p>
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{date}</span>
      </div>
      <p className="mt-1 text-sm">{body}</p>
    </div>
  );
}
