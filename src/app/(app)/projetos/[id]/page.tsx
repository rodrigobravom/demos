"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ownerPlayable } from "@/components/player/playable";
import { usePlayer } from "@/components/player/PlayerProvider";
import { playableQueue } from "@/components/player/queue";
import { ShareDialog, type ShareTarget } from "@/components/share/ShareDialog";
import { TrackList } from "@/components/tracks/TrackList";
import { useTracks } from "@/components/tracks/useTracks";
import { buttonStyles, Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { UploadButton } from "@/components/upload/UploadButton";
import { useUploader } from "@/components/upload/useUploader";
import { api, errorMessage } from "@/lib/client/api";

type Dialog = "rename" | "delete" | null;

export default function ProjetoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const uploader = useUploader({ projectId: id });
  const uploading = Object.keys(uploader.progress).length > 0;
  const { tracks, projects, reload } = useTracks({ projectId: id }, uploading);
  const player = usePlayer();
  const [sharing, setSharing] = useState<{ target: ShareTarget; title: string } | null>(null);
  const project = projects.find((p) => p.id === id);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [name, setName] = useState("");

  async function reorder(trackIds: string[]) {
    try {
      await api(`/api/projects/${id}/reorder`, { method: "POST", json: { trackIds } });
    } catch (error) {
      toast(errorMessage(error));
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
      toast(errorMessage(error));
    }
  }

  async function remove() {
    try {
      await api(`/api/projects/${id}`, { method: "DELETE" });
      router.push("/projetos");
    } catch (error) {
      toast(errorMessage(error));
    }
  }

  if (tracks && projects.length > 0 && !project) {
    return (
      <main className="px-4 py-10 text-center text-muted">
        Projeto não encontrado. <Link href="/projetos" className="text-accent-hover">Voltar</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <Link href="/projetos" className="min-h-11 self-start py-2 text-sm text-muted">
        ← Projetos
      </Link>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 truncate text-2xl font-bold">{project?.name ?? ""}</h1>
        <UploadButton onFiles={uploader.upload} />
      </header>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonStyles.secondary}
          onClick={() => {
            setName(project?.name ?? "");
            setDialog("rename");
          }}
        >
          Renomear
        </button>
        {project && (
          <button
            type="button"
            className={buttonStyles.secondary}
            onClick={() => setSharing({ target: { projectId: id }, title: project.name })}
          >
            Compartilhar projeto
          </button>
        )}
        <button type="button" className={`${buttonStyles.secondary} text-danger`} onClick={() => setDialog("delete")}>
          Excluir projeto
        </button>
      </div>

      {tracks && (
        <TrackList
          tracks={tracks}
          projects={projects}
          progress={uploader.progress}
          emptyText="Nenhuma faixa neste projeto ainda."
          onChange={reload}
          onRetryUpload={uploader.retryUpload}
          onPlay={(i) => {
            const { items, start } = playableQueue(tracks, i);
            player.playQueue(items.map(ownerPlayable), start);
          }}
          currentTrackId={player.current?.id}
          onShare={(t) => setSharing({ target: { trackId: t.id }, title: t.title })}
          onReorder={reorder}
        />
      )}

      <Modal open={dialog === "rename"} title="Renomear projeto" onClose={() => setDialog(null)}>
        <form onSubmit={rename} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm text-muted">
            Nome do projeto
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
              Cancelar
            </button>
            <button type="submit" className={buttonStyles.primary}>
              Salvar
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={dialog === "delete"} title="Excluir projeto" onClose={() => setDialog(null)}>
        <p className="mb-4">Excluir o projeto “{project?.name}”? As faixas não serão apagadas.</p>
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonStyles.secondary} onClick={() => setDialog(null)}>
            Cancelar
          </button>
          <button type="button" className={buttonStyles.danger} onClick={remove}>
            Excluir
          </button>
        </div>
      </Modal>
      {sharing && <ShareDialog target={sharing.target} title={sharing.title} onClose={() => setSharing(null)} />}
    </main>
  );
}
