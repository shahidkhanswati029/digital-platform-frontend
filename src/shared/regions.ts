export type ApplicationRegionCode = "NORTH_CENTRAL" | "SOUTH";

const NORTH_TAGLINE = "North in Sialkot · South & Central in Karachi.";
const PREVIOUS_TAGLINE = "North & Central in Sialkot · South in Karachi.";

/** Application region codes stay stable. North is Sialkot; South & Central is Karachi. */
export function applicationRegionLabel(code: string) {
  if (code === "SOUTH") return "South & Central — Karachi";
  return "North — Sialkot";
}

export function displayRegionName(code: string, fallback = "") {
  if (code === "NORTH_CENTRAL" || code === "Sialkot") return "North";
  if (code === "SOUTH" || code === "Karachi") return "South & Central";
  return fallback;
}

export function displayRegionDescription(code: string, fallback = "") {
  if (code === "NORTH_CENTRAL" || code === "Sialkot") return "North — office in Sialkot.";
  if (code === "SOUTH" || code === "Karachi") return "South and Central — office in Karachi.";
  return fallback;
}

export function displayOfficeRegionLabel(city: string, fallback = "") {
  return displayRegionName(city, fallback);
}

export function displayTagline(tagline: string) {
  if (!tagline || tagline === PREVIOUS_TAGLINE) return NORTH_TAGLINE;
  return tagline;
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
