import { cacheLife } from "next/cache";
import { api, type HomePayload } from "@/shared/api/client";
import { associationApi } from "@/modules/association/api";

const PUBLIC_LIFE = { stale: 60, revalidate: 60, expire: 3600 } as const;

const EMPTY_HOME: HomePayload = {
  meta: {
    brand: "Leather Garments Association",
    shortName: "LGA",
    tagline: "North in Sialkot · South & Central in Karachi.",
    executiveSeatCount: 22,
    logoUrl: "/images/plgmea-logo.png",
    heroImageUrl: "/images/hero-leather-atelier.jpg",
    loginImageUrl: "/images/hero-leather-atelier.jpg",
    technicalImageUrl: "/images/section-technical.jpg",
    garmentsImageUrl: "/images/section-garments.jpg",
    officesImageUrl: "/images/section-offices.jpg",
    leadershipImageUrl: "/images/section-leadership.jpg",
    facebookUrl: "https://www.facebook.com/PLGMEA",
    instagramUrl: "https://www.instagram.com/plgmea/",
  },
  regions: [],
  offices: [],
  leadership: { officeBearers: [], executiveSeatCount: 22 },
  services: [],
  upcomingEvents: [],
  taStages: [],
  currency: [],
  links: [],
  about: null,
};

function emptyPage<T>(limit = 20) {
  return {
    data: [] as T[],
    meta: { page: 1, limit, total: 0, totalPages: 1, hasMore: false },
  };
}

async function readOr<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await loader();
  } catch {
    return fallback;
  }
}

export async function getPublicHome(): Promise<HomePayload> {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => api.home(), EMPTY_HOME);
}

export async function getPublicMeta() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => api.meta(), EMPTY_HOME.meta);
}

export async function getPublicOffices() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => api.offices(), []);
}

export async function getPublicLeadership() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => api.leadership(), {
    secretariat: [],
    officeBearers: [],
    executiveMembers: [],
    executiveCommittee: [],
  });
}

export async function getPublicServices(page = 1, limit = 9) {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => api.services({ page, limit }), emptyPage(limit));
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
  return readOr(() => api.events({ page, limit }), emptyPage(limit));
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
  return readOr(() => associationApi.directory(params), {
    success: true,
    ...emptyPage(params.limit ?? 20),
  });
}

export async function getPublicGallery() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.gallery(), []);
}

export async function getPublicMinutes() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.minutes(), []);
}

export async function getPublicBulletin() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.bulletin(), []);
}

export async function getPublicFairs() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.fairs(), []);
}

export async function getPublicSeminars() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.seminars(), []);
}

export async function getPublicExportStats() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.exportStats(), []);
}

export async function getPublicContacts(kind: "EMBASSY" | "COUNSELOR") {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.contacts(kind), []);
}

export async function getPublicLinks() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.links(), []);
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
  return readOr(() => associationApi.election(), null);
}

export async function getPublicVoters() {
  "use cache";
  cacheLife(PUBLIC_LIFE);
  return readOr(() => associationApi.voters(), []);
}
