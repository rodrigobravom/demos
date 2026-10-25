"use client";

import { useState } from "react";
import { api, errorMessage, notifyLibraryChanged } from "@/lib/client/api";
import type { ProjectDTO, TrackDTO } from "@/lib/types";
import { buttonStyles, Modal } from "../ui/Modal";
import { useToast } from "../ui/Toast";

type View = "menu" | "rename" | "move" | "delete";

type TrackMenuProps = {
  track: TrackDTO;
  projects: ProjectDTO[];
  onClose: () => void;
  onChange: () => void;
  onShare?: (track: TrackDTO) => void;
};

export function TrackMenu({ track, projects, onClose, onChange, onShare }: TrackMenuProps) {
  const toast = useToast();
  const [view, setView] = useState<View>("menu");
  const [title, setTitle] = useState(track.title);
  const [projectId, setProjectId] = useState(track.projectId ?? "");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      onChange();
      notifyLibraryChanged();
      onClose();
    } catch (error) {
      toast(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const canDownload = track.status !== "uploading" && track.failureReason !== "invalid_audio";

  return (
    <Modal open title={track.title} onClose={onClose}>
      {view === "menu" && (
        <div className="flex flex-col gap-1">
          <button type="button" className={buttonStyles.menuItem} onClick={() => setView("rename")}>
            Renomear
          </button>
          <button type="button" className={buttonStyles.menuItem} onClick={() => setView("move")}>
            Mover para projeto
          </button>
          {onShare && track.status === "ready" && (
            <button type="button" className={buttonStyles.menuItem} onClick={() => onShare(track)}>
              Compartilhar
            </button>
          )}
          {canDownload && (
            <a href={`/api/tracks/${track.id}/download`} className={buttonStyles.menuItem} onClick={onClose}>
              Baixar original
            </a>
          )}
          <button type="button" className={`${buttonStyles.menuItem} text-danger`} onClick={() => setView("delete")}>
            Excluir
          </button>
        </div>
      )}

      {view === "rename" && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => api(`/api/tracks/${track.id}`, { method: "PATCH", json: { title } }));
          }}
        >
          <label className="flex flex-col gap-2 text-sm text-muted">
            Nome da faixa
            <input
              autoFocus
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              className={buttonStyles.input}
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              Salvar
            </button>
          </div>
        </form>
      )}

      {view === "move" && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => api(`/api/tracks/${track.id}`, { method: "PATCH", json: { projectId: projectId || null } }));
          }}
        >
          <label className="flex flex-col gap-2 text-sm text-muted">
            Projeto
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={buttonStyles.input}>
              <option value="">Sem projeto</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              Mover
            </button>
          </div>
        </form>
      )}

      {view === "delete" && (
        <div className="flex flex-col gap-4">
          <p>Excluir “{track.title}”? Isso apaga o arquivo para sempre.</p>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={onClose}>
              Cancelar
            </button>
            <button
              type="button"
              disabled={busy}
              className={buttonStyles.danger}
              onClick={() => run(() => api(`/api/tracks/${track.id}`, { method: "DELETE" }))}
            >
              Excluir
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
