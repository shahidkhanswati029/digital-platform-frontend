import { getPublicHome } from "@/shared/api/public-data";
import type { HomePayload } from "@/shared/api/client";

export type { HomePayload };

export async function getHome(): Promise<HomePayload> {
  return getPublicHome();
}
