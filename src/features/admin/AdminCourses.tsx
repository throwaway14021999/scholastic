import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronRight, Plus, Search } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { store, sectionById, subjectById, teacherById, studentsInSection } from "@/mock/seed";
import { initials } from "@/lib/utils";

export default function AdminCourses() {
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return store.courses
      .filter((c) => {
        if (subjectFilter !== "all" && c.subjectId !== subjectFilter) return false;
        if (q && !c.title.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((c) => {
        const enrolled = c.sectionIds.reduce(
          (n, sid) => n + studentsInSection(sid).length,
          0,
        );
        return { course: c, enrolled };
      });
  }, [query, subjectFilter]);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Academics · catalog"
        title="School courses"
        description="The whole catalog. Click into any course for performance, enrollment, and content."
        actions={
          <Button variant="teal" size="sm">
            <Plus className="h-4 w-4" /> New course
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search title or teacher"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search courses"
              />
            </div>
            <Select value={subjectFilter} onValueChange={setSubjectFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All subjects</SelectItem>
                {store.subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="ml-auto text-xs text-muted-foreground">
              {rows.length} course{rows.length === 1 ? "" : "s"}
            </span>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Course</TableHead>
                <TableHead scope="col" className="hidden sm:table-cell">Subject</TableHead>
                <TableHead scope="col" className="hidden md:table-cell">Teacher</TableHead>
                <TableHead scope="col" className="hidden md:table-cell">Sections</TableHead>
                <TableHead scope="col" className="text-right">Enrolled</TableHead>
                <TableHead scope="col" className="hidden lg:table-cell text-right">
                  Lessons
                </TableHead>
                <TableHead className="w-8" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ course: c, enrolled }) => {
                const subject = subjectById(c.subjectId);
                const teacher = teacherById(c.teacherId);
                return (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="grid h-8 w-8 place-items-center rounded-md text-white"
                          style={{ background: subject?.color }}
                        >
                          <BookOpen className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-sm font-medium">{c.title}</p>
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground sm:hidden">
                            {subject?.code} · {teacher?.name?.split(" ").pop()}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="muted">{subject?.code}</Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback
                            className="text-[10px]"
                            style={{ backgroundColor: teacher?.avatarColor }}
                          >
                            {initials(teacher?.name ?? "T")}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{teacher?.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {c.sectionIds.slice(0, 3).map((sid) => (
                          <Badge key={sid} variant="muted">
                            {sectionById(sid)?.name}
                          </Badge>
                        ))}
                        {c.sectionIds.length > 3 ? (
                          <Badge variant="muted">+{c.sectionIds.length - 3}</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{enrolled}</TableCell>
                    <TableCell className="hidden lg:table-cell text-right tabular-nums">
                      {c.lessonsCount}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" asChild>
                        <Link
                          to={`/admin/courses/${c.id}`}
                          aria-label={`Open ${c.title}`}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
