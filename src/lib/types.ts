export type TrackStatus = "uploading" | "processing" | "ready" | "failed";
export type FailureReason = "invalid_audio" | "processing_error";

export type TrackDTO = {
  id: string;
  title: string;
  projectId: string | null;
  position: number;
  status: TrackStatus;
  failureReason: FailureReason | null;
  durationSeconds: number | null;
  originalExt: string;
  sizeBytes: number;
  createdAt: string;
};

export type ProjectDTO = {
  id: string;
  name: string;
  trackCount: number;
  createdAt: string;
  // Semente da arte escolhida em "Outra arte"; null = a arte que nasce do nome.
  coverSeed: number | null;
};

export type ShareLinkDTO = {
  id: string;
  token: string;
  url: string;
  trackId: string | null;
  projectId: string | null;
  isActive: boolean;
  allowDownload: boolean;
};

export type MeDTO = {
  id: string;
  email: string;
  displayName: string | null;
  storageUsedBytes: number;
  storageLimitBytes: number;
};

export type ApiErrorBody = { error: { code: string; message: string } };
