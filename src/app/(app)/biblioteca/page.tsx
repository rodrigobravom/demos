"use client";

import { useDeferredValue, useState } from "react";
import { StorageBar } from "@/components/StorageBar";
import { ownerPlayable } from "@/components/player/playable";
import { usePlayer } from "@/components/player/PlayerProvider";
import { playableQueue } from "@/components/player/queue";
import { ShareDialog, type ShareTarget } from "@/components/share/ShareDialog";
import { TrackList } from "@/components/tracks/TrackList";
import { useTracks } from "@/components/tracks/useTracks";
import { UploadButton } from "@/components/upload/UploadButton";
import { useUploader } from "@/components/upload/useUploader";
import { useT } from "@/components/i18n/LocaleProvider";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { count, fill } from "@/lib/i18n/fill";

export default function BibliotecaPage() {
  const { library } = useT().app;
  const [search, setSearch] = useState("");
  const q = useDeferredValue(search.trim());
  const uploader = useUploader();
  const uploading = Object.keys(uploader.progress).length > 0;
  const { tracks, projects, reload } = useTracks({ q }, uploading);
  const player = usePlayer();
  const [sharing, setSharing] = useState<{ target: ShareTarget; title: string } | null>(null);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-[14px] px-4 pt-6 md:px-[29px] md:pt-9">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[22px] leading-tight tracking-[-0.03em] uppercase md:text-[28px]">{library.title}</h1>
          {tracks && (
            <p className="num mt-1 text-sm text-muted">
              {q ? fill(library.matching, { n: tracks.length, q }) : count(library.demos, tracks.length)}
            </p>
          )}
        </div>
        <UploadButton onFiles={uploader.upload} />
      </header>
      <div className="grid gap-[14px] md:grid-cols-[1fr_200px] md:items-center">
        <input
          type="search"
          placeholder={library.search}
          aria-label={library.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={buttonStyles.input}
        />
        <StorageBar />
      </div>
      {tracks && (
        <TrackList
          tracks={tracks}
          projects={projects}
          progress={uploader.progress}
          showProject
          emptyText={q ? library.emptySearch : library.empty}
          onChange={reload}
          onRetryUpload={uploader.retryUpload}
          onPlay={(i) => {
            const { items, start } = playableQueue(tracks, i);
            const names = new Map(projects.map((p) => [p.id, p.name]));
            player.playQueue(
              items.map((t) => ownerPlayable(t, t.projectId ? names.get(t.projectId) : undefined)),
              start,
            );
          }}
          currentTrackId={player.current?.id}
          onShare={(t) => setSharing({ target: { trackId: t.id }, title: t.title })}
        />
      )}
      {sharing && <ShareDialog target={sharing.target} title={sharing.title} onClose={() => setSharing(null)} />}
    </main>
  );
}
