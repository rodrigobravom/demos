import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { PLAY_URL_TTL } from "@/lib/config";
import { headObject, presignGet } from "@/lib/storage/r2";
import { getOwnTrack } from "@/lib/tracks/store";

// Versão leve quando existe; enquanto ela não fica pronta, o original.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  const track = await getOwnTrack(auth.supabase, id);
  if (!track) return apiError(404, "not_found", t.notFound);

  if (track.status === "ready" && track.preview_key) {
    return json({ url: await presignGet(track.preview_key, PLAY_URL_TTL) });
  }
  const canUseOriginal =
    track.status === "processing" || (track.status === "failed" && track.failure_reason === "processing_error");
  if (canUseOriginal && (await headObject(track.original_key))) {
    return json({ url: await presignGet(track.original_key, PLAY_URL_TTL) });
  }
  return apiError(409, "not_playable", t.notPlayable);
}
