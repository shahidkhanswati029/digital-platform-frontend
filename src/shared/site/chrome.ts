import type { SiteChromePage, SiteHubCard, SiteMeta } from "@/shared/api/client";

export const DEFAULT_PAGES: Record<string, SiteChromePage> = {
  gallery: { title: "Photo Gallery", subtitle: "Association, industry and member activity.", eyebrow: "Association" },
  minutes: { title: "Minutes of Meeting", subtitle: "AGM and executive board records.", eyebrow: "Association" },
  bulletin: { title: "Monthly Bulletin", subtitle: "Association bulletin archive for members and partners.", eyebrow: "Services" },
  directory: {
    title: "Member directory",
    subtitle: "Search Northern and Southern zone members by company, contact or membership ID.",
    eyebrow: "Directory",
  },
  offices: {
    title: "Regional offices",
    subtitle: "North operates from Sialkot. South & Central share Karachi.",
    eyebrow: "Presence",
  },
  contact: { title: "Contact us", subtitle: "North in Sialkot · South & Central in Karachi.", eyebrow: "Secretariat" },
  search: { title: "Search", subtitle: "Ask LGA or find members, pages and services.", eyebrow: "Directory" },
  election: { title: "Election 2026-28", subtitle: "Announcement of election and voters list.", eyebrow: "Election" },
  services: {
    title: "Services",
    subtitle: "Public overview — members see deeper detail inside the portal.",
    eyebrow: "What we offer",
  },
  membership: {
    title: "Memberships",
    subtitle: "New membership, classes, fees, renewal and the public members directory.",
    eyebrow: "Members",
  },
  leadership: {
    title: "Leadership",
    subtitle: "Secretariat, office bearers, zonal committees, chairmen and the 22-seat executive body.",
    eyebrow: "Governance",
  },
  rd: { title: "R&D Cell", subtitle: "Fairs, seminars, export statistics and trade contacts.", eyebrow: "Research" },
  links: { title: "Important Links", subtitle: "Government, trade and travel resources used by members.", eyebrow: "Resources" },
  fairs: { title: "Trade Fair and Exhibitions", subtitle: "Association participation and member pavilions.", eyebrow: "R&D Cell" },
  seminars: { title: "Work Seminars", subtitle: "Member meetings and works seminars.", eyebrow: "Research" },
  exports: { title: "Export Statistics", subtitle: "PBS leather commodities, July–May provisional figures.", eyebrow: "Research" },
  embassies: { title: "Foreign Embassies", subtitle: "Missions commonly engaged by exporters.", eyebrow: "Research" },
  counselors: { title: "Commercial Counsellors", subtitle: "Trade posts supporting member exporters.", eyebrow: "Research" },
  apply: { title: "Apply for membership", subtitle: "Submit your association application.", eyebrow: "Membership" },
};

export const DEFAULT_HUBS = {
  membership: [
    { href: "/membership/new", title: "New Membership", text: "Eligibility, documents and how to apply." },
    { href: "/membership/classes", title: "Membership Classes", text: "Corporate Class and Associate Class." },
    { href: "/membership/corporate", title: "Corporate Class", text: "Turnover criteria and published fees." },
    { href: "/membership/associate", title: "Associate Class", text: "Fees and eligibility for associate members." },
    { href: "/membership/fees", title: "Membership Fee", text: "Admission, annual and renewal rates." },
    { href: "/membership/renewal", title: "Renewal", text: "Annual fee procedure for both classes." },
    { href: "/directory", title: "Member Directory", text: "Northern and Southern zone member lists." },
    { href: "/apply", title: "Apply online", text: "Existing digital application — unchanged." },
  ],
  leadership: [
    { href: "/leadership/secretariat", title: "Secretariat", text: "North office in Sialkot and South & Central office in Karachi." },
    { href: "/leadership/officials/SEC_CENTRAL", title: "Central Secretariat", text: "Secretary General and central office staff in Karachi." },
    { href: "/leadership/officials/SEC_NORTH", title: "Northern Zone Secretariat", text: "Northern Zone secretariat at BASF Building, Sialkot." },
    { href: "/leadership/officials/SEC_SOUTH", title: "Southern Zone Secretariat", text: "Southern Zone secretariat in Karachi." },
    { href: "/leadership/office-bearers", title: "Office Bearers", text: "Chairman and principal officers of the association." },
    { href: "/leadership/executive-members", title: "Executive Members", text: "The fixed 22-seat executive body of the association." },
    { href: "/leadership/executive-committee", title: "Executive Committee", text: "Working committee guiding association priorities." },
    { href: "/leadership/officials/CHAIRMEN", title: "Chairmen", text: "Current chairman of the association." },
    { href: "/leadership/officials/FORMER_CHAIRMEN", title: "Former Chairmen", text: "Past chairmen of the association." },
    { href: "/leadership/officials/FOUNDERS", title: "Founder Members", text: "Founding members of the trade body." },
    { href: "/leadership/officials/OB_CENTRAL", title: "Central 2026-2028", text: "Central office bearers for the current term." },
    { href: "/leadership/officials/OB_NORTH", title: "Northern Zone 2026-2028", text: "Northern Zone office bearers." },
    { href: "/leadership/officials/OB_SOUTH", title: "Southern Zone 2026-2028", text: "Southern Zone office bearers." },
    { href: "/leadership/officials/EC_CENTRAL", title: "Central Executive Committee", text: "Central executive committee for 2026-2028." },
    { href: "/leadership/officials/EC_NORTH", title: "Northern Executive Committee", text: "Northern Zone executive committee for 2026-2028." },
    { href: "/leadership/officials/EC_SOUTH", title: "Southern Executive Committee", text: "Southern Zone executive committee for 2026-2028." },
    { href: "/leadership/officials/SC_CENTRAL", title: "Central Sub-Committees", text: "Central sub-committees for 2026-2028." },
    { href: "/leadership/officials/SC_NORTH", title: "Northern Sub-Committees", text: "Northern Zone sub-committees for 2026-2028." },
    { href: "/leadership/officials/SC_SOUTH", title: "Southern Sub-Committees", text: "Southern Zone sub-committees for 2026-2028." },
  ],
  rd: [
    { href: "/rd/fairs", title: "Trade Fair and Exhibitions", text: "International and local fairs with member pavilions." },
    { href: "/rd/seminars", title: "Work Seminars", text: "Member meetings and works seminars." },
    { href: "/rd/exports", title: "Export Statistics", text: "PBS leather commodities, July–May provisional figures." },
    { href: "/rd/embassies", title: "Foreign Embassies in Pakistan", text: "Missions commonly engaged by exporters." },
    { href: "/rd/counselors", title: "Pakistan Commercial Counsellors Abroad", text: "Trade posts supporting member exporters." },
  ],
} as const;

export function pageChrome(meta: SiteMeta | null | undefined, key: string): SiteChromePage {
  return meta?.chrome?.pages?.[key] || DEFAULT_PAGES[key] || { title: key, subtitle: "", eyebrow: meta?.defaultEyebrow || "LGA Digital" };
}

export function hubCards(meta: SiteMeta | null | undefined, key: keyof typeof DEFAULT_HUBS): SiteHubCard[] {
  const stored = meta?.chrome?.hubs?.[key];
  return stored?.length ? stored : [...DEFAULT_HUBS[key]];
}

export function siteImage(meta: SiteMeta | null | undefined, key: keyof SiteMeta, fallback: string) {
  const value = meta?.[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}
