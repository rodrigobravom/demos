import Link from "next/link";
import { Recorder } from "../brand/Recorder";
import { buttonStyles } from "../ui/buttonStyles";
import { getT } from "@/lib/i18n/server";
import { ScrollTurn } from "./ScrollTurn";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

// O close do gravador que serve de último retrato: a grade do alto-falante, o botão giratório e a luz REC.
function SpeakerCloseUp() {
  const rows = [0, 1, 2, 3, 4, 5, 6];
  const cols = Array.from({ length: 22 }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
      aria-hidden
    >
      <rect width={1600} height={1000} fill="#e3dfd7" />
      <g fill="#b9b3a9">
        {rows.flatMap((r) => cols.map((c) => <circle key={`${r}-${c}`} cx={120 + c * 48} cy={300 + r * 48} r={13} />))}
      </g>
      <circle cx={1450} cy={400} r={200} fill="#141414" />
      <rect x={1438} y={232} width={24} height={80} rx={12} fill="#e3dfd7" />
      <circle cx={1190} cy={330} r={34} fill="#5a2a2c" />
      <circle data-part="rec-light" cx={1190} cy={330} r={22} fill="#e5484d" />
    </svg>
  );
}

// Final (blueprint "the object returns"): o gravador volta de outro ângulo, cortado pela borda esquerda e de
// baixo, com a chamada pequena à direita.
export async function Closing() {
  const { closing, recorderLabel } = (await getT()).landing;
  return (
    <section
      aria-labelledby="comece-titulo"
      className="relative flex flex-col overflow-hidden md:grid md:min-h-[90svh] md:grid-cols-12 md:gap-x-8"
    >
      <div className="relative h-[55svh] md:order-1 md:col-span-7 md:h-auto xl:col-span-8">
        <div
          data-move
          data-part="recorder"
          className="pointer-events-none absolute top-[6%] left-[-22vw] w-[118vw] rotate-[24deg] md:top-[2%] md:left-[-6vw] md:w-[min(54vw,96svh)]"
        >
          <ScrollTurn>
            <Recorder
              label={recorderLabel}
              screen={{
                top: closing.screen.top,
                title: closing.screen.title,
                progress: 0.42,
                left: "1:21",
                right: "3:12",
              }}
            />
          </ScrollTurn>
        </div>
      </div>
      <div className="order-first flex flex-col items-start px-4 pt-24 pb-12 md:order-2 md:col-span-5 md:self-center md:px-0 md:py-24 md:pr-8 xl:col-span-3 xl:col-start-10">
        <h2 id="comece-titulo" data-reveal className="font-display text-head tracking-[-0.03em] uppercase md:text-lead">
          <span className="block">{closing.title[0]}</span>
          <span className="block">{closing.title[1]}</span>
        </h2>
        <p data-reveal style={delay(100)} className="mt-5 max-w-[34ch] text-body">
          {closing.sentence}
        </p>
        <div data-reveal style={delay(200)} className="mt-7 w-full sm:w-auto">
          <Link href="/entrar" className={`${buttonStyles.cta} w-full sm:w-auto`}>
            {closing.action}
          </Link>
        </div>
      </div>
    </section>
  );
}

// Rodapé ("name across the last photograph"): o close do gravador em tela cheia, links no topo e o MYDEMOS
// ocupando a largura embaixo.
export async function Footer() {
  const { footer, ui } = (await getT()).landing;
  return (
    <footer className="relative flex min-h-[88svh] flex-col overflow-hidden text-ground md:min-h-[100svh]">
      <SpeakerCloseUp />
      <div className="relative flex flex-col gap-4 px-4 pt-6 md:flex-row md:items-start md:justify-between md:px-8 md:pt-8">
        <nav aria-label={ui.footerNav} className="flex flex-wrap gap-x-5 md:gap-x-6">
          {footer.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex min-h-11 items-center text-body font-medium underline-offset-4 hover:underline"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <p className="max-w-[34ch] text-body md:py-2.5 md:text-right">{footer.line}</p>
      </div>
      {/* O MYDEMOS mede 6,8em: com a largura do contêiner dividida por 6,85, ele ocupa a linha inteira em qualquer tela. */}
      <div className="relative mt-auto px-4 pb-5 [container-type:inline-size] md:px-8 md:pb-8">
        {/* As letras sobem de dentro da própria linha (a linha corta o que está abaixo dela); quem observa a
            entrada é a linha inteira, porque uma letra escondida pelo corte nunca "entra" na tela. */}
        <p
          aria-hidden
          data-reveal="letters"
          className="overflow-hidden pt-[0.04em] font-display text-[calc(100cqi/6.85)] leading-[0.8] tracking-[-0.03em] whitespace-nowrap uppercase"
        >
          {[..."MYDEMOS"].map((letter, i) => (
            <span key={i} style={delay(i * 60)}>
              {letter}
            </span>
          ))}
        </p>
        <p className="mt-5 text-small">{footer.legal}</p>
      </div>
    </footer>
  );
}
