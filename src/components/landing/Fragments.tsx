import { AlbumCover } from "../AlbumCover";
import { Mark } from "../Mark";

// Pedaços da interface real do MyDemos, com conteúdo de exemplo, para a página inicial.
// data-ui marca cada um como interface (a taste-skill aceita bordas e linhas dentro deles).

const SAMPLE_TRACKS = [
  { title: "Voz guia, refrão", meta: "Primeiro EP", time: "3:12" },
  { title: "Beat 92 BPM", meta: "Primeiro EP", time: "2:48" },
  { title: "Ponte v3", meta: "Primeiro EP", time: "1:05" },
  { title: "Violão e voz, take 2", meta: "Sem projeto", time: "4:31" },
];

const frame = "w-full overflow-hidden rounded-[var(--radius-card)] bg-surface text-left text-text";

function Bars() {
  return (
    <svg className="eq size-3 shrink-0" viewBox="0 0 12 12" aria-hidden>
      <rect x="0" y="4" width="3" height="8" rx="1" fill="var(--color-accent)" />
      <rect x="4.5" y="0" width="3" height="12" rx="1" fill="var(--color-accent)" />
      <rect x="9" y="6" width="3" height="6" rx="1" fill="var(--color-accent)" />
    </svg>
  );
}

function Row({ title, meta, time, playing }: { title: string; meta: string; time: string; playing?: boolean }) {
  return (
    <div className="flex items-center gap-3 border-b border-rule px-4 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 truncate text-sm font-medium">
          {playing && <Bars />}
          {title}
        </p>
        <p className="text-xs text-faint">{meta}</p>
      </div>
      <span className="num text-sm text-muted">{time}</span>
    </div>
  );
}

function PlayerBar({ title, played }: { title: string; played: number }) {
  return (
    <div className="border-t border-border px-4 pt-2 pb-3">
      <div className="h-1 overflow-hidden rounded-full bg-raised">
        <div className="h-full bg-accent" style={{ width: `${played}%` }} />
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{title}</p>
          <p className="num text-xs text-faint">1:21 / 3:12</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-full bg-text text-ground">
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
          </svg>
        </span>
      </div>
    </div>
  );
}

// A biblioteca no celular, com o player tocando.
export function LibraryFragment() {
  return (
    <div data-ui className={`${frame} max-w-[340px]`}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold">
        <Mark size={20} />
        MyDemos
      </div>
      <div className="px-4 pt-4 pb-2">
        <p className="text-base font-semibold">Biblioteca</p>
        <p className="num text-xs text-muted">4 demos</p>
      </div>
      {SAMPLE_TRACKS.map((t, i) => (
        <Row key={t.title} {...t} playing={i === 0} />
      ))}
      <PlayerBar title="Voz guia, refrão" played={42} />
    </div>
  );
}

export function UploadFragment() {
  return (
    <div data-ui className={`${frame} max-w-[400px]`}>
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <p className="text-base font-semibold">Biblioteca</p>
        <span className="rounded-full bg-text px-4 py-2 text-sm font-medium text-ground">+ Enviar</span>
      </div>
      <div className="flex items-center gap-3 border-b border-rule px-4 py-3">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">Refrão novo.wav</p>
        <span className="num rounded-full bg-raised px-2.5 py-1 text-xs font-medium">Enviando 64%</span>
      </div>
      <div className="flex items-center gap-3 border-b border-rule px-4 py-3">
        <p className="min-w-0 flex-1 truncate text-sm font-medium">Áudio do WhatsApp.opus</p>
        <span className="rounded-full bg-raised px-2.5 py-1 text-xs font-medium text-muted">Processando…</span>
      </div>
      <Row title="Beat 92 BPM" meta="Primeiro EP" time="2:48" />
    </div>
  );
}

export function AlbumFragment({ name = "Primeiro EP" }: { name?: string }) {
  return (
    <div data-ui className={`${frame} max-w-[400px] p-4`}>
      <div className="flex items-end gap-4">
        <AlbumCover name={name} className="w-24" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold">{name}</p>
          <p className="num text-xs text-muted">3 faixas, 7:05 no total</p>
        </div>
      </div>
      <ol className="mt-4">
        {SAMPLE_TRACKS.slice(0, 3).map((t, i) => (
          <li key={t.title} className="flex items-center gap-3 border-b border-rule py-2.5 last:border-b-0">
            <span className="num w-4 text-right text-sm text-faint">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.title}</span>
            <span className="num text-sm text-muted">{t.time}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function PlayerFragment() {
  return (
    <div data-ui className={`${frame} max-w-[400px]`}>
      <Row title="Voz guia, refrão" meta="Primeiro EP" time="3:12" playing />
      <Row title="Beat 92 BPM" meta="Primeiro EP" time="2:48" />
      <PlayerBar title="Voz guia, refrão" played={42} />
    </div>
  );
}

function Switch({ label, on }: { label: string; on: boolean }) {
  return (
    <div className="flex items-center justify-between py-2.5 text-sm">
      <span>{label}</span>
      <span className={`relative h-5 w-8 rounded-full ${on ? "bg-text" : "bg-control"}`}>
        <span className={`absolute top-0.5 size-4 rounded-full bg-ground ${on ? "left-3.5" : "left-0.5"}`} />
      </span>
    </div>
  );
}

export function ShareFragment({ download = false }: { download?: boolean }) {
  return (
    <div data-ui className={`${frame} max-w-[400px] p-5`}>
      <p className="text-base font-semibold">Compartilhar “Primeiro EP”</p>
      <p className="mt-4 truncate rounded-full border border-control px-4 py-2.5 text-sm text-muted">
        demos.app/s/Xk3pQ9vT2mLwR8yN4bHcEj
      </p>
      <span className="mt-4 inline-flex rounded-full bg-text px-5 py-2 text-sm font-medium text-ground">Copiar link</span>
      <div className="mt-4 border-t border-rule pt-1">
        <Switch label="Permitir download" on={download} />
        <Switch label="Link ativo" on />
      </div>
    </div>
  );
}

export function ReceivedFragment() {
  return (
    <div data-ui className={`${frame} max-w-[340px] p-4`}>
      <p className="text-base font-semibold">Recebido</p>
      <div className="mt-3 overflow-hidden rounded-2xl bg-raised">
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
          <span className="truncate">PTT-20261025-WA0012.opus</span>
          <span className="num text-muted">412 KB</span>
        </div>
      </div>
      <span className="mt-4 flex justify-center rounded-full bg-text px-5 py-2.5 text-sm font-medium text-ground">
        Enviar para a biblioteca
      </span>
    </div>
  );
}
