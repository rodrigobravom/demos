"use client";

import { useCallback, useState } from "react";
import { api, errorMessage, notifyLibraryChanged } from "@/lib/client/api";
import type { TrackDTO } from "@/lib/types";
import { validateUpload } from "@/lib/validation";
import { useT } from "../i18n/LocaleProvider";
import { useToast } from "../ui/Toast";

type UploadUrl = { uploadUrl: string; contentType: string };

export type UploadResult = { file: File; ok: true } | { file: File; ok: false; error: string };

function putWithProgress(url: string, file: File, contentType: string, onProgress: (pct: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`PUT ${xhr.status}`)));
    xhr.onerror = () => reject(new Error("network"));
    xhr.send(file);
  });
}

// Depois de cada mudança dispara LIBRARY_CHANGED; as listas e a barra de espaço recarregam.
// Com notify: false, os erros não viram aviso: quem chama mostra o resultado de cada arquivo.
export function useUploader(opts: { projectId?: string; notify?: boolean } = {}) {
  const { projectId, notify = true } = opts;
  const toast = useToast();
  const t = useT();
  const [progress, setProgress] = useState<Record<string, number>>({});

  const setPct = useCallback((id: string, pct: number | null) => {
    setProgress((current) => {
      const next = { ...current };
      if (pct === null) delete next[id];
      else next[id] = pct;
      return next;
    });
  }, []);

  const fail = useCallback(
    (file: File, error: string): UploadResult => {
      if (notify) toast(error);
      return { file, ok: false, error };
    },
    [notify, toast],
  );

  const sendFile = useCallback(
    async (trackId: string, file: File, upload: UploadUrl): Promise<UploadResult> => {
      setPct(trackId, 0);
      try {
        await putWithProgress(upload.uploadUrl, file, upload.contentType, (pct) => setPct(trackId, pct));
        await api(`/api/tracks/${trackId}/complete`, { method: "POST" });
        return { file, ok: true };
      } catch (error) {
        return fail(file, error instanceof Error && error.message === "network" ? t.common.errors.offline : errorMessage(error, t));
      } finally {
        setPct(trackId, null);
        notifyLibraryChanged();
      }
    },
    [fail, setPct, t],
  );

  const upload = useCallback(
    async (files: File[]): Promise<UploadResult[]> => {
      const results: UploadResult[] = [];
      for (const file of files) {
        const check = validateUpload({ filename: file.name, size: file.size });
        if (!check.ok) {
          results.push(fail(file, t.app.upload.errors[check.code]));
          continue;
        }
        try {
          const res = await api<{ track: TrackDTO } & UploadUrl>("/api/uploads", {
            method: "POST",
            json: { filename: file.name, size: file.size, mimeType: file.type, projectId },
          });
          setPct(res.track.id, 0);
          notifyLibraryChanged();
          results.push(await sendFile(res.track.id, file, res));
        } catch (error) {
          results.push(fail(file, errorMessage(error, t)));
        }
      }
      return results;
    },
    [fail, projectId, sendFile, setPct, t],
  );

  const retryUpload = useCallback(
    async (trackId: string, file: File) => {
      try {
        const res = await api<UploadUrl>(`/api/tracks/${trackId}/retry`, { method: "POST" });
        return await sendFile(trackId, file, res);
      } catch (error) {
        return fail(file, errorMessage(error, t));
      }
    },
    [fail, sendFile, t],
  );

  return { upload, retryUpload, progress };
}
