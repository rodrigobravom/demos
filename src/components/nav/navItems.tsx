const icon = "size-5 md:size-4";
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const NAV_ITEMS = [
  {
    href: "/biblioteca",
    key: "library" as const,
    icon: (
      <svg className={icon} viewBox="0 0 24 24" {...stroke} aria-hidden>
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
  {
    href: "/projetos",
    key: "projects" as const,
    icon: (
      <svg className={icon} viewBox="0 0 24 24" {...stroke} aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="0.5" />
      </svg>
    ),
  },
  {
    href: "/conta",
    key: "account" as const,
    icon: (
      <svg className={icon} viewBox="0 0 24 24" {...stroke} aria-hidden>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
      </svg>
    ),
  },
];

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
