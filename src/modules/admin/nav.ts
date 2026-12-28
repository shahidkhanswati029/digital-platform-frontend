export type AdminNavItem = {
  href: string;
  label: string;
  description: string;
  group: "core" | "content" | "system";
};

/** Admin console — manage the association (not the member self-service portal). */
export const adminNav: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Overview",
    description: "Operations pulse",
    group: "core",
  },
  {
    href: "/admin/membership/applications",
    label: "Applications",
    description: "Approve & invite members",
    group: "core",
  },
  {
    href: "/admin/analytics",
    label: "Analytics",
    description: "Charts & trends",
    group: "core",
  },
  {
    href: "/admin/leadership",
    label: "Leadership",
    description: "Manage seats & staff",
    group: "content",
  },
  {
    href: "/admin/events",
    label: "Events",
    description: "Publish association dates",
    group: "content",
  },
  {
    href: "/admin/services",
    label: "Services",
    description: "Manage offerings catalog",
    group: "content",
  },
  {
    href: "/admin/offices",
    label: "Offices",
    description: "Regions & presence",
    group: "content",
  },
  {
    href: "/admin/inbox",
    label: "Public inbox",
    description: "Buyer, fair & contact messages",
    group: "core",
  },
  {
    href: "/admin/settings/site",
    label: "Site settings",
    description: "Brand & public meta",
    group: "system",
  },
];
