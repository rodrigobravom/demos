import type { Dictionary } from "@/lib/i18n/dictionary";
import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { UPLOAD_URL_TTL } from "@/lib/config";
import { headObject, presignPut, storageKeys } from "@/lib/storage/r2";
import { adminClient } from "@/lib/supabase/admin";
import { toTrackDTO, type TrackRow } from "@/lib/tracks/dto";
import { scheduleProcessing } from "@/lib/tracks/schedule";
import { getOwnTrack, uploadContentType } from "@/lib/tracks/store";

export const runtime = "nodejs";
export const maxDuration = 300;

const notRetryable = (t: Dictionary["api"]) => apiError(409, "not_retryable", t.notRetryable);

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  const track = await getOwnTrack(auth.supabase, id);
  if (!track) return apiError(404, "not_found", t.notFound);
  if (track.status === "ready" || track.status === "processing") return notRetryable(t);
  if (track.status === "failed" && track.failure_reason === "invalid_audio") return notRetryable(t);

  const admin = adminClient();
  const original = await headObject(track.original_key);

  // Sem o arquivo (envio interrompido ou recusado): nova URL para enviar de novo.
  if (track.status === "uploading" || !original) {
    if (track.status !== "uploading") {
      await admin.from("tracks").update({ status: "uploading", failure_reason: null }).eq("id", track.id);
    }
    const contentType = uploadContentType(track.original_mime);
    const stagingKey = storageKeys.staging(track.user_id, track.id, track.original_ext);
    const uploadUrl = await presignPut(stagingKey, contentType, UPLOAD_URL_TTL);
    return json({ uploadUrl, contentType });
  }

  // Arquivo presente e conversão falhou: reprocessa.
  const { data: updated } = await admin
    .from("tracks")
    .update({ status: "processing", failure_reason: null })
    .eq("id", track.id)
    .eq("status", "failed")
    .select()
    .maybeSingle();
  if (!updated) return notRetryable(t);

  scheduleProcessing(track.id);
  return json({ track: toTrackDTO(updated as TrackRow) });
}
