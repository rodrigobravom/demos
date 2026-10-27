import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export async function LegalFooter() {
  const { legalFooter } = (await getT()).app;
  return (
    <footer className="flex justify-center gap-6 px-4 py-6 text-sm text-faint">
      <Link href="/privacidade" className="min-h-11 py-3 hover:text-text">
        {legalFooter.privacy}
      </Link>
      <Link href="/termos" className="min-h-11 py-3 hover:text-text">
        {legalFooter.terms}
      </Link>
    </footer>
  );
}
