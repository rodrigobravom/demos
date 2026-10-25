import Link from "next/link";

export function LegalFooter() {
  return (
    <footer className="flex justify-center gap-6 px-4 py-6 text-sm text-faint">
      <Link href="/privacidade" className="min-h-11 py-3 hover:text-text">
        Privacidade
      </Link>
      <Link href="/termos" className="min-h-11 py-3 hover:text-text">
        Termos
      </Link>
    </footer>
  );
}
