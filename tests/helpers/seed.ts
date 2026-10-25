import { randomUUID } from "node:crypto";
import { presignPut, storageKeys } from "@/lib/storage/r2";
import { adminClient, type TestUser } from "./users";

async function putObject(key: string, content: string, contentType: string) {
  const url = await presignPut(key, contentType, 900);
  const res = await fetch(url, { method: "PUT", body: content, headers: { "Content-Type": contentType } });
  if (!res.ok) throw new Error(`PUT ${key} falhou: ${res.status}`);
}

type SeedOptions = {
  title?: string;
  projectId?: string | null;
  position?: number;
  status?: "uploading" | "processing" | "ready" | "failed";
  withPreview?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

// Cria uma faixa direto no banco, com os arquivos no armazenamento, sem passar pelo ffmpeg.
export async function seedTrack(user: TestUser, opts: SeedOptions = {}) {
  const id = randomUUID();
  const status = opts.status ?? "ready";
  const withPreview = opts.withPreview ?? status === "ready";
  const originalKey = storageKeys.original(user.id, id, "wav");
  const previewKey = withPreview ? storageKeys.preview(user.id, id) : null;
  await putObject(originalKey, "original", "audio/wav");
  if (previewKey) await putObject(previewKey, "preview", "audio/mpeg");
  const { data, error } = await adminClient()
    .from("tracks")
    .insert({
      id,
      user_id: user.id,
      project_id: opts.projectId ?? null,
      title: opts.title ?? "beat",
      position: opts.position ?? 0,
      status,
      original_key: originalKey,
      original_ext: "wav",
      original_mime: "audio/wav",
      original_size_bytes: 8,
      preview_key: previewKey,
      preview_size_bytes: previewKey ? 7 : null,
      duration_seconds: status === "ready" ? 3 : null,
      ...(opts.createdAt && { created_at: opts.createdAt.toISOString() }),
      ...(opts.updatedAt && { updated_at: opts.updatedAt.toISOString() }),
    })
    .select()
    .single();
  if (error) throw error;
  return data as { id: string; original_key: string; preview_key: string | null };
}

export async function seedProject(user: TestUser, name = "Álbum 1") {
  const { data, error } = await adminClient().from("projects").insert({ user_id: user.id, name }).select().single();
  if (error) throw error;
  return data as { id: string };
}
