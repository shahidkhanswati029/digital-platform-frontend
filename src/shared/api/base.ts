/** API root used by every frontend request. Always ends with /api. */
export function getApiBase() {
  const raw = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").trim().replace(/\/$/, "");
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}
