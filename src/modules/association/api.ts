import { api, type ApiResponse } from "@/shared/api/client";
import { cachedGetJson } from "@/shared/api/http";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function getJson<T>(path: string): Promise<T> {
  const json = await cachedGetJson<ApiResponse<T>>(`${API_BASE}${path}`);
  return json.data;
}

async function getPaginated<T>(path: string) {
  return cachedGetJson<ApiResponse<T>>(`${API_BASE}${path}`);
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json()) as ApiResponse<T> & { error?: { message?: string } };
  if (!res.ok) throw new Error(json.error?.message || `API ${path} failed: ${res.status}`);
  return json.data;
}

export type CmsPage = {
  slug: string;
  section: string;
  title: string;
  summary: string;
  body: string;
};

export type DirectoryMember = {
  id: string;
  zone: "NORTH" | "SOUTH";
  membershipClass: "CORPORATE" | "ASSOCIATE";
  memberNo: string;
  contactPerson: string;
  companyName: string;
  address: string;
  landline: string;
  cell: string;
  email: string;
};

export const associationApi = {
  page: (slug: string) => getJson<CmsPage>(`/public/association/pages/${slug}`),
  directory: (params: { page?: number; limit?: number; zone?: string; q?: string; class?: string } = {}) => {
    const q = new URLSearchParams();
    if (params.page) q.set("page", String(params.page));
    q.set("limit", String(params.limit ?? 20));
    if (params.zone) q.set("zone", params.zone);
    if (params.q) q.set("q", params.q);
    if (params.class) q.set("class", params.class);
    return getPaginated<DirectoryMember[]>(`/public/association/directory?${q.toString()}`);
  },
  gallery: () =>
    getJson<Array<{ id: string; title: string; caption: string; imageUrl: string; album: string }>>(
      "/public/association/gallery"
    ),
  minutes: () =>
    getJson<Array<{ id: string; title: string; heldOn: string; venue: string; summary: string }>>(
      "/public/association/minutes"
    ),
  bulletin: () =>
    getJson<Array<{ id: string; title: string; month: number; year: number; summary: string }>>(
      "/public/association/bulletin"
    ),
  fairs: () =>
    getJson<Array<{ id: string; name: string; city: string; country: string; description: string }>>(
      "/public/association/fairs"
    ),
  seminars: () =>
    getJson<Array<{ id: string; title: string; heldOn: string; location: string; summary: string }>>(
      "/public/association/seminars"
    ),
  exportStats: () =>
    getJson<
      Array<{
        id: string;
        periodLabel: string;
        commodity: string;
        unit: string;
        qtyPrev: string;
        valuePrev: string;
        qtyCurr: string;
        valueCurr: string;
        qtyChange: string;
        valueChange: string;
      }>
    >("/public/association/export-stats"),
  contacts: (kind: "EMBASSY" | "COUNSELOR") =>
    getJson<
      Array<{
        id: string;
        country: string;
        name: string;
        personName: string;
        designation: string;
        city: string;
        address: string;
        phone: string;
        website: string;
      }>
    >(`/public/association/trade-contacts?kind=${kind}`),
  links: () =>
    getJson<Array<{ id: string; title: string; url: string; category: string }>>(
      "/public/association/links"
    ),
  currency: () =>
    getJson<Array<{ code: string; label: string; rate: string; source: string }>>(
      "/public/association/currency"
    ),
  officials: (code: string) =>
    getJson<{
      code: string;
      name: string;
      term: string;
      people: Array<{ id: string; name: string; title: string; company: string }>;
    }>(`/public/association/officials/${code}`),
  officialGroups: () =>
    getJson<Array<{ code: string; name: string; term: string }>>("/public/association/officials"),
  election: () => getJson<{ title: string; body: string } | null>("/public/association/election"),
  voters: (cls?: string) =>
    getJson<Array<{ id: string; membershipClass: string; sr: number; companyName: string; representative: string }>>(
      `/public/association/voters${cls ? `?class=${cls}` : ""}`
    ),
  search: (q: string) =>
    getJson<{
      members: DirectoryMember[];
      pages: CmsPage[];
      services: Array<{ slug: string; title: string; summary: string }>;
    }>(`/public/association/search?q=${encodeURIComponent(q)}`),
  inquiry: (body: Record<string, string>) =>
    postJson<{ id: string; message: string }>("/public/association/buyer/inquiry", body),
  tradeFair: (body: Record<string, string>) =>
    postJson<{ id: string; message: string }>("/public/association/buyer/trade-fair", body),
  contact: (body: Record<string, string>) =>
    postJson<{ id: string; message: string }>("/public/association/contact", body),
};

export { api };
