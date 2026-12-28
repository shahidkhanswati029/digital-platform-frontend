import type { AuthUser } from "@/modules/auth/api";
import type { PaginationMeta } from "@/shared/ui/Pagination";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type ApiOk<T> = { success: true; data: T; meta?: PaginationMeta };
type ApiErr = { success: false; error: { message: string; code?: string } };

export type Paginated<T> = { data: T; meta?: PaginationMeta };

const memberInflight = new Map<string, Promise<Paginated<unknown>>>();

async function memberFetch<T>(path: string, init?: RequestInit): Promise<Paginated<T>> {
  const method = (init?.method || "GET").toUpperCase();
  const key = `${method}:${path}`;

  if (method === "GET" && memberInflight.has(key)) {
    return memberInflight.get(key) as Promise<Paginated<T>>;
  }

  const request = (async () => {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
    });

    const json = (await res.json()) as ApiOk<T> | ApiErr;
    if (!res.ok || !json.success) {
      const message =
        !json.success && json.error?.message
          ? json.error.message
          : `Request failed (${res.status})`;
      const err = new Error(message) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    return { data: json.data, meta: json.meta };
  })();

  if (method === "GET") {
    memberInflight.set(key, request as Promise<Paginated<unknown>>);
    request.finally(() => memberInflight.delete(key));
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

export type MemberOverview = {
  user: AuthUser & { createdAt?: string; lastLoginAt?: string | null };
  brand: string;
  shortName: string;
  application: {
    id: string;
    companyName: string;
    status: string;
    regionCode: string;
    createdAt: string;
  } | null;
  upcomingEvents: Array<{
    id: string;
    title: string;
    location: string;
    startsAt: string;
    mode: string;
  }>;
  services: Array<{ id: string; slug: string; title: string; summary: string }>;
  stats: {
    eventsUpcoming: number;
    servicesAvailable: number;
    applicationStatus: string;
  };
};

export const memberApi = {
  overview: async () => (await memberFetch<MemberOverview>("/member/overview")).data,
  profile: async () => (await memberFetch<AuthUser>("/member/profile")).data,
  updateProfile: async (body: { fullName: string }) =>
    (
      await memberFetch<AuthUser>("/member/profile", {
        method: "PATCH",
        body: JSON.stringify(body),
      })
    ).data,
  changePassword: async (body: { currentPassword: string; newPassword: string }) =>
    (
      await memberFetch<{ message: string }>("/member/profile/password", {
        method: "POST",
        body: JSON.stringify(body),
      })
    ).data,
  application: async () =>
    (
      await memberFetch<{
        latest: Record<string, unknown> | null;
        history: Array<Record<string, unknown>>;
      }>("/member/application")
    ).data,
  events: (params: { page?: number; limit?: number } = {}) =>
    memberFetch<
      Array<{
        id: string;
        title: string;
        description: string;
        location: string;
        mode: string;
        startsAt: string;
      }>
    >(withQuery("/member/events", { page: params.page, limit: params.limit ?? 8 })),
  services: (params: { page?: number; limit?: number } = {}) =>
    memberFetch<Array<{ id: string; slug: string; title: string; summary: string; body: string }>>(
      withQuery("/member/services", { page: params.page, limit: params.limit ?? 9 })
    ),

  analytics: async () =>
    (
      await memberFetch<{
        applicationStatus: Array<{ name: string; value: number }>;
        applicationProgress: Array<{ name: string; value: number; active?: boolean }>;
        eventsByMode: Array<{ name: string; value: number }>;
        eventsByLocation: Array<{ name: string; value: number }>;
        servicesByAudience: Array<{ name: string; value: number }>;
        timeline: Array<{ date: string; label: string; companyName: string }>;
        summary: {
          applicationsCount: number;
          eventsUpcoming: number;
          servicesAvailable: number;
          latestStatus: string;
          accountAgeDays: number;
        };
      }>("/member/analytics")
    ).data,

  notifications: (params: { page?: number; limit?: number } = {}) =>
    memberFetch<
      Array<{
        id: string;
        type: string;
        title: string;
        body: string;
        link: string;
        readAt: string | null;
        createdAt: string;
      }>
    >(withQuery("/member/notifications", { page: params.page, limit: params.limit ?? 20 })),

  markNotificationRead: async (id: string) =>
    (await memberFetch<{ ok: boolean }>(`/member/notifications/${id}/read`, { method: "POST" }))
      .data,

  markAllNotificationsRead: async () =>
    (await memberFetch<{ ok: boolean }>("/member/notifications/read-all", { method: "POST" })).data,

  registerDeviceToken: async (token: string, platform = "web") =>
    (
      await memberFetch<{ ok: boolean; firebaseConfigured: boolean }>(
        "/member/notifications/device-token",
        {
          method: "POST",
          body: JSON.stringify({ token, platform }),
        }
      )
    ).data,
};

/** Member dashboard roles only (not admin/secretariat). */
export function isMemberPortalRole(user: AuthUser | null | undefined) {
  if (!user) return false;
  return ["MEMBER", "EXECUTIVE", "OFFICE_BEARER"].includes(user.role);
}

/** Route each role to its own dashboard. */
export function defaultHomeForRole(user: AuthUser) {
  if (user.role === "ADMIN" || user.role === "SECRETARIAT") return "/admin";
  if (isMemberPortalRole(user)) return "/member";
  return "/";
}
