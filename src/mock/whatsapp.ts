import { sleep } from "./_helpers";
import { store } from "./seed";
import type {
  ID,
  WaBroadcast,
  WaDeliveryState,
  WaMessage,
  WaTemplate,
} from "./types";

let templateIdCounter = 10;
let broadcastIdCounter = 30;
let messageIdCounter = 1000;

function mkId(prefix: string, n: number) {
  return `${prefix}_${n.toString().padStart(4, "0")}`;
}

const templates: WaTemplate[] = [
  {
    id: mkId("wat", ++templateIdCounter),
    name: "fee_due_reminder",
    category: "fee",
    body: "Hello {{1}}, this is a friendly reminder that Term {{2}} fees of ₹{{3}} for {{4}} are due on {{5}}. Pay quickly via the parent app: {{6}}. Linden Heights Academy.",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567890 · LHEACAD",
    approvedOn: "2026-02-12",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "fee_due_reminder_hi",
    category: "fee",
    body: "नमस्ते {{1}}, {{4}} की Term {{2}} फीस ₹{{3}} {{5}} तक देय है। ऐप से भुगतान करें: {{6}}. लिंडन हाइट्स अकादमी.",
    language: "hi",
    status: "approved",
    dltHeader: "1207168501234567891 · LHEACAD",
    approvedOn: "2026-02-12",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "attendance_absent",
    category: "attendance",
    body: "Hello {{1}}, {{2}} was marked absent on {{3}}. If this was unexpected, please reply with a brief reason. Form teacher will review. — Linden Heights",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567892 · LHEACAD",
    approvedOn: "2026-01-18",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "exam_schedule_published",
    category: "exam",
    body: "Hello {{1}}, the Term {{2}} examination schedule for {{3}} has been published. View at: {{4}}. Hall tickets will be issued 48 hours before. — Linden Heights",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567893 · LHEACAD",
    approvedOn: "2026-03-04",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "transport_route_delay",
    category: "transport",
    body: "Hello {{1}}, Bus {{2}} on route {{3}} is delayed by ~{{4}} minutes today due to {{5}}. ETA at {{6}}: {{7}}. We will update if there's a further change.",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567894 · LHEACAD",
    approvedOn: "2026-03-22",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "report_card_released",
    category: "report-card",
    body: "Hello {{1}}, {{2}}'s Term {{3}} report card has been released. Open the parent portal to read teacher comments and download the PDF. — Linden Heights",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567895 · LHEACAD",
    approvedOn: "2026-04-30",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "admissions_offer_letter",
    category: "admissions",
    body: "Dear {{1}}, congratulations! We're pleased to offer {{2}} a seat in Grade {{3}}. Please confirm by {{4}} to secure the seat. View offer: {{5}}.",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567896 · LHEACAD",
    approvedOn: "2026-02-26",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "ptm_slot_open",
    category: "announcement",
    body: "Hello {{1}}, PTM slot booking for Term {{2}} is open. Book a slot with {{3}} here: {{4}}. Slots close on {{5}}.",
    language: "en",
    status: "pending",
  },
  {
    id: mkId("wat", ++templateIdCounter),
    name: "weather_school_closed",
    category: "announcement",
    body: "Due to red-alert weather, the school will remain closed on {{1}}. Online assignments will be posted by 11 AM. Stay safe. — Linden Heights",
    language: "en",
    status: "approved",
    dltHeader: "1207168501234567897 · LHEACAD",
    approvedOn: "2025-12-04",
  },
];

const broadcasts: WaBroadcast[] = [];
const messages: WaMessage[] = [];

