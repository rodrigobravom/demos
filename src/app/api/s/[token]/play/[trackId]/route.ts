import { apiError, json } from "@/lib/api";
import { PLAY_URL_TTL } from "@/lib/config";
import { MESSAGES } from "@/lib/messages";
import { canAccessSharedTrack } from "@/lib/share/rules";
import { getSharedItem } from "@/lib/share/server";
import { presignGet } from "@/lib/storage/r2";

// Rota pública: quem tem o link toca a versão leve, sem login.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string; trackId: string }> }) {
  const { token, trackId } = await params;
  const item = await getSharedItem(token);
  const track = item?.tracks.find((t) => t.id === trackId) ?? null;
  if (!canAccessSharedTrack(item?.link ?? null, track && { status: "ready", inShare: true }, "play")) {
    return apiError(404, "not_found", MESSAGES.linkUnavailable);
  }
  return json({ url: await presignGet(track!.previewKey, PLAY_URL_TTL) });
}
