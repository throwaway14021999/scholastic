import type { ID, Message } from "./types";
import { sleep } from "./_helpers";
import { store } from "./seed";

const threadMessages = new Map<ID, Message[]>();

function seedFor(threadId: ID) {
  if (threadMessages.has(threadId)) return;
  const thread = store.threads.find((t) => t.id === threadId);
  if (!thread) return;
  const [aId, bId] = thread.participantIds;
  const base = Date.now() - 6 * 60 * 60_000;
  const msgs: Message[] = [
    {
      id: `m_${threadId}_1`,
      threadId,
      senderId: bId!,
      body: "Hi, I wanted to check how my child is doing in the recent assignments. They mentioned the last one felt tough.",
      sentAt: new Date(base).toISOString(),
    },
    {
      id: `m_${threadId}_2`,
      threadId,
      senderId: aId!,
      body: "Thanks for reaching out. Overall progress is steady — I'll share the last two graded pieces with notes attached.",
      sentAt: new Date(base + 22 * 60_000).toISOString(),
    },
    {
      id: `m_${threadId}_3`,
      threadId,
      senderId: bId!,
      body: "That would be great. Are there any areas you'd recommend focusing on at home?",
      sentAt: new Date(base + 26 * 60_000).toISOString(),
    },
    {
      id: `m_${threadId}_4`,
      threadId,
      senderId: aId!,
      body: "Yes — word problems specifically. I'll send a short practice set; ten minutes a day for a week should help.",
      sentAt: new Date(base + 30 * 60_000).toISOString(),
      attachments: [{ name: "word-problems-set-1.pdf", sizeKb: 482 }],
    },
  ];
  threadMessages.set(threadId, msgs);
}

export async function getMessages(threadId: ID): Promise<Message[]> {
  await sleep(100);
  seedFor(threadId);
  return threadMessages.get(threadId) ?? [];
}

export async function sendMessage(threadId: ID, senderId: ID, body: string): Promise<Message> {
  await sleep(140);
  seedFor(threadId);
  const arr = threadMessages.get(threadId) ?? [];
  const msg: Message = {
    id: `m_${threadId}_${arr.length + 1}`,
    threadId,
    senderId,
    body,
    sentAt: new Date().toISOString(),
  };
  arr.push(msg);
  threadMessages.set(threadId, arr);
  return msg;
}
