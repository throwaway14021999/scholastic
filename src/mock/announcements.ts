import type { Announcement, ID, Persona } from "./types";
import { sleep } from "./_helpers";
import { store } from "./seed";

type AnnouncementInput = Omit<Announcement, "id" | "publishedAt"> & {
  publishedAt?: string;
};

let counter = store.announcements.length;

export async function listAnnouncements(filter?: {
  audienceRole?: Persona;
  pinned?: boolean;
}): Promise<Announcement[]> {
  await sleep(80);
  return store.announcements
    .filter((a) => {
      if (filter?.audienceRole) {
        const roles = a.audience.roles;
        if (roles && !roles.includes(filter.audienceRole)) return false;
      }
      if (filter?.pinned != null && !!a.pinned !== filter.pinned) return false;
      return true;
    })
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt));
}

export async function getAnnouncement(id: ID): Promise<Announcement | undefined> {
  await sleep(60);
  return store.announcements.find((a) => a.id === id);
}

export async function createAnnouncement(input: AnnouncementInput): Promise<Announcement> {
  await sleep(140);
  counter++;
  const announcement: Announcement = {
    id: `ann_${counter.toString().padStart(3, "0")}`,
    publishedAt: input.publishedAt ?? new Date().toISOString(),
    ...input,
  };
  store.announcements.unshift(announcement);
  return announcement;
}

export async function updateAnnouncement(
  id: ID,
  input: Partial<AnnouncementInput>,
): Promise<Announcement | undefined> {
  await sleep(120);
  const i = store.announcements.findIndex((a) => a.id === id);
  if (i < 0) return undefined;
  store.announcements[i] = { ...store.announcements[i]!, ...input };
  return store.announcements[i];
}

export async function deleteAnnouncement(id: ID): Promise<void> {
  await sleep(100);
  const i = store.announcements.findIndex((a) => a.id === id);
  if (i >= 0) store.announcements.splice(i, 1);
}
