import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUp, ChevronRight, Download, Search, UserPlus } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { store, sectionById } from "@/mock/seed";
import { cn, initials } from "@/lib/utils";

type SortKey = "name" | "section" | "roll" | "joined";
type SortDir = "asc" | "desc";

export default function AdminStudents() {
  const [query, setQuery] = useState("");
  const [grade, setGrade] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const rows = useMemo(() => {
    let list = store.students;
    if (grade !== "all") list = list.filter((s) => s.gradeLevel === grade);
    const q = query.toLowerCase().trim();
    if (q) list = list.filter((s) => s.name.toLowerCase().includes(q));

    // Sort
    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "section") {
        cmp = (sectionById(a.sectionId)?.name ?? "").localeCompare(
          sectionById(b.sectionId)?.name ?? "",
        );
      } else if (sortKey === "roll") cmp = a.rollNumber - b.rollNumber;
      else if (sortKey === "joined") cmp = a.joinedOn.localeCompare(b.joinedOn);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted.slice(0, 60);
  }, [query, grade, sortKey, sortDir]);

  const grades = Array.from(new Set(store.students.map((s) => s.gradeLevel)));

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow={`${store.students.length} students enrolled`}
        title="Student directory"
        description="Searchable, filterable, exportable. Each row opens the household record."
        actions={
          <>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button variant="teal" size="sm">
              <UserPlus className="h-4 w-4" /> Add student
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search by name or roll number"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search students"
                autoComplete="off"
              />
            </div>
            <Select value={grade} onValueChange={setGrade}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All grades</SelectItem>
                {grades.map((g) => (
                  <SelectItem key={g} value={g}>
                    Grade {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="ml-auto text-xs text-muted-foreground">
              {rows.length} shown
            </span>
          </div>

          {rows.length === 0 ? (
            <EmptyState
              title="No students match"
              description={`Try clearing the search ${grade !== "all" ? "or grade filter" : ""}.`}
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setQuery("");
                    setGrade("all");
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <SortableHeader
                    label="Student"
                    field="name"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                  <SortableHeader
                    label="Section"
                    field="section"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                  <SortableHeader
                    label="Roll"
                    field="roll"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                  />
                  <TableHead scope="col">Accommodations</TableHead>
                  <SortableHeader
                    label="Joined"
                    field="joined"
                    activeKey={sortKey}
                    dir={sortDir}
                    onToggle={toggleSort}
                    className="text-right"
                  />
                  <TableHead scope="col" className="w-8" aria-label="Open record" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s) => {
                  const section = sectionById(s.sectionId);
                  return (
                    <TableRow key={s.id} className="cursor-pointer">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback
                              className="text-[10px]"
                              style={{ backgroundColor: s.avatarColor }}
                            >
                              {initials(s.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{s.name}</p>
                            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                              {s.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="muted">{section?.name}</Badge>
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {s.rollNumber}
                      </TableCell>
                      <TableCell>
                        {s.accommodations.length ? (
                          <div className="flex flex-wrap gap-1">
                            {s.accommodations.map((acc) => (
                              <Badge key={acc} variant="teal">
                                {acc}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {s.joinedOn}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          to={`/admin/students/${s.id}`}
                          aria-label={`Open ${s.name}'s record`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SortableHeader({
  label,
  field,
  activeKey,
  dir,
  onToggle,
  className,
}: {
  label: string;
  field: SortKey;
  activeKey: SortKey;
  dir: SortDir;
  onToggle: (k: SortKey) => void;
  className?: string;
}) {
  const isActive = activeKey === field;
  return (
    <TableHead
      scope="col"
      aria-sort={isActive ? (dir === "asc" ? "ascending" : "descending") : "none"}
      className={className}
    >
      <button
        onClick={() => onToggle(field)}
        className={cn(
          "inline-flex items-center gap-1 rounded-sm py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {label}
        {isActive ? (
          dir === "asc" ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          )
        ) : (
          <span aria-hidden className="h-3 w-3" />
        )}
      </button>
    </TableHead>
  );
}
