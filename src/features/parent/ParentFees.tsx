import { useMemo, useState } from "react";
import { format } from "date-fns";
import { CreditCard, Receipt, ShieldCheck, FileDown } from "lucide-react";
import { PageHeading } from "@/components/ui/section-heading";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { store } from "@/mock/seed";
import { cn, formatCurrency, initials } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

export default function ParentFees() {
  const kids = useMemo(() => [store.students[2]!, store.students[57]!], []);
  const invoices = useMemo(
    () =>
      kids.flatMap((kid) =>
        store.fees
          .filter((f) => f.studentId === kid.id)
          .map((f) => ({ kid, invoice: f })),
      ),
    [kids],
  );

  const unpaid = invoices.filter((x) => x.invoice.status !== "paid" && x.invoice.status !== "waived");
  const [selected, setSelected] = useState<Set<string>>(
    new Set(unpaid.map((x) => x.invoice.id)),
  );
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedTotal = useMemo(
    () => unpaid.filter((x) => selected.has(x.invoice.id)).reduce((s, x) => s + x.invoice.totalAmount, 0),
    [unpaid, selected],
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Fees & finance"
        title="Pay once, for everyone."
        description="Select what to pay, then send. Receipt arrives in your email within a minute."
      />

      <Card className="border-amber/30 bg-amber/5">
        <CardContent className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="ornament text-xs">Selected</p>
            <p className="mt-1 font-display text-3xl tracking-tight tabular-nums">
              {formatCurrency(selectedTotal)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {selected.size} invoice{selected.size === 1 ? "" : "s"} · UPI, Apple Pay, cards.
              No payment gateway fee.
            </p>
          </div>
          <Button
            variant="teal"
            size="lg"
            disabled={selected.size === 0}
            onClick={() => setConfirmOpen(true)}
          >
            <CreditCard className="h-4 w-4" /> Pay {formatCurrency(selectedTotal)}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Open invoices</CardTitle>
          <CardDescription>Term 1 — 2025/26</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {unpaid.map(({ kid, invoice }) => (
            <div
              key={invoice.id}
              className={cn(
                "grid grid-cols-1 items-start gap-3 rounded-lg border p-4 md:grid-cols-[24px_1fr_auto]",
                selected.has(invoice.id) ? "border-teal/40 bg-teal/5" : "border-border/70",
              )}
            >
              <Checkbox
                checked={selected.has(invoice.id)}
                onCheckedChange={() => toggle(invoice.id)}
                aria-label={`Include ${kid.name}'s ${invoice.term} invoice of ${formatCurrency(invoice.totalAmount)}`}
                className="mt-1"
              />
              <div>
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback
                      className="text-[10px]"
                      style={{ backgroundColor: kid.avatarColor }}
                    >
                      {initials(kid.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{kid.name}</span>
                  <Badge variant={invoice.status === "overdue" ? "rose" : "amber"}>
                    {invoice.status}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {invoice.term} · due {format(new Date(invoice.dueDate), "MMM d, yyyy")}
                </p>
                <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-muted-foreground sm:grid-cols-4">
                  {invoice.items.map((it, i) => (
                    <li key={i} className="flex items-center justify-between">
                      <span>{it.label}</span>
                      <span className="font-mono tabular-nums">{formatCurrency(it.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-right">
                <p className="font-display text-xl tracking-tight tabular-nums">
                  {formatCurrency(invoice.totalAmount)}
                </p>
                <Button variant="ghost" size="sm" className="mt-1">
                  <FileDown className="h-3.5 w-3.5" /> Invoice
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-4 w-4" /> Payment history
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border/60 p-0">
          {invoices
            .filter((x) => x.invoice.status === "paid")
            .map(({ kid, invoice }) => (
              <div key={invoice.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium">{kid.name} · {invoice.term}</p>
                  <p className="text-xs text-muted-foreground">
                    Paid {invoice.paidOn ? format(new Date(invoice.paidOn), "MMM d, yyyy") : "—"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm tabular-nums">{formatCurrency(invoice.totalAmount)}</span>
                  <Badge variant="sage">paid</Badge>
                </div>
              </div>
            ))
            .slice(0, 4)}
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm payment</DialogTitle>
            <DialogDescription>
              You're paying {formatCurrency(selectedTotal)} across {selected.size} invoice{selected.size === 1 ? "" : "s"}.
              You'll be redirected to your bank's confirm screen.
            </DialogDescription>
          </DialogHeader>
          <div className="rounded-md border border-border/70 p-3 text-xs text-muted-foreground">
            <ShieldCheck className="mr-1 inline h-3 w-3" /> Payments are processed through your bank.
            Scholastic never sees your card details.
          </div>
          <Separator />
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="teal"
              onClick={() => {
                setConfirmOpen(false);
                toast({
                  title: "Mock payment initiated",
                  description: "Receipt would arrive in your email shortly.",
                });
              }}
            >
              Continue to bank
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
