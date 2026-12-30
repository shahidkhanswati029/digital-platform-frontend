export type AdminNavItem = {
  href: string;
  label: string;
  description: string;
  group: "core" | "people" | "content" | "presence" | "system";
};

/** Admin console — manage the association (not the member self-service portal). */
export const adminNav: AdminNavItem[] = [
  { href: "/admin", label: "Overview", description: "Operations pulse", group: "core" },
  { href: "/admin/users", label: "Users", description: "Accounts, roles and invites", group: "core" },
  { href: "/admin/membership/applications", label: "Applications", description: "Approve & invite members", group: "core" },
  { href: "/admin/directory", label: "Directory", description: "North and South members", group: "core" },
  { href: "/admin/inbox", label: "Public inbox", description: "Buyer, fair & contact messages", group: "core" },
  { href: "/admin/analytics", label: "Analytics", description: "Charts & trends", group: "core" },
  { href: "/admin/leadership", label: "Leadership", description: "Seats, staff and committees", group: "people" },
  { href: "/admin/pages", label: "Pages", description: "Association and service articles", group: "content" },
  { href: "/admin/chrome", label: "Page chrome", description: "Titles, subtitles and hub cards", group: "content" },
  { href: "/admin/services", label: "Services", description: "Offerings catalog", group: "content" },
  { href: "/admin/events", label: "Events", description: "Publish association dates", group: "content" },
  { href: "/admin/gallery", label: "Gallery", description: "Photo albums and captions", group: "content" },
  { href: "/admin/minutes", label: "Minutes", description: "Meeting records and files", group: "content" },
  { href: "/admin/bulletin", label: "Bulletin", description: "Monthly issues and files", group: "content" },
  { href: "/admin/rd", label: "R&D", description: "Fairs, seminars, stats, contacts", group: "content" },
  { href: "/admin/election", label: "Election", description: "Notice and voters list", group: "content" },
  { href: "/admin/links", label: "Links", description: "Important public links", group: "content" },
  { href: "/admin/offices", label: "Offices", description: "Regions and presence", group: "presence" },
  { href: "/admin/media", label: "Media library", description: "Images and documents", group: "system" },
  { href: "/admin/settings/site", label: "Site settings", description: "Brand, images and social links", group: "system" },
  { href: "/admin/audit", label: "Audit log", description: "Who changed what", group: "system" },
];
