import type { FailureReason, TrackDTO, TrackStatus } from "../types";

export type TrackRow = {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  position: number;
  status: TrackStatus;
  failure_reason: FailureReason | null;
  original_key: string;
  original_ext: string;
  original_mime: string;
  original_size_bytes: number;
  preview_key: string | null;
  preview_size_bytes: number | null;
  duration_seconds: number | null;
  created_at: string;
  updated_at: string;
};

export function toTrackDTO(row: TrackRow): TrackDTO {
  return {
    id: row.id,
    title: row.title,
    projectId: row.project_id,
    position: row.position,
    status: row.status,
    failureReason: row.failure_reason,
    durationSeconds: row.duration_seconds,
    originalExt: row.original_ext,
    sizeBytes: Number(row.original_size_bytes) + Number(row.preview_size_bytes ?? 0),
    createdAt: row.created_at,
  };
}
