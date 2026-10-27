"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "../i18n/LocaleProvider";
import { isActive, NAV_ITEMS } from "./navItems";

// Celular: três destinos na barra de baixo; o ativo fica na cor do texto, os outros mais apagados.
export function BottomNav() {
  const pathname = usePathname();
  const { nav } = useT().app;
  return (
    <nav
      aria-label={nav.main}
      className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-border bg-ground pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium ${
              active ? "text-text" : "text-nav"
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
