import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { MESSAGES } from "@/lib/messages";
import { getOwnProject } from "@/lib/projects";

const invalidOrder = () => apiError(400, "invalid_order", "A nova ordem precisa ter todas as faixas do projeto.");

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;
  const { id } = await params;

  if (!(await getOwnProject(supabase, id))) return apiError(404, "not_found", MESSAGES.notFound);
  const input = (await req.json().catch(() => null)) as { trackIds?: unknown } | null;
  const trackIds = input?.trackIds;
  if (!Array.isArray(trackIds) || !trackIds.every((t) => typeof t === "string")) return invalidOrder();

  const { data: current } = await supabase.from("tracks").select("id").eq("project_id", id);
  const currentIds = new Set((current ?? []).map((t) => t.id as string));
  const sameSet =
    trackIds.length === currentIds.size && new Set(trackIds).size === trackIds.length && trackIds.every((t) => currentIds.has(t));
  if (!sameSet) return invalidOrder();

  const results = await Promise.all(
    trackIds.map((trackId, position) => supabase.from("tracks").update({ position }).eq("id", trackId)),
  );
  if (results.some((r) => r.error)) return apiError(500, "internal_error", "Não foi possível salvar a ordem.");
  return new Response(null, { status: 204 });
}
