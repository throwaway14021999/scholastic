import { useState } from "react";
import { format } from "date-fns";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Download,
  MessageSquare,
  Printer,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { store, studentById } from "@/mock/seed";
import type { FeeInvoice, Receipt } from "@/mock/types";
import { issueReceipt, markWhatsappDelivered } from "@/mock/receipts";
import { ReceiptPrint } from "@/components/ui/receipt-print";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";

interface Props {
  invoice: FeeInvoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCollected?: () => void;
}

type Method = "cash" | "upi" | "card";

export function FeeCollectSheet({ invoice, open, onOpenChange, onCollected }: Props) {
  const student = invoice ? studentById(invoice.studentId) : undefined;
  const [method, setMethod] = useState<Method>("upi");
  const [received, setReceived] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const total = invoice?.totalAmount ?? 0;
  const change = method === "cash" ? Math.max(0, Number(received || 0) - total) : 0;

  const onCharge = async () => {
    if (!invoice) return;
    setProcessing(true);
    const provider = method === "upi" ? "razorpay" : method === "card" ? "razorpay" : "counter";
    const r = await issueReceipt(invoice, method, provider);
    const f = store.fees.find((x) => x.id === invoice.id);
    if (f) {
      f.status = "paid";
      f.paidOn = new Date().toISOString().slice(0, 10);
    }
    setReceipt(r);
    setProcessing(false);
    setDone(true);
    onCollected?.();
    toast({
      title: "Payment received",
      description: `${r.serial} · ${formatCurrency(r.total)} via ${method.toUpperCase()}`,
    });
  };

  const onSendWhatsapp = async () => {
    if (!receipt) return;
    await markWhatsappDelivered(receipt.id);
    setReceipt({ ...receipt, whatsappDelivered: true });
    toast({
      title: "Sent on WhatsApp",
      description: "Receipt delivered to guardian; read-receipt logged.",
    });
  };

  const close = () => {
    onOpenChange(false);
    setDone(false);
    setReceived("");
    setMethod("upi");
    setReceipt(null);
  };

  return (
    <Sheet open={open} onOpenChange={(o) => (!o ? close() : onOpenChange(o))}>
      <SheetContent className={done ? "sm:max-w-2xl" : "sm:max-w-md"}>
        {invoice && student ? (
          <>
            <SheetHeader>
              <SheetTitle>Collect payment</SheetTitle>
              <SheetDescription>
                {student.name} · {invoice.term}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-5">
              {/* Invoice summary */}
              <div className="rounded-lg border border-border/70 bg-muted/30 p-4">
                <p className="ornament text-xs">Amount due</p>
                <p className="mt-1 font-display text-4xl tracking-tight tabular-nums">
                  {formatCurrency(total)}
                </p>
                <Badge variant={invoice.status === "overdue" ? "rose" : "amber"} className="mt-2">
                  {invoice.status} · due {format(new Date(invoice.dueDate), "MMM d")}
                </Badge>
                <Separator className="my-3" />
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {invoice.items.map((it, i) => (
                    <li key={i} className="flex items-center justify-between">
                      <span>{it.label}</span>
                      <span className="font-mono tabular-nums">{formatCurrency(it.amount)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {done && receipt ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sage-deep">
                    <CheckCircle2 className="h-4 w-4" />
                    <p className="font-display text-lg tracking-tight">
                      Paid · {receipt.serial}
                    </p>
                  </div>
                  <ReceiptPrint receipt={receipt} />
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm">
                      <Printer className="h-3.5 w-3.5" /> Print
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-3.5 w-3.5" /> Download PDF
                    </Button>
                    <Button
                      variant={receipt.whatsappDelivered ? "ghost" : "teal"}
                      size="sm"
                      onClick={onSendWhatsapp}
                      disabled={receipt.whatsappDelivered}
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {receipt.whatsappDelivered ? "Sent on WhatsApp" : "Send on WhatsApp"}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={close}>
                      Done
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                      Payment method
                    </Label>
                    <Tabs value={method} onValueChange={(v) => setMethod(v as Method)}>
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="cash">
                          <Banknote className="h-3.5 w-3.5" /> Cash
                        </TabsTrigger>
                        <TabsTrigger value="upi">
                          <QrCode className="h-3.5 w-3.5" /> UPI
                        </TabsTrigger>
                        <TabsTrigger value="card">
                          <CreditCard className="h-3.5 w-3.5" /> Card
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="cash" className="space-y-3 pt-3">
                        <div className="space-y-1.5">
                          <Label htmlFor="received">Cash received</Label>
                          <Input
                            id="received"
                            type="number"
                            inputMode="numeric"
                            placeholder={`${total}`}
                            value={received}
                            onChange={(e) => setReceived(e.target.value)}
                          />
                        </div>
                        {received ? (
                          <div className="rounded-md border border-border/70 p-3 text-sm">
                            Change to return:{" "}
                            <span className="font-display text-xl tracking-tight tabular-nums">
                              {formatCurrency(change)}
                            </span>
                          </div>
                        ) : null}
                      </TabsContent>
                      <TabsContent value="upi" className="pt-3">
                        <div className="grid place-items-center rounded-md border border-border/70 bg-card p-6 text-center">
                          <div
                            aria-hidden
                            className="mb-2 grid h-24 w-24 place-items-center rounded-md bg-ink/90 text-cream"
                          >
                            <QrCode className="h-12 w-12" />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            scholastic@school · {formatCurrency(total)}
                          </p>
                          <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                            Show the QR to the payer
                          </p>
                        </div>
                      </TabsContent>
                      <TabsContent value="card" className="pt-3">
                        <div className="rounded-md border border-border/70 bg-card p-4 text-center text-sm text-muted-foreground">
                          <CreditCard className="mx-auto mb-2 h-6 w-6" />
                          Insert or tap card at the reader. Total will appear on the terminal.
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3 w-3" />
                    Every collection is audit-logged with timestamp and counter operator.
                  </p>
                </>
              )}
            </div>

            {!done ? (
              <SheetFooter className="mt-6 gap-2">
                <Button variant="outline" onClick={close}>
                  Cancel
                </Button>
                <Button
                  variant="teal"
                  onClick={onCharge}
                  disabled={
                    processing ||
                    (method === "cash" && Number(received || 0) < total)
                  }
                >
                  {processing ? "Processing…" : `Take ${formatCurrency(total)}`}
                </Button>
              </SheetFooter>
            ) : null}
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
