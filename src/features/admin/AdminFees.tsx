import { useMemo } from "react";
import { CreditCard, FileDown, Filter } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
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
import { store, studentById } from "@/mock/seed";
import { formatCurrency } from "@/lib/utils";

export default function AdminFees() {
  const stats = useMemo(() => {
    const total = store.fees.reduce((s, f) => s + f.totalAmount, 0);
    const paid = store.fees.filter((f) => f.status === "paid").reduce((s, f) => s + f.totalAmount, 0);
    const overdue = store.fees.filter((f) => f.status === "overdue");
    return { total, paid, overdueCount: overdue.length, overdueAmount: overdue.reduce((s, f) => s + f.totalAmount, 0) };
  }, []);

  const aging = useMemo(() => {
    const buckets = [
      { label: "Due this week", count: 0, amount: 0 },
      { label: "1–14 days late", count: 0, amount: 0 },
      { label: "15–30 days late", count: 0, amount: 0 },
      { label: "30+ days late", count: 0, amount: 0 },
    ];
    for (const f of store.fees) {
      if (f.status === "paid" || f.status === "waived") continue;
      const days = Math.floor((Date.now() - new Date(f.dueDate).getTime()) / 86_400_000);
      const i = days < 0 ? 0 : days < 15 ? 1 : days < 30 ? 2 : 3;
      buckets[i]!.count++;
      buckets[i]!.amount += f.totalAmount;
    }
    return buckets;
  }, []);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Finance"
        title="Fees & finance"
        description="Collection rate, aging buckets, automated escalation ladder. Audit-trailed."
        actions={
          <>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4" /> Filters
            </Button>
            <Button variant="outline" size="sm">
              <FileDown className="h-4 w-4" /> Export
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Term 1 collected" value={formatCurrency(stats.paid)} hint={`of ${formatCurrency(stats.total)}`} />
        <StatCard label="Collection rate" value={`${Math.round((stats.paid / stats.total) * 100)}%`} trend={{ value: "+3 vs term plan", tone: "sage" }} />
        <StatCard label="Overdue invoices" value={stats.overdueCount} trend={{ value: formatCurrency(stats.overdueAmount), tone: "amber" }} />
        <StatCard label="Waivers this term" value={store.fees.filter((f) => f.status === "waived").length} hint="all audit-logged" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aging — outstanding</CardTitle>
          <CardDescription>
            The escalation ladder runs automatically: gentle reminder → WhatsApp → SMS → counter ask.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {aging.map((b) => (
            <div key={b.label} className="rounded-lg border border-border/70 bg-card p-4">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{b.label}</p>
              <p className="mt-1 font-display text-2xl tracking-tight tabular-nums">{b.count}</p>
              <p className="text-xs text-muted-foreground">{formatCurrency(b.amount)}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overdue families — needs a call</CardTitle>
          <CardDescription>Ordered by aging. Use the tone-graded reminder ladder.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {store.fees.filter((f) => f.status === "overdue").slice(0, 8).map((f) => {
                const s = studentById(f.studentId);
                return (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{s?.name}</TableCell>
                    <TableCell>{f.term}</TableCell>
                    <TableCell>{f.dueDate}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <Badge variant="rose">{formatCurrency(f.totalAmount)}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="teal" size="sm">
                        <CreditCard className="h-3.5 w-3.5" /> Call & collect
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
