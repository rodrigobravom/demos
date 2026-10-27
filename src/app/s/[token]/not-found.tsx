import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export default async function SharedNotFound() {
  const { share } = await getT();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="max-w-[18ch] font-display text-[28px] leading-[1.04] tracking-[-0.03em] uppercase">{share.linkUnavailable}</h1>
      <p className="max-w-[40ch] text-base text-muted">Quem compartilhou desativou este link ou excluiu a demo.</p>
      <Link href="/" className="min-h-11 py-3 text-base font-medium underline underline-offset-4">
        Conhecer o MyDemos
      </Link>
    </main>
  );
}
