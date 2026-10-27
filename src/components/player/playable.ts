import { api } from "@/lib/client/api";
import type { TrackDTO } from "@/lib/types";
import type { PlayableTrack } from "./PlayerProvider";

// Faixa do próprio usuário: a URL de tocar vem da rota autenticada.
export function ownerPlayable(track: TrackDTO, subtitle?: string): PlayableTrack {
  return {
    id: track.id,
    title: track.title,
    subtitle,
    durationSeconds: track.durationSeconds,
    getUrl: () => api<{ url: string }>(`/api/tracks/${track.id}/play`).then((r) => r.url),
  };
}
