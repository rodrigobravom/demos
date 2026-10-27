import Link from "next/link";
import { Wordmark } from "./Mark";

// Textos simples, lidos de uma vez: texto corrido em tinta cheia a 16px, linha curta.
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-[68ch] flex-col gap-4 px-4 pt-6 pb-20 text-[17px] leading-[1.6] md:px-8 md:pt-8 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-medium [&_ul]:list-disc [&_ul]:pl-5">
      <Link href="/" aria-label="MyDemos, página inicial" className="mb-8 inline-flex min-h-11 items-center self-start">
        <Wordmark size={22} />
      </Link>
      <h1 className="font-display text-[clamp(32px,5vw,52px)] leading-[1.02] tracking-[-0.035em] uppercase">{title}</h1>
      {children}
    </main>
  );
}
