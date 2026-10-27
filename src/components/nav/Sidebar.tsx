"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "../Mark";
import { useT } from "../i18n/LocaleProvider";
import { isActive, NAV_ITEMS } from "./navItems";

// Computador: barra lateral no mesmo chão grafite, separada por uma linha. O item ativo ganha um painel.
export function Sidebar() {
  const pathname = usePathname();
  const { nav } = useT().app;
  return (
    <nav
      aria-label={nav.side}
      className="sticky top-0 hidden h-dvh w-[210px] shrink-0 flex-col border-r border-border px-3 py-5 md:flex"
    >
      <Link href="/biblioteca" aria-label={nav.home} className="mb-7 px-3">
        <Wordmark size={26} />
      </Link>
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-10 items-center gap-2.5 rounded-[var(--radius-control)] px-3 text-sm font-medium ${
              active ? "bg-surface text-text" : "text-nav hover:text-text"
            }`}
          >
            {item.icon}
            {nav[item.key]}
          </Link>
        );
      })}
    </nav>
  );
}
