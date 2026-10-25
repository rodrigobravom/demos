"use client";

import { useRef } from "react";
import { formatDuration } from "@/lib/format";
import { MESSAGES } from "@/lib/messages";
import type { TrackDTO } from "@/lib/types";
import { AUDIO_ACCEPT } from "../upload/UploadButton";

type TrackRowProps = {
  track: TrackDTO;
  projectName?: string;
  progress?: number;
  onMenu: () => void;
  onRetryUpload: (file: File) => void;
  onRetryProcessing: () => void;
  onPlay?: () => void;
  isCurrent?: boolean;
  reorder?: { onUp?: () => void; onDown?: () => void };
};

function Status({ track, progress, onRetry }: { track: TrackDTO; progress?: number; onRetry: () => void }) {
  const retry = (
    <button type="button" onClick={onRetry} className="min-h-11 px-2 font-medium text-accent-hover">
      Tentar de novo
    </button>
  );
  if (progress !== undefined) return <span className="text-muted">Enviando {progress}%</span>;
  if (track.status === "uploading") {
    return (
      <span className="flex items-center gap-1 text-danger">
        {MESSAGES.uploadInterrupted} {retry}
      </span>
    );
  }
  if (track.status === "processing") return <span className="text-muted">Processando…</span>;
  if (track.status === "failed") {
    if (track.failureReason === "invalid_audio") return <span className="text-danger">{MESSAGES.invalidAudio}</span>;
    return (
      <span className="flex items-center gap-1 text-danger">
        {MESSAGES.processingFailed} {retry}
      </span>
    );
  }
  return null;
}

export function TrackRow(props: TrackRowProps) {
  const { track, projectName, progress, onMenu, onRetryUpload, onRetryProcessing, onPlay, isCurrent, reorder } = props;
  const fileInput = useRef<HTMLInputElement>(null);
  const details = [
    projectName,
    track.durationSeconds !== null ? formatDuration(track.durationSeconds) : null,
    new Date(track.createdAt).toLocaleDateString("pt-BR"),
  ].filter(Boolean);

  return (
    <li className="flex items-center gap-2 border-b border-border py-2">
      <button
        type="button"
        onClick={onPlay}
        disabled={!onPlay}
        aria-label={`Tocar ${track.title}`}
        className="flex min-h-11 min-w-0 flex-1 flex-col items-start justify-center text-left"
      >
        <span className={`w-full truncate font-medium ${isCurrent ? "text-accent-hover" : ""}`}>{track.title}</span>
        <span className="w-full truncate text-sm text-muted">{details.join(" · ")}</span>
      </button>

      <div className="flex shrink-0 items-center text-sm">
        <Status
          track={track}
          progress={progress}
          onRetry={() => (track.status === "uploading" ? fileInput.current?.click() : onRetryProcessing())}
        />
      </div>

      {reorder && (
        <div className="flex shrink-0">
          <button
            type="button"
            aria-label="Mover para cima"
            disabled={!reorder.onUp}
            onClick={reorder.onUp}
            className="size-11 rounded-full text-muted hover:bg-surface-2 disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            aria-label="Mover para baixo"
            disabled={!reorder.onDown}
            onClick={reorder.onDown}
            className="size-11 rounded-full text-muted hover:bg-surface-2 disabled:opacity-30"
          >
            ↓
          </button>
        </div>
      )}

      <button
        type="button"
        aria-label="Mais opções"
        onClick={onMenu}
        className="size-11 shrink-0 rounded-full text-xl text-muted hover:bg-surface-2"
      >
        ⋯
      </button>

      <input
        ref={fileInput}
        type="file"
        accept={AUDIO_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) onRetryUpload(file);
        }}
      />
    </li>
  );
}
