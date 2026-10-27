"use client";

import Link from "next/link";
import { AlbumCover } from "@/components/AlbumCover";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { useT } from "@/components/i18n/LocaleProvider";
import { Wordmark } from "@/components/Mark";
import { MiniPlayer } from "@/components/player/MiniPlayer";
import { PlayerProvider, usePlayer, type PlayableTrack } from "@/components/player/PlayerProvider";
import { api } from "@/lib/client/api";
import { formatDuration } from "@/lib/format";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { count, fill } from "@/lib/i18n/fill";
import { buttonStyles } from "@/components/ui/buttonStyles";

type SharedTrack = { id: string; title: string; durationSeconds: number | null };
type SharedViewProps = {
  token: string;
  kind: "track" | "project";
  title: string;
  cover: { name: string; seed: number | null };
  allowDownload: boolean;
  tracks: SharedTrack[];
};

function summary(text: Dictionary["share"], kind: SharedViewProps["kind"], tracks: SharedTrack[]): string {
  const total = tracks.reduce((sum, t) => sum + (t.durationSeconds ?? 0), 0);
  const duration = formatDuration(total);
  if (kind === "track") return total > 0 ? fill(text.summary.track, { duration }) : text.summary.trackBare;
  const n = count(text.tracks, tracks.length);
  return total > 0 ? fill(text.summary.project, { count: n, total: duration }) : fill(text.summary.projectBare, { count: n });
}

function Album({ token, kind, title, cover, allowDownload, tracks }: SharedViewProps) {
  const text = useT().share;
  const player = usePlayer();
  const playable: PlayableTrack[] = tracks.map((t) => ({
    ...t,
    subtitle: kind === "project" ? title : undefined,
    getUrl: () => api<{ url: string }>(`/api/s/${token}/play/${t.id}`).then((r) => r.url),
  }));

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-44 md:px-8 md:pt-8">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" aria-label={text.home} className="inline-flex min-h-11 items-center">
          <Wordmark size={22} />
        </Link>
        <LanguageSwitch />
      </div>

      <header className="mt-8 grid gap-8 md:mt-14 md:grid-cols-[minmax(0,420px)_1fr] md:items-end md:gap-12">
        <AlbumCover name={cover.name} seed={cover.seed} className="w-full max-w-[420px]" />
        <div className="flex flex-col items-start gap-5">
          <h1 className="font-display text-[clamp(30px,5vw,64px)] leading-[1.02] tracking-[-0.035em] break-words uppercase">{title}</h1>
          <p className="num max-w-[44ch] text-lg leading-relaxed text-muted">{summary(text, kind, tracks)}</p>
          {kind === "project" && tracks.length > 1 && (
            <button
              type="button"
              onClick={() => player.playQueue(playable, 0)}
              className={buttonStyles.cta}
            >
              {text.playAll}
            </button>
          )}
        </div>
      </header>

      <section aria-label={text.list} className="mt-12 md:mt-16">
        {tracks.length === 0 ? (
          <p className="rounded-[var(--radius-card)] bg-surface px-4 py-10 text-center text-base text-muted">
            {text.emptyProject}
          </p>
        ) : (
          <ol className="overflow-hidden rounded-[var(--radius-card)] bg-surface">
            {tracks.map((t, i) => {
              const current = player.current?.id === t.id;
              return (
                <li key={t.id} className="flex min-h-[72px] items-center gap-3 border-b border-rule px-4 py-2 last:border-b-0">
                  <span className="num w-5 shrink-0 text-right text-sm text-faint">{i + 1}</span>
                  <button
                    type="button"
                    aria-label={fill(text.play, { title: t.title })}
                    onClick={() => player.playQueue(playable, i)}
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-raised text-text">
                      <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <path d="M7 5v14l12-7z" />
                      </svg>
                    </span>
                    <span className={`truncate text-base font-medium ${current ? "text-accent" : ""}`}>{t.title}</span>
                  </button>
                  {t.durationSeconds !== null && (
                    <span className="num shrink-0 text-sm text-muted">{formatDuration(t.durationSeconds)}</span>
                  )}
                  {allowDownload && (
                    <a
                      href={`/api/s/${token}/download/${t.id}`}
                      className={`${buttonStyles.secondary} shrink-0 px-4`}
                    >
                      {text.download}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <footer className="mt-16 flex flex-col gap-2 text-base text-muted">
        <p>{text.pitch}</p>
        <Link href="/" className="flex min-h-11 items-center self-start font-medium text-text underline underline-offset-4">
          {text.meet}
        </Link>
      </footer>
    </main>
  );
}

export function SharedView(props: SharedViewProps) {
  return (
    <PlayerProvider>
      <Album {...props} />
      <MiniPlayer withNav={false} />
    </PlayerProvider>
  );
}
