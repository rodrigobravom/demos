import type { TrackStatus } from "../types";

export function canAccessSharedTrack(
  link: { isActive: boolean; allowDownload: boolean } | null,
  track: { status: TrackStatus; inShare: boolean } | null,
  action: "play" | "download",
): boolean {
  if (!link || !link.isActive) return false;
  if (!track || !track.inShare || track.status !== "ready") return false;
  return action === "play" || link.allowDownload;
}
