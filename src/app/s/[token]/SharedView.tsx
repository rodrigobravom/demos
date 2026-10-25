"use client";

import { MiniPlayer } from "@/components/player/MiniPlayer";
import { PlayerProvider, usePlayer, type PlayableTrack } from "@/components/player/PlayerProvider";
import { api } from "@/lib/client/api";
import { formatDuration } from "@/lib/format";
import { MESSAGES } from "@/lib/messages";

type SharedTrack = { id: string; title: string; durationSeconds: number | null };
type SharedViewProps = {
  token: string;
  kind: "track" | "project";
  title: string;
  allowDownload: boolean;
  tracks: SharedTrack[];
};

function TrackItems({ token, tracks, allowDownload }: Pick<SharedViewProps, "token" | "tracks" | "allowDownload">) {
  const player = usePlayer();
  const playable: PlayableTrack[] = tracks.map((t) => ({
    ...t,
    getUrl: () => api<{ url: string }>(`/api/s/${token}/play/${t.id}`).then((r) => r.url),
  }));

  return (
    <ul>
      {tracks.map((t, i) => (
        <li key={t.id} className="flex items-center gap-2 border-b border-border py-2">
          <button
            type="button"
            aria-label={`Tocar ${t.title}`}
            onClick={() => player.playQueue(playable, i)}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M7 5v14l12-7z" />
              </svg>
            </span>
            <span className={`truncate font-medium ${player.current?.id === t.id ? "text-accent-hover" : ""}`}>
              {t.title}
            </span>
          </button>
          {t.durationSeconds !== null && (
            <span className="shrink-0 text-sm text-muted">{formatDuration(t.durationSeconds)}</span>
          )}
          {allowDownload && (
            <a
              href={`/api/s/${token}/download/${t.id}`}
              className="flex min-h-11 shrink-0 items-center rounded-full border border-border px-4 text-sm hover:bg-surface-2"
            >
              Baixar
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SharedView({ token, kind, title, allowDownload, tracks }: SharedViewProps) {
  return (
    <PlayerProvider>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-10 pb-40">
        <header className="flex flex-col gap-1">
          <p className="text-sm text-muted">{kind === "project" ? "Projeto compartilhado" : "Demo compartilhada"}</p>
          <h1 className="text-3xl font-bold tracking-tight break-words">{title}</h1>
        </header>
        {tracks.length === 0 ? (
          <p className="py-10 text-center text-muted">{MESSAGES.emptyProject}</p>
        ) : (
          <TrackItems token={token} tracks={tracks} allowDownload={allowDownload} />
        )}
        <p className="text-center text-xs text-muted">
          Enviado pelo <span className="font-semibold text-text">Demos</span>
        </p>
      </main>
      <MiniPlayer withNav={false} />
    </PlayerProvider>
  );
}
