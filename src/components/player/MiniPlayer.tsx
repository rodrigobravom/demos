"use client";

import { formatDuration } from "@/lib/format";
import { useT } from "../i18n/LocaleProvider";
import { usePlayer } from "./PlayerProvider";

// Teclas redondas grafite sobre o corpo cor de massa, como as do gravador.
const key = "btn-press flex size-11 shrink-0 items-center justify-center rounded-full bg-ground text-putty-light hover:text-text";

// A faixa do player é um pedaço do gravador: corpo cor de massa, "tela" grafite com a faixa e o progresso.
// Fica acima da barra inferior no celular e no rodapé (ao lado da barra lateral) no computador.
export function MiniPlayer({ withNav = true }: { withNav?: boolean }) {
  const { current, isPlaying, currentTime, duration, error, toggle, next, prev, seek } = usePlayer();
  const { player } = useT().app;
  if (!current) return null;

  const position = withNav
    ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.5rem)] md:bottom-4 md:left-[calc(210px+1rem)]"
    : "bottom-[calc(env(safe-area-inset-bottom)+0.5rem)] md:bottom-4";
  const played = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      aria-label={player.label}
      className={`fixed inset-x-2 z-30 mx-auto flex max-w-3xl items-center gap-2 rounded-[18px] bg-putty p-2 md:right-4 ${position}`}
    >
      <div className="min-w-0 flex-1 rounded-[10px] bg-ground px-3 pt-2 pb-1.5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            {current.subtitle && <p className="truncate text-xs text-faint">{current.subtitle}</p>}
            <p className="truncate text-sm font-medium text-text">{current.title}</p>
          </div>
          {!error && (
            <p className="num shrink-0 text-xs text-faint">
              {formatDuration(currentTime)} / {formatDuration(duration)}
            </p>
          )}
        </div>
        {/* O erro ganha uma linha só dele e quebra se precisar: ao lado do título, não cabia no celular. */}
        {error && <p className="mt-0.5 text-xs text-negative">{player.error}</p>}
        <div className="relative mt-1 h-4">
          <div className="absolute inset-x-0 top-1.5 h-1 overflow-hidden rounded-full bg-raised">
            <div className="h-full bg-accent" style={{ width: `${played}%` }} />
          </div>
          <input
            type="range"
            aria-label={player.position}
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            className="seek"
          />
        </div>
      </div>
        <button type="button" aria-label={player.prev} onClick={prev} className={key}>
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M6 5h2v14H6zM20 5v14L9 12z" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={isPlaying ? player.pause : player.play}
          onClick={toggle}
          className={`btn-press flex size-11 shrink-0 items-center justify-center rounded-full ${isPlaying ? "bg-accent text-ground" : "bg-ground text-putty-light hover:text-text"}`}
        >
          {isPlaying ? (
            <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          ) : (
            <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 5v14l12-7z" />
            </svg>
          )}
        </button>
        <button type="button" aria-label={player.next} onClick={next} className={key}>
          <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M16 5h2v14h-2zM4 5v14l11-7z" />
          </svg>
        </button>
    </section>
  );
}
