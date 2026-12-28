/** Auth module — login, forgot/reset password, JWT cookie session. */
export const authModule = {
  name: "auth",
  status: "active" as const,
};

export { authApi } from "./api";
export type { AuthUser } from "./api";
