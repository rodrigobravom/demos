import type { Dictionary } from "@/lib/i18n/dictionary";
import { requestText } from "@/lib/i18n/request";
import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { getOwnProject } from "@/lib/projects";

const invalidOrder = (t: Dictionary["api"]) => apiError(400, "invalid_order", t.invalidOrder);

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;
  const { id } = await params;

  if (!(await getOwnProject(supabase, id))) return apiError(404, "not_found", t.notFound);
  const input = (await req.json().catch(() => null)) as { trackIds?: unknown } | null;
  const trackIds = input?.trackIds;
  if (!Array.isArray(trackIds) || !trackIds.every((x) => typeof x === "string")) return invalidOrder(t);

  const { data: current } = await supabase.from("tracks").select("id").eq("project_id", id);
  const currentIds = new Set((current ?? []).map((t) => t.id as string));
  const sameSet =
    trackIds.length === currentIds.size && new Set(trackIds).size === trackIds.length && trackIds.every((t) => currentIds.has(t));
  if (!sameSet) return invalidOrder(t);

  const results = await Promise.all(
    trackIds.map((trackId, position) => supabase.from("tracks").update({ position }).eq("id", trackId)),
  );
  if (results.some((r) => r.error)) return apiError(500, "internal_error", t.reorderFailed);
  return new Response(null, { status: 204 });
}
