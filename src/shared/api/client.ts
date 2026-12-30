import { getApiBase } from "@/shared/api/base";
import { cachedGetJson } from "@/shared/api/http";
import { apiFetch } from "@/shared/api/request";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
};

async function getJson<T>(path: string): Promise<T> {
  const json = await cachedGetJson<ApiResponse<T>>(`${getApiBase()}${path}`);
  return json.data;
}

async function getPaginated<T>(
  path: string
): Promise<{ data: T; meta?: ApiResponse<T>["meta"] }> {
  const json = await cachedGetJson<ApiResponse<T>>(`${getApiBase()}${path}`);
  return { data: json.data, meta: json.meta };
}

export type SiteChromePage = {
  title: string;
  subtitle: string;
  eyebrow: string;
};

export type SiteHubCard = {
  href: string;
  title: string;
  text: string;
};

export type SiteMeta = {
  brand: string;
  shortName: string;
  tagline: string;
  executiveSeatCount: number;
  logoUrl?: string;
  logoAlt?: string;
  faviconUrl?: string;
  shareImageUrl?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  loginImageUrl?: string;
  loginImageAlt?: string;
  technicalImageUrl?: string;
  technicalImageAlt?: string;
  garmentsImageUrl?: string;
  garmentsImageAlt?: string;
  officesImageUrl?: string;
  officesImageAlt?: string;
  leadershipImageUrl?: string;
  leadershipImageAlt?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  footerStrapline?: string;
  homeHeroEyebrow?: string;
  homeApplyLabel?: string;
  homeLoginLabel?: string;
  homeRegionsHeading?: string;
  homeLeadershipLabel?: string;
  homeTechnicalLabel?: string;
  homeTechnicalHeading?: string;
  homeServicesLabel?: string;
  homeServicesHeading?: string;
  loginTitle?: string;
  loginSubtitle?: string;
  defaultEyebrow?: string;
  announcement?: string;
  announcementEnabled?: boolean;
  chrome?: {
    pages?: Record<string, SiteChromePage>;
    hubs?: {
      membership?: SiteHubCard[];
      leadership?: SiteHubCard[];
      rd?: SiteHubCard[];
    };
    nav?: Record<string, string>;
  };
};

export type HomePayload = {
  meta: SiteMeta;
  regions: Array<{ id: string; code: string; name: string; description: string }>;
  offices: Array<{
    id: string;
    city: string;
    regionLabel: string;
    addressLine1: string;
    addressLine2?: string;
    phone: string;
    email: string;
    mapUrl?: string;
    contactPerson?: string;
    fax?: string;
    imageUrl?: string;
  }>;
  leadership: {
    officeBearers: Array<{
      id: string;
      seatNumber: number;
      title: string;
      name: string;
      category: string;
    }>;
    executiveSeatCount: number;
  };
  services: Array<{
    id: string;
    slug: string;
    title: string;
    summary: string;
  }>;
  upcomingEvents: Array<{
    id: string;
    slug: string;
    title: string;
    location: string;
    startsAt: string;
  }>;
  taStages: string[];
  currency?: Array<{ code: string; label: string; rate: string; source: string }>;
  links?: Array<{ id: string; title: string; url: string; category: string }>;
  about?: { title: string; summary: string; body: string } | null;
};

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const json = await apiFetch<ApiResponse<T>>(`${getApiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return json.data;
}

/** Thin API facade — feature modules call this, never hardcode fetch URLs. */
export const api = {
  modules: () => getJson<Array<Record<string, unknown>>>("/modules"),
  home: () => getJson<HomePayload>("/public/home"),
  meta: () => getJson<HomePayload["meta"]>("/public/meta"),
  offices: () => getJson<HomePayload["offices"]>("/public/offices"),
  leadership: () =>
    getJson<{
      secretariat: Array<Record<string, string>>;
      officeBearers: Array<Record<string, string | number>>;
      executiveMembers: Array<Record<string, string | number>>;
      executiveCommittee: Array<Record<string, string | number>>;
    }>("/public/leadership"),
  services: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return getPaginated<
      Array<{ id: string; slug: string; title: string; summary: string; body: string }>
    >(`/public/services${qs ? `?${qs}` : ""}`);
  },
  service: (slug: string) =>
    getJson<{ id: string; slug: string; title: string; summary: string; body: string }>(
      `/public/services/${slug}`
    ),
  events: (params?: { page?: number; limit?: number }) => {
    const q = new URLSearchParams();
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return getPaginated<
      Array<{
        id: string;
        slug: string;
        title: string;
        description: string;
        location: string;
        mode: string;
        startsAt: string;
      }>
    >(`/public/events/upcoming${qs ? `?${qs}` : ""}`);
  },
  applyMembership: (payload: {
    fullName: string;
    email: string;
    companyName: string;
    phone: string;
    regionCode: "NORTH_CENTRAL" | "SOUTH";
    yearsInBusiness: number;
    address: string;
  }) =>
    postJson<{ id: string; status: string; message: string }>("/membership/applications", payload),
};
