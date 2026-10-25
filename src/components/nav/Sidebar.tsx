"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "../Mark";
import { isActive, NAV_ITEMS } from "./navItems";

// Computador: barra lateral no mesmo chão preto, separada por uma linha. O item ativo só clareia.
export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegação lateral"
      className="sticky top-0 hidden h-dvh w-[210px] shrink-0 flex-col border-r border-border px-3 py-5 md:flex"
    >
      <Link href="/biblioteca" className="mb-6 px-3">
        <Wordmark size={24} />
      </Link>
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex h-[34px] items-center gap-2.5 rounded-lg px-3 text-sm ${
              active ? "text-text" : "text-nav hover:text-text"
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
