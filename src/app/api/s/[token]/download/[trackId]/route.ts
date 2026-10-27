import { requestText } from "@/lib/i18n/request";
import { apiError } from "@/lib/api";
import { DOWNLOAD_URL_TTL } from "@/lib/config";
import { contentDisposition } from "@/lib/filename";
import { canAccessSharedTrack } from "@/lib/share/rules";
import { getSharedItem } from "@/lib/share/server";
import { presignGet } from "@/lib/storage/r2";

// Rota pública: só baixa o original quando o dono permitiu download neste link.
export async function GET(req: Request, { params }: { params: Promise<{ token: string; trackId: string }> }) {
  const { t } = requestText(req);
  const { token, trackId } = await params;
  const item = await getSharedItem(token);
  const track = item?.tracks.find((t) => t.id === trackId) ?? null;
  if (!canAccessSharedTrack(item?.link ?? null, track && { status: "ready", inShare: true }, "download")) {
    return apiError(403, "forbidden", t.downloadForbidden);
  }
  const url = await presignGet(track!.originalKey, DOWNLOAD_URL_TTL, {
    contentDisposition: contentDisposition(track!.title, track!.originalExt),
  });
  return Response.redirect(url, 302);
}
