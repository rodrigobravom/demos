"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActive, NAV_ITEMS } from "./navItems";

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação lateral"
      className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-1 border-r border-border bg-surface p-4 md:flex"
    >
      <Link href="/biblioteca" className="mb-6 px-3 text-2xl font-bold tracking-tight">
        Demos
      </Link>
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`flex min-h-11 items-center gap-3 rounded-xl px-3 ${
            isActive(pathname, item.href) ? "bg-surface-2 text-text" : "text-muted hover:bg-surface-2"
          }`}
        >
          {item.icon}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
