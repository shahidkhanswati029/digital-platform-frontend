export type ApplicationRegionCode = "NORTH_CENTRAL" | "SOUTH";

/** Application region codes stay stable. North & Central is one region; South is separate. */
export function applicationRegionLabel(code: string) {
  if (code === "SOUTH") return "South — Karachi";
  return "North & Central — Sialkot";
}

export const OFFICIAL_OFFICE_CONTACTS: Record<
  string,
  { contact: string; fax?: string; mapUrl?: string }
> = {
  Karachi: {
    contact: "Mr. Muhammad Iqbal Awan (Secretary General)",
    mapUrl: "https://goo.gl/maps/77nUU72BKK8Rts9V6",
  },
  Sialkot: {
    contact: "Mr. Yasir Khalid (Secretary)",
    fax: "+92-52-3254400",
  },
};
