"use client";

import { useRef } from "react";
import { formatDuration } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import { htmlLang } from "@/lib/i18n/locale";
import type { TrackDTO } from "@/lib/types";
import { AlbumCover } from "../AlbumCover";
import { useLocale, useT } from "../i18n/LocaleProvider";
import { AUDIO_ACCEPT } from "../upload/UploadButton";

type TrackRowProps = {
  track: TrackDTO;
  number?: number;
  projectName?: string;
  projectCoverSeed?: number | null;
  progress?: number;
  onMenu: () => void;
  onRetryUpload: (file: File) => void;
  onRetryProcessing: () => void;
  onPlay?: () => void;
  isCurrent?: boolean;
  reorder?: { onUp?: () => void; onDown?: () => void };
};

const pill = "inline-flex h-6 flex-none items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap";

function Status({ track, progress, onRetry }: { track: TrackDTO; progress?: number; onRetry: () => void }) {
  const { tracks: copy } = useT().app;
  const retry = (
    <button type="button" onClick={onRetry} className="min-h-11 px-2 text-sm font-medium text-text md:min-h-8">
      {copy.retry}
    </button>
  );
  if (progress !== undefined) return <span className={`${pill} num bg-raised text-text`}>{fill(copy.uploading, { pct: progress })}</span>;
  if (track.status === "uploading") {
    return (
      <span className="flex items-center gap-1">
        <span className={`${pill} bg-negative-bg text-negative`}>{copy.interrupted}</span>
        {retry}
      </span>
    );
  }
  if (track.status === "processing") return <span className={`${pill} bg-raised text-muted`}>{copy.processing}</span>;
  if (track.status === "failed") {
    if (track.failureReason === "invalid_audio") {
      return <span className={`${pill} bg-negative-bg text-negative`}>{copy.invalidAudio}</span>;
    }
    return (
      <span className="flex items-center gap-1">
        <span className={`${pill} bg-negative-bg text-negative`}>{copy.failed}</span>
        {retry}
      </span>
    );
  }
  return null;
}

// Três barrinhas âmbar na faixa que está tocando: o único dado colorido da lista.
function PlayingMark() {
  const { tracks } = useT().app;
  return (
    <svg className="size-3 shrink-0" viewBox="0 0 12 12" aria-label={tracks.playing} role="img">
      <rect x="0" y="4" width="3" height="8" rx="1" fill="var(--color-accent)" />
      <rect x="4.5" y="0" width="3" height="12" rx="1" fill="var(--color-accent)" />
      <rect x="9" y="6" width="3" height="6" rx="1" fill="var(--color-accent)" />
    </svg>
  );
}

export function TrackRow(props: TrackRowProps) {
  const { track, number, projectName, projectCoverSeed, progress, onMenu, onRetryUpload, onRetryProcessing, onPlay, isCurrent, reorder } =
    props;
  const fileInput = useRef<HTMLInputElement>(null);
  const locale = useLocale();
  const { tracks: copy } = useT().app;
  const date = new Date(track.createdAt).toLocaleDateString(htmlLang(locale), { day: "numeric", month: "short" });
  const status = <Status track={track} progress={progress} onRetry={() => (track.status === "uploading" ? fileInput.current?.click() : onRetryProcessing())} />;
  const hasStatus = progress !== undefined || track.status !== "ready";
  const duration = track.durationSeconds !== null ? formatDuration(track.durationSeconds) : "–";
  // Com as setas de ordem, no celular a duração desce para a segunda linha e o nome ganha espaço.
  const compact = Boolean(reorder) && !hasStatus;

  return (
    <li className="flex min-h-[72px] items-center gap-2 border-b border-rule px-4 py-2 last:border-b-0 sm:gap-3">
      {number !== undefined && <span className="num w-5 shrink-0 text-right text-sm text-faint">{number}</span>}
      {/* Na biblioteca, a capa pequena do projeto diz de que álbum é a faixa; sem projeto, um quadrado neutro. */}
      {number === undefined &&
        (projectName ? (
          <AlbumCover name={projectName} seed={projectCoverSeed} showName={false} className="w-10 shrink-0" />
        ) : (
          <span aria-hidden className="size-10 shrink-0 rounded-[var(--radius-art)] bg-raised" />
        ))}
      <button
        type="button"
        onClick={onPlay}
        disabled={!onPlay}
        aria-label={fill(copy.play, { title: track.title })}
        className="flex min-h-11 min-w-0 flex-1 flex-col items-start justify-center gap-0.5 text-left disabled:cursor-default"
      >
        <span className="flex w-full min-w-0 items-center gap-2">
          {isCurrent && <PlayingMark />}
          <span className="truncate text-sm font-medium">{track.title}</span>
        </span>
        <span className="flex w-full min-w-0 gap-3 text-xs text-faint">
          {projectName && <span className="truncate">{projectName}</span>}
          {compact && <span className="num shrink-0 sm:hidden">{duration}</span>}
          <span className={`shrink-0 ${compact ? "hidden sm:inline" : ""}`}>{date}</span>
        </span>
      </button>

      {hasStatus ? (
        <div className="flex shrink-0 items-center">{status}</div>
      ) : (
        <span className={`num shrink-0 text-sm text-muted ${compact ? "hidden sm:inline" : ""}`}>{duration}</span>
      )}

      {reorder && (
        <div className="flex shrink-0">
          <button
            type="button"
            aria-label={copy.up}
            disabled={!reorder.onUp}
            onClick={reorder.onUp}
            className="size-11 rounded-full text-muted hover:bg-raised disabled:opacity-30 md:size-9"
          >
            ↑
          </button>
          <button
            type="button"
            aria-label={copy.down}
            disabled={!reorder.onDown}
            onClick={reorder.onDown}
            className="size-11 rounded-full text-muted hover:bg-raised disabled:opacity-30 md:size-9"
          >
            ↓
          </button>
        </div>
      )}

      <button
        type="button"
        aria-label={copy.more}
        onClick={onMenu}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-raised hover:text-text md:size-9"
      >
        <svg className="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
        </svg>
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
