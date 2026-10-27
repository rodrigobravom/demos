import Link from "next/link";
import { Wordmark } from "../Mark";

// Celular: a marca do produto no topo de toda tela logada.
export function TopBar() {
  return (
    <header className="flex h-14 items-center border-b-2 border-border px-4 md:hidden">
      <Link href="/biblioteca" aria-label="MyDemos, ir para a biblioteca">
        <Wordmark size={24} />
      </Link>
    </header>
  );
}
