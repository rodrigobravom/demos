import { Closing, Footer } from "@/components/landing/Closing";
import { Covers } from "@/components/landing/Covers";
import { Features } from "@/components/landing/Features";
import { Hero } from "@/components/landing/Hero";
import { RevealObserver } from "@/components/landing/RevealObserver";
import { LibraryScene } from "@/components/landing/sections/LibraryScene";
import { LinkScene } from "@/components/landing/sections/LinkScene";
import { StepsScene } from "@/components/landing/sections/StepsScene";

// Página inicial, direção "o objeto, grande" da taste skill: o gravador MyDemos é o protagonista.
// A ordem segue o argumento da spec (§4.1): guarda e manda, num lugar só, como funciona, capas, o link é seu,
// o que vem junto e o convite final.
export default function Home() {
  return (
    <>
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
    </>
  );
}
