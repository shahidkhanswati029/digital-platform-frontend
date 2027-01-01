import type { AuthUser } from "@/modules/auth/api";
import type { PaginationMeta } from "@/shared/ui/Pagination";

import { getApiBase } from "@/shared/api/base";
import { apiFetch } from "@/shared/api/request";


type ApiOk<T> = { success: true; data: T; meta?: PaginationMeta };
type ApiErr = { success: false; error: { message: string; code?: string } };

export type Paginated<T> = { data: T; meta?: PaginationMeta };

const adminInflight = new Map<string, Promise<Paginated<unknown>>>();

async function adminFetch<T>(path: string, init?: RequestInit): Promise<Paginated<T>> {
  const method = (init?.method || "GET").toUpperCase();
  const key = `${method}:${path}`;

  if (method === "GET" && adminInflight.has(key)) {
    return adminInflight.get(key) as Promise<Paginated<T>>;
  }

  const request = (async () => {
    const json = await apiFetch<ApiOk<T> | ApiErr>(`${getApiBase()}${path}`, {
      ...init,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });
    if (!json.success) {
      throw new Error(json.error?.message || "Request failed");
    }
    return { data: json.data, meta: json.meta };
  })();

  if (method === "GET") {
    adminInflight.set(key, request as Promise<Paginated<unknown>>);
    request.finally(() => adminInflight.delete(key));
  }

  return request;
}

function withQuery(path: string, params: Record<string, string | number | undefined>) {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    q.set(key, String(value));
  }
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
}

export type AdminOverview = {
  brand: string;
  shortName: string;
  stats: {
    applicationsTotal: number;
    applicationsSubmitted: number;
    applicationsUnderReview: number;
    applicationsApproved: number;
    seatsActive: number;
    eventsScheduled: number;
    servicesPublished: number;
    officesCount: number;
    usersActive: number;
  };
  recentApplications: Array<{
    id: string;
    fullName: string;
    email: string;
    companyName: string;
    regionCode: string;
    status: string;
    createdAt: string;
  }>;
  upcomingEvents: Array<{
    id: string;
    title: string;
    location: string;
    startsAt: string;
    status: string;
  }>;
};

