"use client";

import { useCallback, useState } from "react";
import { api, errorMessage, notifyLibraryChanged } from "@/lib/client/api";
import { MESSAGES } from "@/lib/messages";
import type { TrackDTO } from "@/lib/types";
import { validateUpload } from "@/lib/validation";
import { useToast } from "../ui/Toast";

type UploadUrl = { uploadUrl: string; contentType: string };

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
export function useUploader(opts: { projectId?: string } = {}) {
  const { projectId } = opts;
  const toast = useToast();
  const [progress, setProgress] = useState<Record<string, number>>({});

  const setPct = useCallback((id: string, pct: number | null) => {
    setProgress((current) => {
      const next = { ...current };
      if (pct === null) delete next[id];
      else next[id] = pct;
      return next;
    });
  }, []);

  const sendFile = useCallback(
    async (trackId: string, file: File, upload: UploadUrl) => {
      setPct(trackId, 0);
      try {
        await putWithProgress(upload.uploadUrl, file, upload.contentType, (pct) => setPct(trackId, pct));
        await api(`/api/tracks/${trackId}/complete`, { method: "POST" });
      } catch (error) {
        toast(error instanceof Error && error.message === "network" ? MESSAGES.offline : errorMessage(error));
      } finally {
        setPct(trackId, null);
        notifyLibraryChanged();
      }
    },
    [setPct, toast],
  );

  const upload = useCallback(
    async (files: File[]) => {
      for (const file of files) {
        const check = validateUpload({ filename: file.name, size: file.size });
        if (!check.ok) {
          toast(MESSAGES[check.code]);
          continue;
        }
        try {
          const res = await api<{ track: TrackDTO } & UploadUrl>("/api/uploads", {
            method: "POST",
            json: { filename: file.name, size: file.size, mimeType: file.type, projectId },
          });
          setPct(res.track.id, 0);
          notifyLibraryChanged();
          await sendFile(res.track.id, file, res);
        } catch (error) {
          toast(errorMessage(error));
        }
      }
    },
    [projectId, sendFile, setPct, toast],
  );

  const retryUpload = useCallback(
    async (trackId: string, file: File) => {
      try {
        const res = await api<UploadUrl>(`/api/tracks/${trackId}/retry`, { method: "POST" });
        await sendFile(trackId, file, res);
      } catch (error) {
        toast(errorMessage(error));
      }
    },
    [sendFile, toast],
  );

  return { upload, retryUpload, progress };
}
