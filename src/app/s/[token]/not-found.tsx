import Link from "next/link";
import { MESSAGES } from "@/lib/messages";

export default function SharedNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <p className="text-lg">{MESSAGES.linkUnavailable}</p>
      <Link href="/" className="text-sm text-muted underline">
        Conhecer o Demos
      </Link>
    </main>
  );
}
