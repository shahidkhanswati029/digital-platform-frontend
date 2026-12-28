export type MemberNavItem = {
  href: string;
  label: string;
  description: string;
};

/** Member portal — self-service only (not admin operations). */
export const memberNav: MemberNavItem[] = [
  {
    href: "/member",
    label: "Overview",
    description: "Your membership home",
  },
  {
    href: "/member/analytics",
    label: "Insights",
    description: "Your charts & progress",
  },
  {
    href: "/member/application",
    label: "My application",
    description: "Your intake status",
  },
  {
    href: "/member/notifications",
    label: "Notifications",
    description: "In-app alerts & pushes",
  },
  {
    href: "/member/events",
    label: "Events",
    description: "Dates for members",
  },
  {
    href: "/member/services",
    label: "Services",
    description: "What you can access",
  },
  {
    href: "/member/profile",
    label: "Profile",
    description: "Your account settings",
  },
];
