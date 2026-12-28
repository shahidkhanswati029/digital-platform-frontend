import { cacheLife } from "next/cache";
import { api, type HomePayload } from "@/shared/api/client";
import { associationApi } from "@/modules/association/api";

const PUBLIC_LIFE = { stale: 60, revalidate: 60, expire: 3600 } as const;

export async function getPublicHome(): Promise<HomePayload> {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return api.home();
}

export async function getPublicMeta() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return api.meta();
}

export async function getPublicOffices() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return api.offices();
}

export async function getPublicLeadership() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return api.leadership();
}

export async function getPublicServices(page = 1, limit = 9) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return api.services({ page, limit });
}

export async function getPublicService(slug: string) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  try {
    return await api.service(slug);
  } catch {
    return null;
  }
}

export async function getPublicEvents(page = 1, limit = 4) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return api.events({ page, limit });
}

export async function getPublicPage(slug: string) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  try {
    return await associationApi.page(slug);
  } catch {
    return null;
  }
}

export async function getPublicDirectory(params: {
  page?: number;
  limit?: number;
  zone?: string;
  q?: string;
  class?: string;
}) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.directory(params);
}

export async function getPublicGallery() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.gallery();
}

export async function getPublicMinutes() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.minutes();
}

export async function getPublicBulletin() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.bulletin();
}

export async function getPublicFairs() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.fairs();
}

export async function getPublicSeminars() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.seminars();
}

export async function getPublicExportStats() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.exportStats();
}

export async function getPublicContacts(kind: "EMBASSY" | "COUNSELOR") {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.contacts(kind);
}

export async function getPublicLinks() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.links();
}

export async function getPublicOfficials(code: string) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  try {
    return await associationApi.officials(code);
  } catch {
    return null;
  }
}

export async function getPublicElection() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.election();
}

export async function getPublicVoters() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return associationApi.voters();
}
