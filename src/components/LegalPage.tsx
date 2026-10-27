import { Fragment } from "react";
import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import type { LegalDoc } from "@/lib/i18n/pt/legal";
import { getT } from "@/lib/i18n/server";
import { Wordmark } from "./Mark";

// Textos simples, lidos de uma vez: texto corrido em tinta cheia a 16px, linha curta.
export async function LegalPage({ doc, children }: { doc: LegalDoc; children?: React.ReactNode }) {
  const { legal } = await getT();
  return (
    <main className="mx-auto flex w-full max-w-[68ch] flex-col gap-4 px-4 pt-6 pb-20 text-[17px] leading-[1.6] md:px-8 md:pt-8 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-medium [&_ul]:list-disc [&_ul]:pl-5">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Link href="/" aria-label={legal.home} className="inline-flex min-h-11 items-center">
          <Wordmark size={22} />
        </Link>
        <LanguageSwitch />
      </div>
      <h1 className="font-display text-[clamp(32px,5vw,52px)] leading-[1.02] tracking-[-0.035em] uppercase">{doc.title}</h1>
      {legal.ptPrevails && <p className="text-base text-muted">{legal.ptPrevails}</p>}
      <p>{doc.intro}</p>
      {doc.sections.map((section) => (
        <Fragment key={section.heading}>
          <h2>{section.heading}</h2>
          {section.text && <p>{section.text}</p>}
          {section.items && (
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </Fragment>
      ))}
      {children}
    </main>
  );
}
