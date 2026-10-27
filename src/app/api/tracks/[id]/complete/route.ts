import { formatBytes } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { MAX_FILE_BYTES } from "@/lib/config";
import { copyObject, deleteObjects, headObject, storageKeys } from "@/lib/storage/r2";
import { adminClient } from "@/lib/supabase/admin";
import { toTrackDTO, type TrackRow } from "@/lib/tracks/dto";
import { scheduleProcessing } from "@/lib/tracks/schedule";
import { getOwnTrack } from "@/lib/tracks/store";

export const runtime = "nodejs";
export const maxDuration = 300;

async function reject(trackId: string, stagingKey: string, response: Response): Promise<Response> {
  await deleteObjects([stagingKey]);
  await adminClient()
    .from("tracks")
    .update({ status: "failed", failure_reason: "processing_error" })
    .eq("id", trackId)
    .eq("status", "uploading");
  return response;
}

// O navegador envia para uploads/ com uma URL que continua valendo por um tempo.
// Aqui o servidor confere o arquivo que chegou e copia exatamente esse para originals/,
// então reenviar depois pela mesma URL não troca o original nem foge da cota.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t, locale } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;
  const { id } = await params;

  const track = await getOwnTrack(supabase, id);
  if (!track) return apiError(404, "not_found", t.notFound);
  if (track.status !== "uploading") return apiError(409, "invalid_state", t.alreadyCompleted);

  const stagingKey = storageKeys.staging(track.user_id, track.id, track.original_ext);
  const object = await headObject(stagingKey);
  if (!object) return apiError(409, "upload_missing", t.uploadMissing);

  if (object.size > MAX_FILE_BYTES) {
    return reject(track.id, stagingKey, apiError(413, "too_large", t.tooLarge));
  }

  const { data: finalized, error } = await supabase.rpc("finalize_upload", {
    p_track_id: track.id,
    p_real_size: object.size,
  });
  if (error?.message.includes("quota_exceeded")) {
    const { data: profile } = await supabase.from("profiles").select("storage_limit_bytes").single();
    const limit = Number(profile?.storage_limit_bytes ?? 0);
    return reject(track.id, stagingKey, apiError(413, "quota_exceeded", fill(t.quotaExceeded, { limit: formatBytes(limit, locale) })));
  }
  if (error && !error.message.includes("invalid_state")) {
    // Ex.: função do banco ausente. A faixa continua "uploading" e o "Tentar de novo" funciona.
    console.error(`Falha ao confirmar o envio de ${track.id}:`, error);
    return apiError(500, "internal_error", t.confirmUploadFailed);
  }
  if (error || !finalized) return apiError(409, "invalid_state", t.alreadyCompleted);

  try {
    await copyObject(stagingKey, track.original_key, object.etag);
    await deleteObjects([stagingKey]);
  } catch (copyError) {
    console.error(`Falha ao guardar o original de ${track.id}:`, copyError);
    await adminClient()
      .from("tracks")
      .update({ status: "failed", failure_reason: "processing_error" })
      .eq("id", track.id);
    return apiError(500, "internal_error", t.storeFailed);
  }

  scheduleProcessing(track.id);
  return json({ track: toTrackDTO(finalized as TrackRow) });
}
