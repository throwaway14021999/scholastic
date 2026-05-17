import { sleep } from "./_helpers";
import { store, studentById } from "./seed";

function guardianForStudent(studentId: ID) {
  const s = studentById(studentId);
  if (!s) return undefined;
  const gid = s.guardianIds[0];
  return gid ? store.guardians.find((g) => g.id === gid) : undefined;
}
import type {
  FeeInvoice,
  ID,
  Receipt,
  ReceiptLineItem,
  ReceiptMethod,
} from "./types";

const FY = "2026-27";
let serialCounter = 183;
const receipts: Receipt[] = [];

const SCHOOL_PAN = "AAACS1234L";
const SCHOOL_GSTIN = "27AAACS1234L1ZK";
const SIGNATORY = "Rajiv Iyer · Accounts Officer";

function nextSerial() {
  serialCounter++;
  return `SCH/RCT/${FY}/${serialCounter.toString().padStart(5, "0")}`;
}

function hsnFor(label: string): string | undefined {
  // most school services are GST-exempt (HSN 9992 — education) but transport, uniform are taxable
  const l = label.toLowerCase();
  if (l.includes("transport") || l.includes("bus")) return "9964";
  if (l.includes("uniform") || l.includes("book")) return "4901";
  return undefined; // exempt
}

function gstPctFor(label: string): number {
  const hsn = hsnFor(label);
  if (hsn === "9964") return 12; // transport
  if (hsn === "4901") return 0; // books/uniforms zero-rated in most states
  return 0; // education exempt
}

function buildItems(invoice: FeeInvoice): ReceiptLineItem[] {
  return invoice.items.map((it) => {
    const gstPct = gstPctFor(it.label);
    const gstAmount = Math.round(it.amount * gstPct) / 100;
    return {
      label: it.label,
      hsn: hsnFor(it.label),
      amount: it.amount,
      gstPct: gstPct || undefined,
      gstAmount: gstAmount || undefined,
    };
  });
}

export async function issueReceipt(
  invoice: FeeInvoice,
  method: ReceiptMethod,
  provider: NonNullable<Receipt["gateway"]>["provider"] = "counter",
): Promise<Receipt> {
  await sleep(140);
  const student = studentById(invoice.studentId)!;
  const guardian = guardianForStudent(invoice.studentId);
  const section = store.sections.find((s) => s.id === student.sectionId);

  const items = buildItems(invoice);
  const subtotal = items.reduce((s, x) => s + x.amount, 0);
  const gstTotal = items.reduce((s, x) => s + (x.gstAmount ?? 0), 0);
  const total = subtotal + gstTotal;
  const isOnline = provider !== "counter";

  const r: Receipt = {
    id: `rcpt_${serialCounter + 1}`,
    serial: nextSerial(),
    fy: FY,
    invoiceId: invoice.id,
    studentId: invoice.studentId,
    studentName: student.name,
    guardianName: guardian?.name ?? "Guardian",
    classLabel: `Grade ${student.gradeLevel}-${section?.name?.split("-")[1] ?? ""}`,
    method,
    items,
    subtotal,
    gstTotal,
    total,
    paidOn: new Date().toISOString(),
    gateway: isOnline
      ? {
          provider,
          paymentId: `pay_${Math.random().toString(36).slice(2, 14)}`,
          settlementId: undefined,
          bankRrn: `${Math.floor(100000000 + Math.random() * 899999999)}`,
          feePaisa: Math.round(total * 1.95), // ~1.95% MDR in paisa
        }
      : { provider: "counter" },
    schoolPan: SCHOOL_PAN,
    schoolGstin: SCHOOL_GSTIN,
    signatureName: SIGNATORY,
    whatsappDelivered: false,
    emailDelivered: false,
  };
  receipts.unshift(r);
  return r;
}

export async function listReceipts(): Promise<Receipt[]> {
  await sleep(60);
  return [...receipts];
}

export async function listReceiptsForStudent(studentId: ID): Promise<Receipt[]> {
  await sleep(40);
  return receipts.filter((r) => r.studentId === studentId);
}

export async function getReceipt(id: ID): Promise<Receipt | undefined> {
  await sleep(40);
  return receipts.find((r) => r.id === id);
}

export async function markWhatsappDelivered(receiptId: ID): Promise<void> {
  await sleep(60);
  const r = receipts.find((x) => x.id === receiptId);
  if (r) r.whatsappDelivered = true;
}

export async function markSettlement(receiptId: ID): Promise<void> {
  await sleep(60);
  const r = receipts.find((x) => x.id === receiptId);
  if (r && r.gateway && r.gateway.provider !== "counter") {
    r.gateway.settlementId = `setl_${Math.random().toString(36).slice(2, 14)}`;
  }
}

export function schoolMeta() {
  return {
    pan: SCHOOL_PAN,
    gstin: SCHOOL_GSTIN,
    signatory: SIGNATORY,
    fy: FY,
  };
}

// Seed a few historic receipts so ParentFees can render an archive
function seedHistoric() {
  if (receipts.length > 0) return;
  const paid = store.fees.filter((f) => f.status === "paid").slice(0, 6);
  paid.forEach((inv) => {
    const student = studentById(inv.studentId)!;
    const guardian = guardianForStudent(inv.studentId);
    const items = buildItems(inv);
    const subtotal = items.reduce((s, x) => s + x.amount, 0);
    const gstTotal = items.reduce((s, x) => s + (x.gstAmount ?? 0), 0);
    serialCounter++;
    receipts.push({
      id: `rcpt_${serialCounter}`,
      serial: `SCH/RCT/${FY}/${serialCounter.toString().padStart(5, "0")}`,
      fy: FY,
      invoiceId: inv.id,
      studentId: inv.studentId,
      studentName: student.name,
      guardianName: guardian?.name ?? "Guardian",
      classLabel: `Grade ${student.gradeLevel}`,
      method: "upi",
      items,
      subtotal,
      gstTotal,
      total: subtotal + gstTotal,
      paidOn: inv.paidOn ?? new Date().toISOString(),
      gateway: {
        provider: "razorpay",
        paymentId: `pay_${Math.random().toString(36).slice(2, 14)}`,
        settlementId: `setl_${Math.random().toString(36).slice(2, 14)}`,
        bankRrn: `${Math.floor(100000000 + Math.random() * 899999999)}`,
        feePaisa: Math.round((subtotal + gstTotal) * 1.95),
      },
      schoolPan: SCHOOL_PAN,
      schoolGstin: SCHOOL_GSTIN,
      signatureName: SIGNATORY,
      whatsappDelivered: true,
      emailDelivered: true,
    });
  });
}

seedHistoric();
