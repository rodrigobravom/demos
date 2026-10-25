"use client";

import { formatDuration } from "@/lib/format";
import { usePlayer } from "./PlayerProvider";

const control = "flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-2";

// Fica acima da barra inferior no celular e no rodapé (ao lado da barra lateral) no computador.
export function MiniPlayer({ withNav = true }: { withNav?: boolean }) {
  const { current, isPlaying, currentTime, duration, error, toggle, next, prev, seek } = usePlayer();
  if (!current) return null;

  const position = withNav
    ? "bottom-[calc(3.5rem+env(safe-area-inset-bottom))] md:bottom-0 md:left-56"
    : "bottom-0 pb-[env(safe-area-inset-bottom)]";

  return (
    <section
      aria-label="Player"
      className={`fixed inset-x-0 z-30 border-t border-border bg-surface-2/95 px-3 py-2 backdrop-blur ${position}`}
    >
      <input
        type="range"
        aria-label="Posição"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(currentTime, duration || 0)}
        onChange={(e) => seek(Number(e.target.value))}
        className="block h-2 w-full cursor-pointer accent-accent"
      />
      <div className="mt-1 flex items-center gap-1">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{current.title}</p>
          <p className="text-xs text-muted">
            {error ?? `${formatDuration(currentTime)} / ${formatDuration(duration)}`}
          </p>
        </div>
        <button type="button" aria-label="Anterior" onClick={prev} className={control}>
          <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M6 5h2v14H6zM20 5v14L9 12z" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={isPlaying ? "Pausar" : "Tocar"}
          onClick={toggle}
          className={`${control} bg-accent text-on-accent hover:bg-accent-hover`}
        >
          {isPlaying ? (
            <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          ) : (
            <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M7 5v14l12-7z" />
            </svg>
          )}
        </button>
        <button type="button" aria-label="Próxima" onClick={next} className={control}>
          <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M16 5h2v14h-2zM4 5v14l11-7z" />
          </svg>
        </button>
      </div>
    </section>
  );
}
