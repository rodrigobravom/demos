"use client";

import { useState } from "react";
import { api, errorMessage, notifyLibraryChanged } from "@/lib/client/api";
import type { ProjectDTO, TrackDTO } from "@/lib/types";
import { Modal } from "../ui/Modal";
import { buttonStyles } from "../ui/buttonStyles";
import { fill } from "@/lib/i18n/fill";
import { useT } from "../i18n/LocaleProvider";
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
  const t = useT();
  const copy = t.app.menu;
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
      toast(errorMessage(error, t));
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
            {copy.rename}
          </button>
          <button type="button" className={buttonStyles.menuItem} onClick={() => setView("move")}>
            {copy.move}
          </button>
          {onShare && track.status === "ready" && (
            <button type="button" className={buttonStyles.menuItem} onClick={() => onShare(track)}>
              {copy.share}
            </button>
          )}
          {canDownload && (
            <a href={`/api/tracks/${track.id}/download`} className={buttonStyles.menuItem} onClick={onClose}>
              {copy.download}
            </a>
          )}
          <button type="button" className={`${buttonStyles.menuItem} text-negative`} onClick={() => setView("delete")}>
            {copy.delete}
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
          <label className={buttonStyles.label}>
            {copy.trackName}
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
              {copy.cancel}
            </button>
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              {copy.save}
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
          <label className={buttonStyles.label}>
            {copy.project}
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={buttonStyles.input}>
              <option value="">{copy.noProject}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={onClose}>
              {copy.cancel}
            </button>
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              {copy.moveAction}
            </button>
          </div>
        </form>
      )}

      {view === "delete" && (
        <div className="flex flex-col gap-4">
          <p>{fill(copy.deleteConfirm, { title: track.title })}</p>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={onClose}>
              {copy.cancel}
            </button>
            <button
              type="button"
              disabled={busy}
              className={buttonStyles.danger}
              onClick={() => run(() => api(`/api/tracks/${track.id}`, { method: "DELETE" }))}
            >
              {copy.deleteAction}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
