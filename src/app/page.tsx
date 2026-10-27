import { Fragment } from "react";
import { Closing, Footer } from "@/components/landing/Closing";
import { Covers } from "@/components/landing/Covers";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { RevealObserver } from "@/components/landing/RevealObserver";
import { LibraryScene } from "@/components/landing/sections/LibraryScene";
import { LinkScene } from "@/components/landing/sections/LinkScene";
import { StepsScene } from "@/components/landing/sections/StepsScene";
import { getLocale } from "@/lib/i18n/server";

// Página inicial, direção "o objeto, grande" da taste skill: o gravador MyDemos é o protagonista.
// A ordem segue o argumento da spec (§4.1): guarda e manda, num lugar só, como funciona, capas, o link é seu,
// o que vem junto e o convite final.
// A chave pela língua: trocar no seletor monta a página de novo, e as cenas (GSAP) e as entradas pegam os textos novos.
export default async function Home() {
  const locale = await getLocale();
  return (
    <Fragment key={locale}>
      <RevealObserver />
      <main>
        <Hero />
        <LibraryScene />
        <StepsScene />
        <Covers />
        <LinkScene />
        <Features />
        <Closing />
      </main>
      <Footer />
    </Fragment>
  );
}
