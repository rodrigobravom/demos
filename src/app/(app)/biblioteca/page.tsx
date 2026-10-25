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
import { buttonStyles } from "@/components/ui/Modal";

export default function BibliotecaPage() {
  const [search, setSearch] = useState("");
  const q = useDeferredValue(search.trim());
  const uploader = useUploader();
  const uploading = Object.keys(uploader.progress).length > 0;
  const { tracks, projects, reload } = useTracks({ q }, uploading);
  const player = usePlayer();
  const [sharing, setSharing] = useState<{ target: ShareTarget; title: string } | null>(null);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Biblioteca</h1>
        <UploadButton onFiles={uploader.upload} />
      </header>
      <StorageBar />
      <input
        type="search"
        placeholder="Buscar demos"
        aria-label="Buscar demos"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className={buttonStyles.input}
      />
      {tracks && (
        <TrackList
          tracks={tracks}
          projects={projects}
          progress={uploader.progress}
          showProject
          emptyText={q ? "Nenhuma demo com esse nome." : "Nenhuma demo ainda. Toque em + Enviar para começar."}
          onChange={reload}
          onRetryUpload={uploader.retryUpload}
          onPlay={(i) => {
            const { items, start } = playableQueue(tracks, i);
            player.playQueue(items.map(ownerPlayable), start);
          }}
          currentTrackId={player.current?.id}
          onShare={(t) => setSharing({ target: { trackId: t.id }, title: t.title })}
        />
      )}
      {sharing && <ShareDialog target={sharing.target} title={sharing.title} onClose={() => setSharing(null)} />}
    </main>
  );
}
