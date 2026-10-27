"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ownerPlayable } from "@/components/player/playable";
import { usePlayer } from "@/components/player/PlayerProvider";
import { playableQueue } from "@/components/player/queue";
import { ShareDialog, type ShareTarget } from "@/components/share/ShareDialog";
import { AlbumCover } from "@/components/AlbumCover";
import { TrackList } from "@/components/tracks/TrackList";
import { useTracks } from "@/components/tracks/useTracks";
import { Modal } from "@/components/ui/Modal";
import { useT } from "@/components/i18n/LocaleProvider";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { useToast } from "@/components/ui/Toast";
import { UploadButton } from "@/components/upload/UploadButton";
import { useUploader } from "@/components/upload/useUploader";
import { api, errorMessage } from "@/lib/client/api";
import { randomCoverSeed } from "@/lib/cover";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { count, fill } from "@/lib/i18n/fill";
import { formatDuration } from "@/lib/format";
import type { TrackDTO } from "@/lib/types";

type Dialog = "rename" | "delete" | null;

// "4 faixas, 12:30 no total": o total soma só as faixas com duração conhecida.
function summary(tracks: TrackDTO[], t: Dictionary): string {
  const n = count(t.app.projects.tracks, tracks.length);
  const total = tracks.reduce((sum, track) => sum + (track.durationSeconds ?? 0), 0);
  return total > 0 ? fill(t.app.project.summary, { count: n, total: formatDuration(total) }) : n;
}

export default function ProjetoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const t = useT();
  const copy = t.app.project;
  const uploader = useUploader({ projectId: id });
  const uploading = Object.keys(uploader.progress).length > 0;
  const { tracks, projects, reload } = useTracks({ projectId: id }, uploading);
  const player = usePlayer();
  const [sharing, setSharing] = useState<{ target: ShareTarget; title: string } | null>(null);
  const project = projects.find((p) => p.id === id);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [name, setName] = useState("");
  // A arte na tela depois de "Outra arte" (undefined = a salva). Salvar é um pedido por vez: quando um volta e a
  // pessoa já sorteou outra, manda a nova. Assim a última arte que apareceu é sempre a que fica salva.
  const [shownSeed, setShownSeed] = useState<number | null | undefined>(undefined);
  const wantedSeed = useRef<number | null>(null);
  const savingSeed = useRef(false);
  // A última semente que o servidor confirmou nesta tela (undefined = nenhuma ainda: vale a do projeto).
  const confirmedSeed = useRef<number | null | undefined>(undefined);
  const coverSeed = shownSeed !== undefined ? shownSeed : (project?.coverSeed ?? null);

  async function anotherArt() {
    const seed = randomCoverSeed();
    setShownSeed(seed);
    wantedSeed.current = seed;
    if (savingSeed.current) return;
    savingSeed.current = true;
    try {
      let sent: number | null;
      do {
        sent = wantedSeed.current;
        await api(`/api/projects/${id}`, { method: "PATCH", json: { coverSeed: sent } });
        confirmedSeed.current = sent;
      } while (wantedSeed.current !== sent);
      reload();
    } catch (error) {
      setShownSeed(confirmedSeed.current);
      toast(errorMessage(error, t));
    } finally {
      savingSeed.current = false;
    }
  }

  async function reorder(trackIds: string[]) {
    try {
      await api(`/api/projects/${id}/reorder`, { method: "POST", json: { trackIds } });
    } catch (error) {
      toast(errorMessage(error, t));
    }
    reload();
  }

  async function rename(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api(`/api/projects/${id}`, { method: "PATCH", json: { name } });
      setDialog(null);
      reload();
    } catch (error) {
      toast(errorMessage(error, t));
    }
  }

  async function remove() {
    try {
      await api(`/api/projects/${id}`, { method: "DELETE" });
      router.push("/projetos");
    } catch (error) {
      toast(errorMessage(error, t));
    }
  }

  if (tracks && projects.length > 0 && !project) {
    return (
      <main className="px-4 py-10 text-center text-muted">
        {copy.notFound}{" "}
        <Link href="/projetos" className="text-text underline underline-offset-4">
          {copy.back}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-[14px] px-4 pt-4 md:px-[29px] md:pt-6">
      <Link href="/projetos" className="flex min-h-11 items-center self-start text-sm text-muted hover:text-text md:min-h-9">
        {copy.backShort}
      </Link>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end">
        {project && (
          <div className="flex shrink-0 flex-col items-start gap-3">
            <AlbumCover name={project.name} seed={coverSeed} className="w-36 sm:w-44" />
            <button type="button" className={buttonStyles.secondary} onClick={anotherArt}>
              {copy.another}
            </button>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="min-w-0">
            <h1 className="truncate font-display text-[22px] leading-tight tracking-[-0.03em] uppercase md:text-[28px]">{project?.name ?? ""}</h1>
            {tracks && <p className="num mt-1 text-sm text-muted">{summary(tracks, t)}</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {project && (
              <button
                type="button"
                className={buttonStyles.primary}
                onClick={() => setSharing({ target: { projectId: id }, title: project.name })}
              >
                {copy.share}
              </button>
            )}
            <UploadButton onFiles={uploader.upload} variant="secondary" />
            <button
              type="button"
              className={buttonStyles.secondary}
              onClick={() => {
                setName(project?.name ?? "");
                setDialog("rename");
              }}
            >
              {copy.rename}
            </button>
            <button type="button" className={buttonStyles.danger} onClick={() => setDialog("delete")}>
              {copy.delete}
            </button>
          </div>
        </div>
      </header>

      {tracks && (
        <TrackList
          tracks={tracks}
          projects={projects}
          progress={uploader.progress}
          emptyText={copy.empty}
          onChange={reload}
          onRetryUpload={uploader.retryUpload}
          onPlay={(i) => {
            const { items, start } = playableQueue(tracks, i);
            player.playQueue(
              items.map((t) => ownerPlayable(t, project?.name)),
              start,
            );
          }}
          currentTrackId={player.current?.id}
          onShare={(t) => setSharing({ target: { trackId: t.id }, title: t.title })}
          onReorder={reorder}
          numbered
        />
      )}

      <Modal open={dialog === "rename"} title={copy.renameTitle} onClose={() => setDialog(null)}>
        <form onSubmit={rename} className="flex flex-col gap-4">
          <label className={buttonStyles.label}>
            {t.app.projects.name}
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={buttonStyles.input}
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={() => setDialog(null)}>
              {t.app.projects.cancel}
            </button>
            <button type="submit" className={buttonStyles.primary}>
              {copy.save}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={dialog === "delete"} title={copy.deleteTitle} onClose={() => setDialog(null)}>
        <p className="mb-4">{fill(copy.deleteConfirm, { name: project?.name ?? "" })}</p>
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonStyles.secondary} onClick={() => setDialog(null)}>
            {t.app.projects.cancel}
          </button>
          <button type="button" className={buttonStyles.danger} onClick={remove}>
            {copy.deleteAction}
          </button>
        </div>
      </Modal>
      {sharing && <ShareDialog target={sharing.target} title={sharing.title} onClose={() => setSharing(null)} />}
    </main>
  );
}
