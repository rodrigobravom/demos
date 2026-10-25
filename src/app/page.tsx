import Link from "next/link";
import { LegalFooter } from "@/components/LegalFooter";

export default function Home() {
  return (
    <>
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Demos</h1>
        <p className="max-w-sm text-lg text-muted">
          Suas demos num só lugar. Ouça no celular e mande o link para quem quiser.
        </p>
        <Link
          href="/entrar"
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-8 font-semibold text-on-accent hover:bg-accent-hover"
        >
          Entrar
        </Link>
      </main>
      <LegalFooter />
    </>
  );
}
