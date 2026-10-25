import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { MESSAGES } from "@/lib/messages";
import { deleteObjects, headObject } from "@/lib/storage/r2";
import { adminClient } from "@/lib/supabase/admin";
import { toTrackDTO, type TrackRow } from "@/lib/tracks/dto";
import { scheduleProcessing } from "@/lib/tracks/schedule";
import { getOwnTrack } from "@/lib/tracks/store";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;
  const { id } = await params;

  const track = await getOwnTrack(supabase, id);
  if (!track) return apiError(404, "not_found", MESSAGES.notFound);
  if (track.status !== "uploading") return apiError(409, "invalid_state", "Este envio já foi concluído.");

  const object = await headObject(track.original_key);
  if (!object) return apiError(409, "upload_missing", "O arquivo não chegou. Tente enviar de novo.");

  // O tamanho declarado entrou na cota; agora vale o tamanho real do arquivo.
  const [{ data: used }, { data: profile }] = await Promise.all([
    supabase.rpc("storage_used"),
    supabase.from("profiles").select("storage_limit_bytes").single(),
  ]);
  const limit = Number(profile?.storage_limit_bytes ?? 0);
  const usedWithRealSize = Number(used ?? 0) - Number(track.original_size_bytes) + object.size;
  const admin = adminClient();

  if (usedWithRealSize > limit) {
    await deleteObjects([track.original_key]);
    await admin
      .from("tracks")
      .update({ status: "failed", failure_reason: "processing_error" })
      .eq("id", track.id);
    return apiError(413, "quota_exceeded", MESSAGES.quotaExceeded(limit));
  }

  const { data: updated, error } = await admin
    .from("tracks")
    .update({ status: "processing", failure_reason: null, original_size_bytes: object.size })
    .eq("id", track.id)
    .eq("status", "uploading")
    .select()
    .maybeSingle();
  if (error || !updated) return apiError(409, "invalid_state", "Este envio já foi concluído.");

  scheduleProcessing(track.id);
  return json({ track: toTrackDTO(updated as TrackRow) });
}