function seedBroadcasts() {
  if (broadcasts.length > 0) return;

  // Live broadcast — in flight
  const inflight: WaBroadcast = {
    id: mkId("wab", ++broadcastIdCounter),
    templateId: templates[0]!.id,
    templateName: templates[0]!.name,
    audience: "Grade 6–9 parents · fees outstanding",
    audienceCount: 218,
    startedAt: new Date(Date.now() - 2 * 60_000).toISOString(),
    state: "in-flight",
    counts: { queued: 22, sent: 168, delivered: 152, read: 89, failed: 6 },
  };
  broadcasts.push(inflight);

  // Recent completed broadcasts
  const completedSeeds: Array<{ tIdx: number; audience: string; n: number; hoursAgo: number }> = [
    { tIdx: 5, audience: "All parents · Term 2 report cards released", n: 1180, hoursAgo: 18 },
    { tIdx: 4, audience: "Route 04 parents · bus delay", n: 32, hoursAgo: 26 },
    { tIdx: 2, audience: "9-A parents · attendance below 80%", n: 7, hoursAgo: 36 },
    { tIdx: 3, audience: "Grade 10 parents · pre-board schedule", n: 184, hoursAgo: 72 },
    { tIdx: 8, audience: "All parents · weather closure 17 Jun", n: 1180, hoursAgo: 130 },
  ];
  completedSeeds.forEach((s) => {
    broadcastIdCounter++;
    const t = templates[s.tIdx]!;
    const sent = Math.round(s.n * 0.99);
    const delivered = Math.round(sent * 0.97);
    const read = Math.round(delivered * 0.78);
    const failed = s.n - sent;
    broadcasts.push({
      id: mkId("wab", broadcastIdCounter),
      templateId: t.id,
      templateName: t.name,
      audience: s.audience,
      audienceCount: s.n,
      startedAt: new Date(Date.now() - s.hoursAgo * 3_600_000).toISOString(),
      completedAt: new Date(Date.now() - (s.hoursAgo - 0.4) * 3_600_000).toISOString(),
      state: "complete",
      counts: { queued: 0, sent, delivered, read, failed },
    });
  });

  // Some recent individual messages (transactional)
  const states: WaDeliveryState[] = ["read", "delivered", "delivered", "sent", "failed"];
  for (let i = 0; i < 14; i++) {
    messageIdCounter++;
    const t = templates[i % templates.length]!;
    const g = store.guardians[i % store.guardians.length]!;
    const state = states[i % states.length]!;
    const sentAtMs = Date.now() - i * 26 * 60_000;
    messages.push({
      id: mkId("wam", messageIdCounter),
      templateId: t.id,
      templateName: t.name,
      toName: g.name,
      toPhone: g.phone,
      variables: [g.name.split(" ")[0] ?? "Parent", "2", "12,800", "child", "30 Apr", "link.lha/p"],
      sentAt: new Date(sentAtMs).toISOString(),
      deliveredAt:
        state !== "queued" && state !== "failed"
          ? new Date(sentAtMs + 4_000).toISOString()
          : undefined,
      readAt: state === "read" ? new Date(sentAtMs + 240_000).toISOString() : undefined,
      failureReason:
        state === "failed" ? "Recipient not on WhatsApp · falling back to SMS via MSG91" : undefined,
      state,
    });
  }
}

seedBroadcasts();

const CATEGORY_LABEL = {
  fee: "Fee",
  attendance: "Attendance",
  exam: "Exam",
  transport: "Transport",
  announcement: "Announcement",
  admissions: "Admissions",
  "report-card": "Report card",
} as const;

const STATE_TONE: Record<WaDeliveryState, "muted" | "teal" | "amber" | "sage" | "rose"> = {
  queued: "muted",
  sent: "teal",
  delivered: "teal",
  read: "sage",
  failed: "rose",
};

export { CATEGORY_LABEL, STATE_TONE };

export async function listTemplates(): Promise<WaTemplate[]> {
  await sleep(70);
  return [...templates];
}

export async function listBroadcasts(): Promise<WaBroadcast[]> {
  await sleep(70);
  return [...broadcasts].sort((a, b) =>
    (a.startedAt ?? "") < (b.startedAt ?? "") ? 1 : -1,
  );
}

export async function listMessages(): Promise<WaMessage[]> {
  await sleep(70);
  return [...messages].sort((a, b) => ((a.sentAt ?? "") < (b.sentAt ?? "") ? 1 : -1));
}

export function deliveryStats(list: WaMessage[]) {
  const total = list.length;
  if (total === 0)
    return { deliveredPct: 0, readPct: 0, failedPct: 0, total: 0 };
  const delivered = list.filter((m) => m.state === "delivered" || m.state === "read").length;
  const read = list.filter((m) => m.state === "read").length;
  const failed = list.filter((m) => m.state === "failed").length;
  return {
    total,
    deliveredPct: Math.round((delivered / total) * 100),
    readPct: Math.round((read / total) * 100),
    failedPct: Math.round((failed / total) * 100),
  };
}

export async function sendTestMessage(templateId: ID, phone: string): Promise<WaMessage> {
  await sleep(360);
  messageIdCounter++;
  const t = templates.find((x) => x.id === templateId)!;
  const msg: WaMessage = {
    id: mkId("wam", messageIdCounter),
    templateId,
    templateName: t.name,
    toName: "Test parent",
    toPhone: phone,
    variables: ["Test", "2", "12,800", "Aanya", "30 Apr", "link.lha/p"],
    sentAt: new Date().toISOString(),
    deliveredAt: new Date(Date.now() + 4_000).toISOString(),
    state: "delivered",
  };
  messages.unshift(msg);
  return msg;
}