export type MembershipApplication = {
  id: string;
  fullName: string;
  email: string;
  companyName: string;
  phone: string;
  regionCode: string;
  yearsInBusiness: number;
  address: string;
  status: "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export const adminApi = {
  overview: async () => (await adminFetch<AdminOverview>("/admin/overview")).data,

  applications: (params: { status?: string; region?: string; q?: string; page?: number; limit?: number } = {}) =>
    adminFetch<MembershipApplication[]>(
      withQuery("/admin/membership/applications", {
        status: params.status,
        region: params.region,
        q: params.q,
        page: params.page,
        limit: params.limit ?? 10,
      })
    ),

  updateApplication: async (
    id: string,
    body: { status?: MembershipApplication["status"]; notes?: string }
  ) =>
    (
      await adminFetch<{
        application: MembershipApplication;
        invite: {
          email: string;
          message: string;
          sent?: boolean;
          setPasswordUrl?: string;
        } | null;
      }>(`/admin/membership/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      })
    ).data,

  resendInvite: async (id: string) =>
    (
      await adminFetch<{ email: string; message: string; sent?: boolean; setPasswordUrl?: string }>(
        `/admin/membership/applications/${id}/invite`,
        { method: "POST", body: "{}" }
      )
    ).data,

  leadership: (params: { page?: number; limit?: number; q?: string; category?: string } = {}) =>
    adminFetch<{
      seats: Array<Record<string, unknown>>;
      secretariat: Array<Record<string, unknown>>;
    }>(
      withQuery("/admin/leadership", {
        page: params.page,
        limit: params.limit ?? 12,
        q: params.q,
        category: params.category,
      })
    ),

  events: (params: { page?: number; limit?: number; q?: string; status?: string; mode?: string } = {}) =>
    adminFetch<Array<Record<string, unknown>>>(
      withQuery("/admin/events", {
        page: params.page,
        limit: params.limit ?? 10,
        q: params.q,
        status: params.status,
        mode: params.mode,
      })
    ),

  createEvent: async (body: {
    title: string;
    description: string;
    location: string;
    mode?: "PHYSICAL" | "ONLINE" | "HYBRID";
    startsAt: string;
    endsAt?: string;
    status?: "DRAFT" | "SCHEDULED" | "COMPLETED" | "CANCELLED";
    notifyEmail?: boolean;
    notifyMembers?: boolean;
  }) =>
    (
      await adminFetch<{
        event: Record<string, unknown>;
        notifications: {
          members: number;
          inApp: number;
          email: number;
          push: number;
          firebase: boolean;
          pushMode?: string;
        } | null;
      }>("/admin/events", {
        method: "POST",
        body: JSON.stringify(body),
      })
    ).data,

  services: (params: { page?: number; limit?: number; q?: string; audience?: string; published?: string } = {}) =>
    adminFetch<Array<Record<string, unknown>>>(
      withQuery("/admin/services", {
        page: params.page,
        limit: params.limit ?? 10,
        q: params.q,
        audience: params.audience,
        published: params.published,
      })
    ),

  presence: async (params: { q?: string; region?: string } = {}) =>
    (
      await adminFetch<{
        offices: Array<Record<string, unknown>>;
        regions: Array<Record<string, unknown>>;
      }>(withQuery("/admin/presence", { q: params.q, region: params.region }))
    ).data,

  getSiteSettings: async () => (await adminFetch<Record<string, unknown>>("/admin/settings/site")).data,

  updateSiteSettings: async (body: Record<string, unknown>) =>
    (await adminFetch<Record<string, unknown>>("/admin/settings/site", {
      method: "PATCH",
      body: JSON.stringify(body),
    })).data,

  inbox: async (params: { q?: string; type?: string } = {}) =>
    (
      await adminFetch<{
        inquiries: Array<Record<string, unknown>>;
        fairRequests: Array<Record<string, unknown>>;
        contacts: Array<Record<string, unknown>>;
      }>(withQuery("/admin/association/inbox", { q: params.q, type: params.type }))
    ).data,

  users: (params: { page?: number; limit?: number; q?: string; role?: string; status?: string } = {}) =>
    adminFetch<Array<Record<string, unknown>>>(
      withQuery("/admin/users", {
        page: params.page,
        limit: params.limit ?? 12,
        q: params.q,
        role: params.role,
        status: params.status,
      })
    ),

  createUser: async (body: Record<string, unknown>) =>
    (await adminFetch<{ user: Record<string, unknown>; invite: { sent?: boolean; message?: string } | null }>("/admin/users", {
      method: "POST",
      body: JSON.stringify(body),
    })).data,

  updateUser: async (id: string, body: Record<string, unknown>) =>
    (await adminFetch<Record<string, unknown>>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    })).data,

  inviteUser: async (id: string) =>
    (await adminFetch<{ sent?: boolean; message?: string }>(`/admin/users/${id}/invite`, {
      method: "POST",
      body: "{}",
    })).data,

  deleteUser: async (id: string) =>
    (await adminFetch<{ id: string }>(`/admin/users/${id}`, { method: "DELETE" })).data,

  media: async (params: { q?: string; kind?: string } = {}) =>
    (await adminFetch<Array<Record<string, unknown>>>(withQuery("/admin/media", params))).data,

  uploadMedia: async (body: Record<string, unknown>) =>
    (await adminFetch<Record<string, unknown>>("/admin/media", {
      method: "POST",
      body: JSON.stringify(body),
    })).data,

  updateMedia: async (id: string, body: Record<string, unknown>) =>
    (await adminFetch<Record<string, unknown>>(`/admin/media/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    })).data,

  deleteMedia: async (id: string) =>
    (await adminFetch<{ id: string }>(`/admin/media/${id}`, { method: "DELETE" })).data,

  content: (resource: string, params: Record<string, string | number | undefined> = {}) =>
    adminFetch<Array<Record<string, unknown>>>(
      withQuery(`/admin/content/${resource}`, {
        page: params.page,
        limit: params.limit ?? 20,
        q: params.q,
        published: params.published,
        zone: params.zone,
        kind: params.kind,
      })
    ),

  createContent: async (resource: string, body: Record<string, unknown>) =>
    (await adminFetch<Record<string, unknown>>(`/admin/content/${resource}`, {
      method: "POST",
      body: JSON.stringify(body),
    })).data,

  updateContent: async (resource: string, id: string, body: Record<string, unknown>) =>
    (await adminFetch<Record<string, unknown>>(`/admin/content/${resource}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    })).data,

  deleteContent: async (resource: string, id: string) =>
    (await adminFetch<{ id: string }>(`/admin/content/${resource}/${id}`, { method: "DELETE" })).data,

  updateInbox: async (kind: string, id: string, body: { status: string }) =>
    (await adminFetch<Record<string, unknown>>(`/admin/association/inbox/${kind}/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    })).data,

  audit: (params: { page?: number; limit?: number; q?: string } = {}) =>
    adminFetch<Array<Record<string, unknown>>>(
      withQuery("/admin/audit", {
        page: params.page,
        limit: params.limit ?? 20,
        q: params.q,
      })
    ),

  analytics: async (params: { region?: string; status?: string; eventStatus?: string } = {}) =>
    (
      await adminFetch<{
        applicationsByStatus: Array<{ name: string; value: number }>;
        applicationsByRegion: Array<{ name: string; value: number }>;
        applicationsByMonth: Array<{ month: string; label: string; count: number }>;
        usersByRole: Array<{ name: string; value: number }>;
        usersByStatus: Array<{ name: string; value: number }>;
        eventsByMode: Array<{ name: string; value: number }>;
        eventsByStatus: Array<{ name: string; value: number }>;
        seatsByCategory: Array<{ name: string; value: number }>;
        servicesByAudience: Array<{ name: string; value: number }>;
        servicesPublishState: Array<{ name: string; value: number }>;
        officesByRegion: Array<{ name: string; value: number }>;
        pipeline: Array<{ name: string; value: number }>;
        totals: Record<string, number>;
      }>(withQuery("/admin/analytics", {
        region: params.region,
        status: params.status,
        eventStatus: params.eventStatus,
      }))
    ).data,
};

export function isAdminRole(user: AuthUser | null | undefined) {
  return Boolean(user && (user.role === "ADMIN" || user.role === "SECRETARIAT"));
}
