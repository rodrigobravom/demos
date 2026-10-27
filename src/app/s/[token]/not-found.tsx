import Link from "next/link";
import { MESSAGES } from "@/lib/messages";

export default function SharedNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-medium">{MESSAGES.linkUnavailable}</h1>
      <p className="max-w-[40ch] text-base text-muted">Quem compartilhou desativou este link ou excluiu a demo.</p>
      <Link href="/" className="min-h-11 py-3 text-base font-medium underline underline-offset-4">
        Conhecer o MyDemos
      </Link>
    </main>
  );
}
