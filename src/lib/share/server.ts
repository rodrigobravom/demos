import { adminClient } from "../supabase/admin";
import type { ShareLinkDTO } from "../types";

export type SharedTrack = {
  id: string;
  title: string;
  durationSeconds: number | null;
  previewKey: string;
  originalKey: string;
  originalExt: string;
};

export type SharedItem = {
  link: { id: string; isActive: boolean; allowDownload: boolean };
  kind: "track" | "project";
  title: string;
  // A arte da capa: a do projeto (com a semente escolhida) ou, numa faixa sem projeto, a do título.
  cover: { name: string; seed: number | null };
  tracks: SharedTrack[];
};

export type ShareLinkRow = {
  id: string;
  token: string;
  track_id: string | null;
  project_id: string | null;
  is_active: boolean;
  allow_download: boolean;
};

export function toShareLinkDTO(row: ShareLinkRow): ShareLinkDTO {
  return {
    id: row.id,
    token: row.token,
    url: `${process.env.NEXT_PUBLIC_SITE_URL}/s/${row.token}`,
    trackId: row.track_id,
    projectId: row.project_id,
    isActive: row.is_active,
    allowDownload: row.allow_download,
  };
}

type TrackFields = {
  id: string;
  title: string;
  duration_seconds: number | null;
  preview_key: string | null;
  original_key: string;
  original_ext: string;
};

const TRACK_FIELDS = "id, title, duration_seconds, preview_key, original_key, original_ext";

function toSharedTrack(t: TrackFields): SharedTrack {
  return {
    id: t.id,
    title: t.title,
    durationSeconds: t.duration_seconds,
    previewKey: t.preview_key!,
    originalKey: t.original_key,
    originalExt: t.original_ext,
  };
}

// O que um link público mostra: só faixas prontas. Link inexistente ou inativo devolve null.
export async function getSharedItem(token: string): Promise<SharedItem | null> {
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) return null;
  const admin = adminClient();
  const { data } = await admin
    .from("share_links")
    .select("id, is_active, allow_download, track_id, project_id")
    .eq("token", token)
    .maybeSingle();
  if (!data || !data.is_active) return null;
  const link = { id: data.id as string, isActive: true, allowDownload: data.allow_download as boolean };

  if (data.track_id) {
    const { data: track } = await admin
      .from("tracks")
      .select(`${TRACK_FIELDS}, status, project_id`)
      .eq("id", data.track_id)
      .maybeSingle();
    if (!track) return null;
    const ready = track.status === "ready" && track.preview_key;
    const album = track.project_id
      ? (await admin.from("projects").select("name, cover_seed").eq("id", track.project_id).maybeSingle()).data
      : null;
    const cover = album
      ? { name: album.name as string, seed: album.cover_seed as number | null }
      : { name: track.title, seed: null };
    return { link, kind: "track", title: track.title, cover, tracks: ready ? [toSharedTrack(track)] : [] };
  }

  const { data: project } = await admin
    .from("projects")
    .select("name, cover_seed")
    .eq("id", data.project_id)
    .maybeSingle();
  if (!project) return null;
  const { data: tracks } = await admin
    .from("tracks")
    .select(TRACK_FIELDS)
    .eq("project_id", data.project_id)
    .eq("status", "ready")
    .not("preview_key", "is", null)
    .order("position", { ascending: true });
  return {
    link,
    kind: "project",
    title: project.name,
    cover: { name: project.name, seed: project.cover_seed },
    tracks: (tracks ?? []).map(toSharedTrack),
  };
}
