import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { DOWNLOAD_URL_TTL } from "@/lib/config";
import { contentDisposition } from "@/lib/filename";
import { MESSAGES } from "@/lib/messages";
import { presignGet } from "@/lib/storage/r2";
import { getOwnTrack } from "@/lib/tracks/store";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  const track = await getOwnTrack(auth.supabase, id);
  if (!track) return apiError(404, "not_found", MESSAGES.notFound);
  if (track.status === "uploading" || track.failure_reason === "invalid_audio") {
    return apiError(409, "not_available", "O arquivo desta faixa não está disponível.");
  }

  const url = await presignGet(track.original_key, DOWNLOAD_URL_TTL, {
    contentDisposition: contentDisposition(track.title, track.original_ext),
  });
  return Response.redirect(url, 302);
}
