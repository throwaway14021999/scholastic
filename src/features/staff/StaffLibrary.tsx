import { useState } from "react";
import { format } from "date-fns";
import { BookPlus, BookOpen, Search } from "lucide-react";
import { LibraryIssueDialog } from "./LibraryIssueDialog";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store, studentById } from "@/mock/seed";

export default function StaffLibrary() {
  const [query, setQuery] = useState("");
  const [issueOpen, setIssueOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  void refreshKey;
  const items = store.library.filter(
    (b) =>
      b.title.toLowerCase().includes(query.toLowerCase()) ||
      b.author.toLowerCase().includes(query.toLowerCase()),
  );
  const overdue = store.loans.filter((l) => !l.returnedOn && new Date(l.dueOn) < new Date());
  const active = store.loans.filter((l) => !l.returnedOn);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Library"
        title="Catalog & circulation"
        description="Issue and return on the tablet, ISBN-aware search, reminders queued automatically."
        actions={
          <Button variant="teal" size="sm" onClick={() => setIssueOpen(true)}>
            <BookPlus className="h-4 w-4" /> Issue a book
          </Button>
        }
      />

      <Tabs defaultValue="catalog">
        <TabsList>
          <TabsTrigger value="catalog">Catalog</TabsTrigger>
          <TabsTrigger value="active">Active loans · {active.length}</TabsTrigger>
          <TabsTrigger value="overdue">Overdue · {overdue.length}</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog">
          <Card>
            <CardContent className="space-y-3 p-4">
              <div className="relative max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" placeholder="Search title, author, ISBN" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search catalog" />
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Available</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-muted-foreground" />
                          {b.title}
                        </div>
                      </TableCell>
                      <TableCell>{b.author}</TableCell>
                      <TableCell><Badge variant="muted">{b.category}</Badge></TableCell>
                      <TableCell className="text-right">
                        <Badge variant={b.copiesAvailable === 0 ? "rose" : b.copiesAvailable < 2 ? "amber" : "sage"}>
                          {b.copiesAvailable} / {b.copiesTotal}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active">
          <LoansTable loans={active} />
        </TabsContent>
        <TabsContent value="overdue">
          <LoansTable loans={overdue} overdue />
        </TabsContent>
      </Tabs>

      <LibraryIssueDialog
        open={issueOpen}
        onOpenChange={setIssueOpen}
        onIssued={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}

function LoansTable({ loans, overdue = false }: { loans: typeof store.loans; overdue?: boolean }) {
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Borrower</TableHead>
              <TableHead>Loaned on</TableHead>
              <TableHead>Due on</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loans.map((l) => {
              const item = store.library.find((b) => b.id === l.itemId);
              const borrower = studentById(l.borrowerId);
              return (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{item?.title}</TableCell>
                  <TableCell>{borrower?.name ?? "—"}</TableCell>
                  <TableCell>{format(new Date(l.loanedOn), "MMM d")}</TableCell>
                  <TableCell>
                    {overdue ? (
                      <Badge variant="rose">{format(new Date(l.dueOn), "MMM d")}</Badge>
                    ) : (
                      format(new Date(l.dueOn), "MMM d")
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">Return</Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
