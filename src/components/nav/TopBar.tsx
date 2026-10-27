import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { Wordmark } from "../Mark";

// Celular: a marca do produto no topo de toda tela logada.
export async function TopBar() {
  const { nav } = (await getT()).app;
  return (
    <header className="flex h-14 items-center border-b-2 border-border px-4 md:hidden">
      <Link href="/biblioteca" aria-label={nav.home}>
        <Wordmark size={24} />
      </Link>
    </header>
  );
}
