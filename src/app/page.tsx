import Link from "next/link";
import { AlbumCover } from "@/components/AlbumCover";
import { Chapters } from "@/components/landing/Chapters";
import { LibraryFragment } from "@/components/landing/Fragments";
import { RevealObserver } from "@/components/landing/RevealObserver";
import { Stages } from "@/components/landing/Stages";
import { Wordmark } from "@/components/Mark";

const cta =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-text px-7 text-lg font-medium text-ground transition-transform hover:bg-muted active:scale-[0.98]";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

// Página inicial, direção "dark room" da taste-skill: um campo escuro do começo ao fim,
// e nele, iluminados, os pedaços reais do app.
export default function Home() {
  return (
    <>
      <RevealObserver />

      {/* Celular: "Suas", frase, "demos." e o pedaço do app embaixo. Tablet e computador: o pedaço ao lado da frase. */}
      <section
        aria-labelledby="titulo"
        className="relative grid min-h-[100svh] grid-rows-[auto_1fr_auto_auto] px-4 pt-5 pb-5 md:grid-cols-[1fr_auto] md:grid-rows-[auto_1fr_auto] md:gap-x-8 md:px-8 md:pt-8 md:pb-6"
      >
        <nav aria-label="Topo" className="absolute top-5 right-4 z-10 flex items-center gap-5 text-base md:top-8 md:right-8">
          <Link href="/" aria-label="MyDemos, página inicial" className="hidden sm:inline-flex">
            <Wordmark size={22} />
          </Link>
          <a href="#como-funciona" className="hidden min-h-11 items-center text-muted hover:text-text sm:flex">
            Como funciona
          </a>
          <Link href="/entrar" className="flex min-h-11 items-center hover:underline underline-offset-4">
            Entrar
          </Link>
        </nav>

        {/* O título ocupa o herói inteiro: "Suas" na primeira linha da grade, "demos." na terceira. */}
        <h1
          id="titulo"
          className="col-span-full row-span-3 row-start-1 grid grid-rows-subgrid text-[19vw] leading-[0.85] font-medium tracking-[-0.055em] md:text-[clamp(120px,13vw,200px)]"
        >
          <span className="mask-line mt-16 md:mt-12">
            <span>Suas</span>
          </span>
          <span className="mask-line row-start-3 text-right md:pl-[28vw] md:text-left">
            <span style={delay(110)}>demos.</span>
          </span>
        </h1>

        <div
          className="fade-up col-start-1 row-start-2 flex max-w-[44ch] flex-col items-start gap-6 self-center py-8 lg:ml-[30vw]"
          style={delay(600)}
        >
          <p className="text-lg leading-relaxed">
            Suba o áudio, organize em álbuns, ouça no celular e mande o link para quem quiser ouvir.
          </p>
          <Link href="/entrar" className={cta}>
            Começar grátis
          </Link>
        </div>
        <div
          className="fade-up col-start-1 row-start-4 w-full max-w-[340px] pt-10 pb-4 md:col-start-2 md:row-start-2 md:w-[300px] md:self-center md:py-8 lg:w-[340px]"
          style={delay(750)}
        >
          <LibraryFragment />
        </div>
      </section>

      <Stages />

      <Chapters />

      <section aria-labelledby="comece" className="relative grid overflow-hidden lg:min-h-[80svh] lg:grid-cols-12">
        {/* A capa recortada é a mesma peça que o app desenha (data-ui: interface, não título da página). */}
        <div data-ui className="relative h-[55svh] overflow-hidden lg:col-span-8 lg:h-auto" aria-hidden>
          <div data-reveal="grow" className="absolute -bottom-6 -left-[6%] w-[130%] md:w-[110%]">
            <AlbumCover name="Primeiro EP" showName={false} />
          </div>
        </div>
        <div className="flex flex-col gap-5 px-4 pt-14 pb-24 md:px-8 lg:col-span-4 lg:col-start-9 lg:pt-24 lg:pr-8 lg:pl-6">
          <h2 id="comece" data-reveal className="text-[28px] leading-tight font-medium md:text-4xl">
            Comece pela primeira demo
          </h2>
          <p data-reveal style={delay(80)} className="max-w-[40ch] text-lg leading-relaxed">
            Entre com o Google ou com seu email e suba o primeiro áudio em menos de um minuto. Grátis, com 2 GB para
            suas demos.
          </p>
          <div data-reveal style={delay(160)}>
            <Link href="/entrar" className={`${cta} w-full sm:w-auto`}>
              Começar grátis
            </Link>
          </div>
        </div>
      </section>

      <footer className="flex flex-col gap-28 bg-surface px-4 pt-8 pb-6 md:gap-40 md:px-8">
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
          <p aria-hidden data-reveal className="text-[26vw] leading-[0.8] font-medium tracking-[-0.06em] md:text-[19vw]">
            MyDemos
          </p>
          <p className="mt-6 text-sm text-faint">© 2026 MyDemos</p>
        </div>
      </footer>
    </>
  );
}
