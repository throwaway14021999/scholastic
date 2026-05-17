import type { ID } from "./types";
import { sleep, chance } from "./_helpers";
import { store } from "./seed";

export type KudoTheme = "kindness" | "effort" | "curiosity" | "leadership" | "resilience" | "school-help";

export const KUDO_THEMES: { id: KudoTheme; label: string; color: string }[] = [
  { id: "kindness", label: "Kindness", color: "hsl(350 75% 50%)" },
  { id: "effort", label: "Effort", color: "hsl(32 84% 46%)" },
  { id: "curiosity", label: "Curiosity", color: "hsl(220 60% 45%)" },
  { id: "leadership", label: "Leadership", color: "hsl(280 40% 45%)" },
  { id: "resilience", label: "Resilience", color: "hsl(178 60% 30%)" },
  { id: "school-help", label: "Helping the school", color: "hsl(145 45% 35%)" },
];

export type KudoState = "pending" | "sent" | "edited" | "declined" | "archived";

export type Kudo = {
  id: ID;
  fromId: ID;
  toId: ID;
  theme: KudoTheme;
  body: string;
  createdAt: string;
  state: KudoState;
  isPeer: boolean; // student → student (needs moderation)
  declineNote?: string;
};

const SAMPLE_BODIES: Record<KudoTheme, string[]> = {
  kindness: [
    "Helped a new student find their locker on the very first day — without being asked.",
    "Stayed with a younger child who was crying after recess until a teacher arrived.",
    "Shared their lunch with a classmate who'd forgotten theirs.",
  ],
  effort: [
    "Re-did the last problem set twice on their own time after the quiz, just to understand it properly.",
    "Showed up early three days in a row to practise the recorder before the assembly.",
  ],
  curiosity: [
    "Stayed after class to ask about why some primes form pairs — and read ahead all weekend.",
    "Built a tiny model of the water cycle at home, just from the lesson last Tuesday.",
  ],
  leadership: [
    "Quietly organised the group when the project drifted — without taking over.",
    "Volunteered to be the lab partner for the new exchange student.",
  ],
  resilience: [
    "Came back to swim trials after missing the last two from illness — finished the set.",
    "Re-wrote the essay after tough feedback, with grace.",
  ],
  "school-help": [
    "Picked up litter on the way back from PE without being prompted.",
    "Stayed back to help the librarian shelve the new arrivals.",
    "Reminded the substitute teacher about the room change so the class started on time.",
  ],
};

let counter = 0;
const kudos: Kudo[] = [];

function seed() {
  if (kudos.length > 0) return;
  // Teacher → student kudos (sent)
  const teachers = store.teachers.slice(0, 8);
  const students = store.students;
  for (let i = 0; i < 14; i++) {
    const t = teachers[i % teachers.length]!;
    const s = students[(i * 17) % students.length]!;
    const themeIndex = i % KUDO_THEMES.length;
    const theme = KUDO_THEMES[themeIndex]!.id;
    const bodies = SAMPLE_BODIES[theme];
    const body = bodies[i % bodies.length]!;
    counter++;
    kudos.push({
      id: `k_${counter.toString().padStart(4, "0")}`,
      fromId: t.id,
      toId: s.id,
      theme,
      body,
      createdAt: new Date(Date.now() - i * 14 * 60 * 60_000).toISOString(),
      state: "sent",
      isPeer: false,
    });
  }
  // Student → student kudos (some pending moderation)
  for (let i = 0; i < 6; i++) {
    const from = students[(i * 31) % students.length]!;
    const to = students[(i * 47 + 5) % students.length]!;
    if (from.id === to.id) continue;
    const themeIndex = (i + 2) % KUDO_THEMES.length;
    const theme = KUDO_THEMES[themeIndex]!.id;
    counter++;
    kudos.push({
      id: `k_${counter.toString().padStart(4, "0")}`,
      fromId: from.id,
      toId: to.id,
      theme,
      body: SAMPLE_BODIES[theme][i % SAMPLE_BODIES[theme].length]!,
      createdAt: new Date(Date.now() - (i + 1) * 3 * 60 * 60_000).toISOString(),
      state: i < 2 ? "pending" : "sent",
      isPeer: true,
    });
  }
  // One example of a declined peer kudos (visible only to admin pattern detection)
  counter++;
  kudos.push({
    id: `k_${counter.toString().padStart(4, "0")}`,
    fromId: students[3]!.id,
    toId: students[9]!.id,
    theme: "effort",
    body: "Sat there silently in class like always — riveting",
    createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
    state: "declined",
    isPeer: true,
    declineNote: "This reads as sarcasm rather than recognition — try again with what they actually did well.",
  });
  // Student → staff kudos
  const staff = store.staff[0]!;
  counter++;
  kudos.push({
    id: `k_${counter.toString().padStart(4, "0")}`,
    fromId: students[12]!.id,
    toId: staff.id,
    theme: "school-help",
    body: "Helped me find the project book even though the library was closing.",
    createdAt: new Date(Date.now() - 5 * 60 * 60_000).toISOString(),
    state: "sent",
    isPeer: false,
  });
}

seed();

export async function listKudos(filter?: { toId?: ID; fromId?: ID; state?: KudoState; isPeer?: boolean }): Promise<Kudo[]> {
  await sleep(80);
  return kudos
    .filter((k) => {
      if (filter?.toId && k.toId !== filter.toId) return false;
      if (filter?.fromId && k.fromId !== filter.fromId) return false;
      if (filter?.state && k.state !== filter.state) return false;
      if (filter?.isPeer != null && k.isPeer !== filter.isPeer) return false;
      return true;
    })
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export async function sendKudo(input: {
  fromId: ID;
  toId: ID;
  theme: KudoTheme;
  body: string;
  isPeer: boolean;
}): Promise<Kudo> {
  await sleep(140);
  counter++;
  const k: Kudo = {
    id: `k_${counter.toString().padStart(4, "0")}`,
    ...input,
    createdAt: new Date().toISOString(),
    state: input.isPeer ? "pending" : "sent",
  };
  kudos.push(k);
  return k;
}

export async function moderateKudo(
  id: ID,
  action: "send" | "decline",
  declineNote?: string,
) {
  await sleep(100);
  const k = kudos.find((x) => x.id === id);
  if (!k) return;
  if (action === "send") k.state = "sent";
  else {
    k.state = "declined";
    k.declineNote = declineNote;
  }
}

export function themeMeta(theme: KudoTheme) {
  return KUDO_THEMES.find((t) => t.id === theme)!;
}

// Used by Today screens to show a quiet "received this week" tally
export async function kudosThisWeekFor(personId: ID) {
  await sleep(60);
  const weekAgo = Date.now() - 7 * 86_400_000;
  return kudos.filter(
    (k) =>
      k.toId === personId &&
      k.state === "sent" &&
      +new Date(k.createdAt) > weekAgo,
  );
}

// Generate a few rate-limit/empty examples on first load for richer demos
void chance;
