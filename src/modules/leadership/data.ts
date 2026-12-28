import { getPublicLeadership } from "@/shared/api/public-data";

export async function getLeadership() {
  return getPublicLeadership();
}
