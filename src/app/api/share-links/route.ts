import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getOwnProject } from "@/lib/projects";
import { toShareLinkDTO, type ShareLinkRow } from "@/lib/share/server";
import { generateShareToken } from "@/lib/tokens";
import { getOwnTrack } from "@/lib/tracks/store";

// Um link por faixa ou projeto: compartilhar de novo devolve o mesmo.
export async function POST(req: Request) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;

  const input = (await req.json().catch(() => null)) as { trackId?: unknown; projectId?: unknown } | null;
  const trackId = typeof input?.trackId === "string" ? input.trackId : null;
  const projectId = typeof input?.projectId === "string" ? input.projectId : null;
  if (Boolean(trackId) === Boolean(projectId)) return apiError(400, "invalid_body", t.trackOrProject);

  const owned = trackId ? await getOwnTrack(supabase, trackId) : await getOwnProject(supabase, projectId!);
  if (!owned) return apiError(404, "not_found", t.notFound);

  const column = trackId ? "track_id" : "project_id";
  const target = (trackId ?? projectId)!;
  const existing = async () =>
    (await supabase.from("share_links").select("*").eq(column, target).maybeSingle()).data as ShareLinkRow | null;

  let link = await existing();
  if (!link) {
    const { data, error } = await supabase
      .from("share_links")
      .insert({ token: generateShareToken(), [column]: target })
      .select()
      .single();
    // Dois pedidos ao mesmo tempo: o segundo bate na unicidade e usa o link do primeiro.
    link = error?.code === "23505" ? await existing() : (data as ShareLinkRow | null);
    if (!link) return apiError(500, "internal_error", t.createLinkFailed);
  }
  return json({ link: toShareLinkDTO(link) });
}
