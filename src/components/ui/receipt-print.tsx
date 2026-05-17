import { format } from "date-fns";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import type { Receipt } from "@/mock/types";
import { formatCurrency, cn } from "@/lib/utils";

/**
 * Statutory-shape printable receipt. Uses on-screen layout that mirrors the
 * format an Indian K-12 school would produce: header (school + PAN + GSTIN),
 * serial in FY scope, line items with HSN + GST, totals, payment method +
 * gateway ref, signatory, and a footer note about retention.
 */
export function ReceiptPrint({
  receipt,
  className,
}: {
  receipt: Receipt;
  className?: string;
}) {
  const gw = receipt.gateway;
  const isOnline = gw && gw.provider !== "counter";
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-cream p-5 font-mono text-[12px] leading-relaxed text-foreground shadow-card",
        className,
      )}
      role="region"
      aria-label={`Receipt ${receipt.serial}`}
    >
      {/* Header */}
      <header className="border-b border-dashed border-border pb-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-lg tracking-tight">Linden Heights Academy</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              17 Cedar Crescent · Andheri (E) · Mumbai 400069
            </p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              PAN {receipt.schoolPan}
              {receipt.schoolGstin ? ` · GSTIN ${receipt.schoolGstin}` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="ornament text-[10px]">Official receipt</p>
            <p className="font-display text-base tracking-tight">{receipt.serial}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              FY {receipt.fy}
            </p>
          </div>
        </div>
      </header>

      {/* Payer block */}
      <section className="grid grid-cols-2 gap-3 border-b border-dashed border-border py-3 text-[11px]">
        <div>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
            Received from
          </p>
          <p className="font-medium">{receipt.guardianName}</p>
          <p>
            on behalf of <em>{receipt.studentName}</em>
          </p>
          <p>{receipt.classLabel}</p>
        </div>
        <div className="text-right">
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">
            Paid on
          </p>
          <p className="font-medium">{format(new Date(receipt.paidOn), "EEE MMM d, yyyy")}</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Method: {receipt.method.toUpperCase()}
            {isOnline && gw ? ` · ${gw.provider}` : " · COUNTER"}
          </p>
        </div>
      </section>

      {/* Items */}
      <section className="border-b border-dashed border-border py-3">
        <table className="w-full text-[11px]">
          <thead className="text-[9px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left">Description</th>
              <th className="w-[60px] text-left">HSN/SAC</th>
              <th className="w-[60px] text-right">GST %</th>
              <th className="w-[80px] text-right">Amount ₹</th>
            </tr>
          </thead>
          <tbody>
            {receipt.items.map((it, i) => (
              <tr key={i} className="border-b border-border/40 last:border-b-0">
                <td className="py-1.5 pr-2">{it.label}</td>
                <td className="py-1.5">{it.hsn ?? "—"}</td>
                <td className="py-1.5 text-right tabular-nums">
                  {it.gstPct != null ? `${it.gstPct}%` : "exempt"}
                </td>
                <td className="py-1.5 text-right tabular-nums">
                  {it.amount.toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Totals */}
      <section className="border-b border-dashed border-border py-3 text-[11px]">
        <div className="flex justify-end gap-6 tabular-nums">
          <span>Subtotal</span>
          <span className="w-[80px] text-right">
            ₹{receipt.subtotal.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="flex justify-end gap-6 tabular-nums">
          <span>GST (where applicable)</span>
          <span className="w-[80px] text-right">
            ₹{receipt.gstTotal.toLocaleString("en-IN")}
          </span>
        </div>
        <div className="mt-1 flex justify-end gap-6 border-t border-foreground/20 pt-1 font-display tabular-nums">
          <span className="font-medium">Total received</span>
          <span className="w-[80px] text-right text-base">{formatCurrency(receipt.total)}</span>
        </div>
      </section>

      {/* Gateway / settlement */}
      {gw && isOnline ? (
        <section className="border-b border-dashed border-border py-3 text-[10px] uppercase tracking-wider text-muted-foreground">
          <div className="grid grid-cols-2 gap-2">
            <p>Gateway: {gw.provider}</p>
            <p>Payment ID: {gw.paymentId}</p>
            <p>Bank RRN: {gw.bankRrn}</p>
            <p>
              Settlement:{" "}
              {gw.settlementId ? (
                <span className="text-sage-deep">{gw.settlementId}</span>
              ) : (
                <span className="text-amber-deep">T+1 expected</span>
              )}
            </p>
          </div>
        </section>
      ) : null}

      {/* Footer */}
      <footer className="pt-3 text-[10px] leading-relaxed text-muted-foreground">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <p>
            For income-tax purposes, fees paid for tuition are eligible under Section 80C up to
            statutory limit. Treat this as the original receipt; duplicates carry the same serial.
          </p>
          <div className="min-w-[140px] text-right">
            <p className="font-display text-foreground">{receipt.signatureName}</p>
            <p>Authorised signatory</p>
          </div>
        </div>
        <p className="mt-2 flex items-center gap-1 text-[10px] uppercase tracking-wider">
          <ShieldCheck className="h-3 w-3" />
          Retained 8 years per statutory audit · serial sequenced · audit-logged
          {receipt.whatsappDelivered ? (
            <>
              {" · "}
              <CheckCircle2 className="h-3 w-3 text-sage-deep" />
              <span className="text-sage-deep">WhatsApp delivered</span>
            </>
          ) : null}
        </p>
      </footer>
    </div>
  );
}
