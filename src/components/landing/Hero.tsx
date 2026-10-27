import Link from "next/link";
import { LanguageSwitch } from "../i18n/LanguageSwitch";
import { Mark, Wordmark } from "../Mark";
import { buttonStyles } from "../ui/buttonStyles";
import { getT } from "@/lib/i18n/server";
import { HeroRecorder } from "./HeroRecorder";

// A chegada da abertura: cada peça sobe e aparece em sequência, tudo assentado antes de 1,2s.
const arrive = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

// O MYDEMOS gigante em tom de painel, quase da cor do chão: só a forma das letras aparece atrás do gravador.
// É desenho, não texto (o nome já está no logo e no título da página): textLength fixa a largura em 6,8em.
function GhostName({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 680 80"
      aria-hidden
      className={`pointer-events-none absolute z-0 h-auto select-none ${className}`}
    >
      <text
        x={0}
        y={78}
        fontSize={100}
        textLength={680}
        lengthAdjust="spacingAndGlyphs"
        fill="var(--color-surface)"
        className="font-display"
      >
        MYDEMOS
      </text>
    </svg>
  );
}

// Abertura: o gravador enorme, inclinado e cortado pela borda, tocando uma demo; o MYDEMOS gigante corre
// atrás dele e o título fica à esquerda, a meia altura. No celular o gravador ocupa a metade de cima.
export async function Hero() {
  const { hero, ui, recorderLabel } = (await getT()).landing;
  return (
    <section aria-labelledby="titulo" className="relative flex min-h-[100svh] flex-col overflow-hidden px-4 md:px-8">
      <header className="relative z-20 flex h-16 items-center justify-between gap-3 md:h-24">
        <Link href="/" aria-label={ui.home} className="flex min-h-11 items-center">
          {/* Abaixo de 480px só o símbolo: o nome escrito não cabe junto do seletor de língua, de Entrar e do botão
              (e o MYDEMOS gigante da abertura já está logo abaixo). */}
          <span className="min-[480px]:hidden">
            <Mark size={32} />
          </span>
          <span className="hidden min-[480px]:inline md:hidden">
            <Wordmark size={22} />
          </span>
          <span className="hidden md:inline">
            <Wordmark size={28} />
          </span>
        </Link>
        <nav aria-label={ui.topNav} className="flex items-center gap-1 md:gap-4">
          <a
            href="#como-funciona"
            className="hidden min-h-11 items-center px-2 text-base text-nav hover:text-text md:flex"
          >
            {ui.howItWorks}
          </a>
          <LanguageSwitch />
          <Link
            href="/entrar"
            className="hidden min-h-11 items-center px-2 text-base text-nav hover:text-text min-[360px]:flex"
          >
            {hero.login}
          </Link>
          <Link href="/entrar" className={`${buttonStyles.primary} md:text-base`}>
            {hero.action}
          </Link>
        </nav>
      </header>

      <GhostName className="bottom-[-1.6vw] left-8 hidden w-[112vw] max-w-none lg:block" />

      {/* Celular e tablet: a largura vem da altura que sobra acima do texto (cerca de 365px), para o gravador nunca
          cobrir o título. Computador: o gravador na metade direita, cortado pela borda de baixo. Celular deitado
          (tela baixa e estreita): não sobra altura acima do texto, então o gravador vai para a direita do título. */}
      <div className="pointer-events-none absolute top-[76px] right-[-8vw] z-[1] w-[min(76vw,calc((100svh-365px)/1.61))] -rotate-[7deg] md:top-[96px] lg:top-[14vh] lg:right-auto lg:left-[54vw] lg:w-[min(44vw,76vh)] max-lg:short:top-[72px] max-lg:short:right-[4vw] max-lg:short:w-[min(28vw,55svh)]">
        <div className="fade-up" style={arrive(120)}>
          <HeroRecorder screens={hero.screens} label={recorderLabel} />
        </div>
      </div>

      {/* Sem z-index aqui: o MYDEMOS do celular fica atrás do gravador e o texto na frente. */}
      <div className="relative mt-auto flex flex-col items-start pb-10 lg:my-auto lg:pb-[6vh]">
        <GhostName className="bottom-full left-0 mb-[-2.2vw] w-[129vw] max-w-none lg:hidden" />
        <h1
          id="titulo"
          className="relative z-10 font-display text-[7.8vw] leading-[1.02] tracking-[-0.03em] uppercase lg:text-[clamp(2.5rem,3.9vw,3.75rem)] max-lg:short:text-[min(5vw,9.5svh)]"
        >
          <span className="fade-up block">{hero.title[0]}</span>
          <span className="fade-up block" style={arrive(90)}>
            {hero.title[1]}
          </span>
        </h1>
        <p
          className="fade-up relative z-10 mt-5 max-w-[40ch] text-body lg:mt-8 max-lg:short:max-w-[min(40ch,60vw)]"
          style={arrive(200)}
        >
          {hero.sentence}
        </p>
        {/* A chegada fica no invólucro: no próprio botão, a animação anularia o afundar ao apertar. */}
        <div className="fade-up relative z-10 mt-7 lg:mt-9" style={arrive(280)}>
          <Link href="/entrar" className={buttonStyles.cta}>
            {hero.action}
          </Link>
        </div>
      </div>
    </section>
  );
}
