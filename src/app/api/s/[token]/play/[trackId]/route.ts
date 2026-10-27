import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { PLAY_URL_TTL } from "@/lib/config";
import { canAccessSharedTrack } from "@/lib/share/rules";
import { getSharedItem } from "@/lib/share/server";
import { presignGet } from "@/lib/storage/r2";

// Rota pública: quem tem o link toca a versão leve, sem login.
export async function GET(req: Request, { params }: { params: Promise<{ token: string; trackId: string }> }) {
  const { t } = requestText(req);
  const { token, trackId } = await params;
  const item = await getSharedItem(token);
  const track = item?.tracks.find((t) => t.id === trackId) ?? null;
  if (!canAccessSharedTrack(item?.link ?? null, track && { status: "ready", inShare: true }, "play")) {
    return apiError(404, "not_found", t.linkUnavailable);
  }
  return json({ url: await presignGet(track!.previewKey, PLAY_URL_TTL) });
}
