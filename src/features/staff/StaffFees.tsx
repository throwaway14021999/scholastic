import { useMemo, useState } from "react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CreditCard, Banknote, Search, FileDown } from "lucide-react";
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
import { FeeCollectSheet } from "./FeeCollectSheet";
import type { FeeInvoice } from "@/mock/types";

export default function StaffFees() {
  const [collectInvoice, setCollectInvoice] = useState<FeeInvoice | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const unpaid = useMemo(
    () => store.fees.filter((f) => f.status !== "paid").slice(0, 12),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [refreshKey],
  );

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Finance · counter"
        title="Counter POS"
        description="Pull up a family, take payment in cash, UPI, or card. Receipt prints automatically."
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardContent className="space-y-3 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search student or family" aria-label="Search" />
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Term</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unpaid.map((f) => {
                  const student = studentById(f.studentId);
                  return (
                    <TableRow key={f.id}>
                      <TableCell className="font-medium">{student?.name}</TableCell>
                      <TableCell>{f.term}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(f.totalAmount)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={f.status === "overdue" ? "rose" : "amber"}>{f.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="teal" size="sm" onClick={() => setCollectInvoice(f)}>
                          <CreditCard className="h-3.5 w-3.5" /> Collect
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Card>
            <CardContent className="space-y-2 p-5">
              <p className="ornament text-xs">Selected — none</p>
              <p className="font-display text-2xl tracking-tight">Counter idle</p>
              <p className="text-sm text-muted-foreground">
                Pick a row from the left to begin a transaction.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <Button variant="outline" size="sm" disabled>
                  <Banknote className="h-3.5 w-3.5" /> Cash
                </Button>
                <Button variant="outline" size="sm" disabled>
                  <CreditCard className="h-3.5 w-3.5" /> Card / UPI
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-2 p-5">
              <p className="font-display text-base tracking-tight">Today at the counter</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <KV label="Transactions">12</KV>
                <KV label="Collected">{formatCurrency(58200)}</KV>
                <KV label="Cash">{formatCurrency(7400)}</KV>
                <KV label="Digital">{formatCurrency(50800)}</KV>
              </div>
              <Button variant="ghost" size="sm" className="mt-2">
                <FileDown className="h-3.5 w-3.5" /> End-of-day report
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <FeeCollectSheet
        invoice={collectInvoice}
        open={!!collectInvoice}
        onOpenChange={(o) => !o && setCollectInvoice(null)}
        onCollected={() => setRefreshKey((k) => k + 1)}
      />
    </div>
  );
}

function KV({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-border/70 bg-card p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-mono tabular-nums">{children}</p>
    </div>
  );
}
