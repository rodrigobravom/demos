import type { FailureReason, TrackStatus } from "@/lib/types";

export function nextIndex(len: number, i: number): number | null {
  return i + 1 < len ? i + 1 : null;
}

// Como nos players de música: depois de 3 s, "anterior" volta ao início da mesma faixa.
export function prevIndex(len: number, i: number, currentTime: number): number {
  if (currentTime > 3) return i;
  return Math.min(Math.max(0, i - 1), Math.max(0, len - 1));
}

type QueueCandidate = { id: string; status: TrackStatus; failureReason: FailureReason | null };

// Só entram na fila faixas com áudio disponível (envio interrompido e arquivo inválido ficam de fora).
export function playableQueue<T extends QueueCandidate>(tracks: T[], startIndex: number): { items: T[]; start: number } {
  const items = tracks.filter((t) => t.status !== "uploading" && t.failureReason !== "invalid_audio");
  return { items, start: Math.max(0, items.findIndex((t) => t.id === tracks[startIndex]?.id)) };
}
