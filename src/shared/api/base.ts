const DEFAULT_API = "http://localhost:4000/api";

/** Repair a backend API root and always end with /api. */
export function normalizeApiBase(value?: string) {
  let raw = (value || DEFAULT_API).trim().replace(/\/+$/, "");
  // Vercel env values are sometimes saved as https:/host, with one slash.
  raw = raw.replace(/^(https?):\/(?!\/)/i, "$1://");
  if (!/^https?:\/\//i.test(raw)) {
    raw = `https://${raw.replace(/^\/+/, "")}`;
  }
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

/** Absolute backend API root. Used by server rendering and the /api rewrite. */
export function getBackendApiBase() {
  return normalizeApiBase(process.env.NEXT_PUBLIC_API_URL);
}

/**
 * API root used by frontend requests.
 * The browser stays on this site's domain; Next.js proxies /api to the backend.
 * Server rendering calls the backend directly.
 */
export function getApiBase() {
  if (typeof window !== "undefined") return "/api";
  return getBackendApiBase();
}
