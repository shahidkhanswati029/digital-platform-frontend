/**
 * Auth API client — talks only to the Express /auth module.
 * credentials: "include" sends/receives the httpOnly JWT cookie.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  status: string;
};

type ApiOk<T> = { success: true; data: T };
type ApiErr = { success: false; error: { message: string; code?: string } };

let meCache: { expires: number; value: { user: AuthUser } } | null = null;
let meInflight: Promise<{ user: AuthUser }> | null = null;

export function clearAuthCache() {
  meCache = null;
  meInflight = null;
}

async function authFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    credentials: "include",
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
    throw new Error(message);
  }
  return json.data;
}

export const authApi = {
  login: async (email: string, password: string) => {
    const data = await authFetch<{ user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    meCache = { expires: Date.now() + 15_000, value: data };
    return data;
  },

  logout: async () => {
    const data = await authFetch<{ message: string }>("/auth/logout", {
      method: "POST",
      body: "{}",
    });
    clearAuthCache();
    return data;
  },

  me: async () => {
    if (meCache && meCache.expires > Date.now()) return meCache.value;
    if (meInflight) return meInflight;
    meInflight = authFetch<{ user: AuthUser }>("/auth/me")
      .then((data) => {
        meCache = { expires: Date.now() + 15_000, value: data };
        return data;
      })
      .finally(() => {
        meInflight = null;
      });
    return meInflight;
  },

  forgotPassword: (email: string) =>
    authFetch<{ message: string; devResetUrl?: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    authFetch<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),
};
