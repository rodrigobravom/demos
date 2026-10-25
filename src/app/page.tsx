import Link from "next/link";
import { AlbumCover } from "@/components/AlbumCover";
import { Chapters } from "@/components/landing/Chapters";
import { LibraryFragment } from "@/components/landing/Fragments";
import { RevealObserver } from "@/components/landing/RevealObserver";
import { Stages } from "@/components/landing/Stages";
import { Wordmark } from "@/components/Mark";

const cta =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-text px-7 text-lg font-medium text-ground transition-transform hover:bg-muted active:scale-[0.98]";

// Página inicial, direção "dark room" da taste-skill: um campo escuro do começo ao fim,
// e nele, iluminados, os pedaços reais do app.
export default function Home() {
  return (
    <>
      <RevealObserver />

      <section aria-labelledby="titulo" className="relative grid min-h-[100svh] grid-rows-[auto_1fr_auto] px-4 pt-5 pb-5 md:px-8 md:pt-8 md:pb-6">
        <nav aria-label="Topo" className="absolute top-5 right-4 flex items-center gap-5 text-[15px] md:top-8 md:right-8">
          <Link href="/" aria-label="Demos, página inicial" className="hidden sm:inline-flex">
            <Wordmark size={22} />
          </Link>
          <a href="#como-funciona" className="hidden min-h-11 items-center text-muted hover:text-text sm:flex">
            Como funciona
          </a>
          <Link href="/entrar" className="flex min-h-11 items-center hover:underline underline-offset-4">
            Entrar
          </Link>
        </nav>

        <h1 id="titulo" className="contents">
          <span className="mask-line mt-16 text-[19vw] leading-[0.85] font-medium tracking-[-0.055em] md:mt-12 md:text-[clamp(120px,13vw,200px)]">
            <span>Suas</span>
          </span>
          <span className="mask-line row-start-3 text-right text-[19vw] leading-[0.85] font-medium tracking-[-0.055em] md:pl-[28vw] md:text-left md:text-[clamp(120px,13vw,200px)]">
            <span style={{ "--delay": "110ms" } as React.CSSProperties}>demos.</span>
          </span>
        </h1>

        <div className="row-start-2 grid items-center gap-8 py-8 md:grid-cols-[1fr_auto] md:pl-[30vw]">
          <div className="fade-up flex max-w-[44ch] flex-col items-start gap-6" style={{ "--delay": "600ms" } as React.CSSProperties}>
            <p className="text-[17px] leading-relaxed md:text-lg">
              Suba o áudio, organize em álbuns, ouça no celular e mande o link para quem quiser ouvir.
            </p>
            <Link href="/entrar" className={cta}>
              Começar grátis
            </Link>
          </div>
          <div className="fade-up hidden md:block md:w-[300px] lg:w-[340px]" style={{ "--delay": "750ms" } as React.CSSProperties}>
            <LibraryFragment />
          </div>
        </div>
      </section>

      <div className="flex justify-center px-4 pb-16 md:hidden" data-reveal>
        <LibraryFragment />
      </div>

      <Stages />

      <Chapters />

      <section aria-labelledby="comece" className="relative grid min-h-[90svh] overflow-hidden md:grid-cols-12">
        <div className="order-2 h-[55svh] overflow-hidden md:order-none md:col-span-8 md:h-auto" aria-hidden>
          <div data-reveal className="w-[130%] translate-x-[-6%] translate-y-[8%] md:w-[110%]">
            <AlbumCover name="Primeiro EP" />
          </div>
        </div>
        <div data-reveal className="order-1 flex flex-col justify-center gap-5 px-4 py-14 md:order-none md:col-span-4 md:col-start-9 md:pr-8 md:pl-6">
          <h2 id="comece" className="text-[28px] leading-tight font-medium md:text-[clamp(32px,2.8vw,40px)]">
            Comece pela primeira demo
          </h2>
          <p className="text-base leading-relaxed md:text-[17px]">
            Entre com o Google ou com seu email e suba o primeiro áudio em menos de um minuto.
          </p>
          <p className="text-[22px] font-medium">Grátis, com 2 GB para suas demos</p>
          <Link href="/entrar" className={`${cta} w-full md:w-auto md:self-start`}>
            Começar grátis
          </Link>
        </div>
      </section>

      <footer className="flex min-h-[70svh] flex-col justify-between bg-surface px-4 pt-8 pb-6 md:min-h-[88svh] md:px-8">
        <div className="flex flex-col justify-between gap-6 text-base sm:flex-row">
          <nav aria-label="Rodapé" className="flex flex-col gap-1 sm:flex-row sm:gap-6">
            <a href="#como-funciona" className="min-h-11 py-2.5 text-muted hover:text-text">
              Como funciona
            </a>
            <Link href="/privacidade" className="min-h-11 py-2.5 text-muted hover:text-text">
              Privacidade
            </Link>
            <Link href="/termos" className="min-h-11 py-2.5 text-muted hover:text-text">
              Termos
            </Link>
          </nav>
          <p className="py-2.5 text-muted">Feito para quem grava demo no quarto, no estúdio ou no celular.</p>
        </div>
        <div>
          <p aria-hidden className="text-[26vw] leading-[0.8] font-medium tracking-[-0.06em] md:text-[19vw]">
            Demos
          </p>
          <p className="mt-6 text-[13px] text-faint">© 2026 Demos</p>
        </div>
      </footer>
    </>
  );
}
