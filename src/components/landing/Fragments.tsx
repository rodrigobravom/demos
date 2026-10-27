import { MESSAGES } from "@/lib/messages";
import { AlbumCover } from "../AlbumCover";
import { Mark, Wordmark } from "../Mark";

// Pedaços da interface real do MyDemos, com conteúdo de exemplo, para a página inicial.
// data-ui marca cada um como interface (a taste-skill aceita bordas e linhas dentro deles).

const SAMPLE_TRACKS = [
  {
    title: "Voz guia, refrão",
    project: "Primeiro EP",
    date: "25 de out.",
    time: "3:12",
  },
  {
    title: "Beat 92 BPM",
    project: "Primeiro EP",
    date: "24 de out.",
    time: "2:48",
  },
  {
    title: "Ponte v3",
    project: "Primeiro EP",
    date: "22 de out.",
    time: "1:05",
  },
  {
    title: "Refrão novo",
    project: "Verão 2026",
    date: "19 de out.",
    time: "2:57",
  },
  {
    title: "Áudio do ensaio",
    project: "Ensaio aberto",
    date: "12 de out.",
    time: "0:48",
  },
  {
    title: "Violão e voz, take 2",
    project: null,
    date: "3 de out.",
    time: "4:31",
  },
];

function PlayingMark() {
  return (
    <svg className="eq size-3 shrink-0" viewBox="0 0 12 12" aria-hidden>
      <rect x="0" y="4" width="3" height="8" rx="1" fill="var(--color-accent)" />
      <rect x="4.5" y="0" width="3" height="12" rx="1" fill="var(--color-accent)" />
      <rect x="9" y="6" width="3" height="6" rx="1" fill="var(--color-accent)" />
    </svg>
  );
}

const NAV = ["Biblioteca", "Projetos", "Conta"];

// A biblioteca como o app mostra: no computador com a barra lateral, no celular com o topo.
// Seis demos, busca, medidor de espaço e o player com cara de gravador.
export function LibraryFragment({ className = "" }: { className?: string }) {
  return (
    <div
      data-ui
      className={`flex overflow-hidden rounded-[var(--radius-card)] border-2 border-border bg-ground text-left text-text ${className}`}
    >
      <div className="hidden w-[200px] shrink-0 flex-col border-r border-border px-3 py-5 lg:flex">
        <span className="mb-7 px-3">
          <Wordmark size={24} />
        </span>
        {NAV.map((label, i) => (
          <span
            key={label}
            className={`flex h-10 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium ${i === 0 ? "bg-surface text-text" : "text-nav"}`}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center border-b border-border px-4 lg:hidden">
          <Wordmark size={22} />
        </div>
        <div className="flex flex-col gap-[14px] px-4 pt-5 pb-28 md:px-7 md:pt-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[22px] leading-tight tracking-[-0.03em] uppercase md:text-[28px]">
                Biblioteca
              </p>
              <p className="num mt-1 text-sm text-muted">6 demos</p>
            </div>
            <span className="inline-flex min-h-10 items-center rounded-[var(--radius-control)] bg-putty px-5 text-sm font-medium text-ground">
              + Enviar
            </span>
          </div>
          <div className="grid gap-[14px] md:grid-cols-[1fr_200px] md:items-center">
            <span className="flex min-h-10 items-center rounded-[var(--radius-control)] border-2 border-control px-4 text-sm text-faint">
              Buscar demos
            </span>
            <div className="flex flex-col gap-2">
              <div className="h-1.5 overflow-hidden rounded-full bg-raised">
                <div className="h-full w-[21%] bg-accent" />
              </div>
              <p className="num text-xs text-muted">412 MB de 2 GB</p>
            </div>
          </div>
          <ul className="overflow-hidden rounded-[var(--radius-card)] bg-surface">
            {SAMPLE_TRACKS.map((t, i) => (
              <li
                key={t.title}
                className="flex min-h-[64px] items-center gap-3 border-b border-rule px-4 py-2 last:border-b-0"
              >
                {t.project ? (
                  <AlbumCover name={t.project} showName={false} className="w-10 shrink-0" />
                ) : (
                  <span className="size-10 shrink-0 rounded-[var(--radius-art)] bg-raised" />
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex min-w-0 items-center gap-2">
                    {i === 0 && <PlayingMark />}
                    <span className="truncate text-sm font-medium">{t.title}</span>
                  </span>
                  <span className="flex min-w-0 gap-3 text-xs text-faint">
                    {t.project && <span className="truncate">{t.project}</span>}
                    <span className="shrink-0">{t.date}</span>
                  </span>
                </span>
                <span className="num shrink-0 text-sm text-muted">{t.time}</span>
              </li>
            ))}
          </ul>
        </div>
        <PlayerStrip />
      </div>
    </div>
  );
}

// O player do app: faixa cor de massa, tela grafite com a barra âmbar e as teclas redondas.
function PlayerStrip() {
  return (
    <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-[18px] bg-putty p-2 md:inset-x-4 md:bottom-4">
      <div className="min-w-0 flex-1 rounded-[10px] bg-ground px-3 pt-2 pb-2.5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-faint">Primeiro EP</p>
            <p className="truncate text-sm font-medium">Voz guia, refrão</p>
          </div>
          <p className="num shrink-0 text-xs text-faint">1:21 / 3:12</p>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-raised">
          <div className="h-full w-[42%] bg-accent" />
        </div>
      </div>
      <span className="hidden size-11 items-center justify-center rounded-full bg-ground text-putty-light sm:flex">
        <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M6 6h2v12H6zM9.5 12 18 6v12z" />
        </svg>
      </span>
      <span className="flex size-11 items-center justify-center rounded-full bg-accent text-ground">
        <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
        </svg>
      </span>
      <span className="hidden size-11 items-center justify-center rounded-full bg-ground text-putty-light sm:flex">
        <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M16 6h2v12h-2zM6 6l8.5 6L6 18z" />
        </svg>
      </span>
    </div>
  );
}

// O interruptor desenhado em camadas (trilho, parte ligada e bolinha) para a cena poder ligar e desligar
// só com opacidade e transform.
function Toggle({ label, on, part }: { label: string; on: boolean; part: string }) {
  return (
    <span className="flex items-center justify-between gap-4 py-2 text-sm">
      <span>{label}</span>
      <span data-part={part} className="relative h-5 w-8 shrink-0 rounded-full bg-control">
        <span data-part="toggle-on" className={`absolute inset-0 rounded-full bg-text ${on ? "" : "opacity-0"}`} />
        <span
          data-part="toggle-knob"
          className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-ground ${on ? "translate-x-3" : ""}`}
        />
      </span>
    </span>
  );
}

// O que o dono controla no diálogo de compartilhar: os dois interruptores.
export function ShareControls({ download, active }: { download: boolean; active: boolean }) {
  return (
    <div data-ui className="rounded-[var(--radius-card)] bg-surface px-4 py-2 text-text">
      <Toggle label="Permitir download" on={download} part="toggle-download" />
      <Toggle label="Link ativo" on={active} part="toggle-active" />
    </div>
  );
}

const SHARED_TRACKS = [
  { title: "Voz guia, refrão", time: "3:12" },
  { title: "Beat 92 BPM", time: "2:48" },
  { title: "Ponte v3", time: "1:05" },
];

const notch = <span className="mx-auto mb-4 h-1.5 w-14 shrink-0 rounded-full bg-raised" />;

const unavailable = (
  <div className="flex flex-1 flex-col items-start justify-center gap-4 pb-10">
    <Mark size={36} />
    <p className="font-display text-[clamp(13px,9.5cqi,18px)] leading-[1.06] tracking-[-0.03em] uppercase">
      {MESSAGES.linkUnavailable}
    </p>
  </div>
);

// O celular de quem recebe o link, com a página pública do álbum.
// download: o dono ligou "Permitir download". off: o dono desligou o link.
// live: a versão da cena, que já traz o botão Baixar e a tela de link desligado para a timeline mostrar.
export function PhoneSharedFragment({
  download = false,
  off = false,
  live = false,
}: {
  download?: boolean;
  off?: boolean;
  live?: boolean;
}) {
  return (
    <div data-ui className="w-full rounded-[34px] bg-putty p-2.5">
      {/* Os títulos da tela seguem a largura dela (cqi): o mesmo celular serve de 130px a 300px. */}
      <div className="relative flex aspect-[9/17] flex-col overflow-hidden rounded-[26px] bg-ground px-4 pt-5 text-left text-text [container-type:inline-size]">
        {notch}
        {off && !live ? (
          unavailable
        ) : (
          <>
            <AlbumCover name="Primeiro EP" className="w-[62%] shrink-0" />
            <p className="mt-4 font-display text-[clamp(13px,8cqi,18px)] leading-none tracking-[-0.03em] uppercase">
              Primeiro EP
            </p>
            <p className="mt-1.5 text-xs text-muted">3 faixas, 7:05 no total</p>
            <div className="mt-3 flex gap-2">
              <span className="inline-flex min-h-9 items-center rounded-[10px] bg-putty px-3 text-xs font-medium text-ground">
                Tocar tudo
              </span>
              {(download || live) && (
                <span
                  data-part="phone-download"
                  className="inline-flex min-h-9 items-center rounded-[10px] bg-raised px-3 text-xs font-medium"
                >
                  Baixar
                </span>
              )}
            </div>
            {/* Num celular desenhado pequeno, quem encolhe é a lista (a capa e o player ficam inteiros). */}
            <ol className="mt-3 min-h-0 overflow-hidden rounded-[12px] bg-surface">
              {SHARED_TRACKS.map((t, i) => (
                <li key={t.title} className="flex items-center gap-2 border-b border-rule px-3 py-2 last:border-b-0">
                  <span className="num w-3 text-right text-xs text-faint">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-xs font-medium">{t.title}</span>
                  <span className="num text-xs text-muted">{t.time}</span>
                </li>
              ))}
            </ol>
            <div className="mt-auto mb-4 shrink-0 rounded-[12px] bg-putty p-1.5">
              <div className="rounded-[8px] bg-ground px-2.5 py-1.5">
                <p className="truncate text-xs font-medium">Voz guia, refrão</p>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-raised">
                  <div data-part="phone-progress" className="h-full w-[42%] origin-left bg-accent" />
                </div>
              </div>
            </div>
          </>
        )}
        {live && (
          <div data-part="phone-off" className="absolute inset-0 flex flex-col bg-ground px-4 pt-5">
            {notch}
            {unavailable}
          </div>
        )}
      </div>
    </div>
  );
}
