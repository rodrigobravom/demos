import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { isCoverSeed } from "@/lib/cover";
import { getOwnProject, parseProjectName, PROJECT_COLUMNS, toProjectDTO } from "@/lib/projects";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  if (!(await getOwnProject(auth.supabase, id))) return apiError(404, "not_found", t.notFound);
  const input = (await req.json().catch(() => null)) as { name?: unknown; coverSeed?: unknown } | null;

  // Muda só o que veio: o nome, a semente da arte ("Outra arte") ou os dois.
  const changes: { name?: string; cover_seed?: number | null } = {};
  if (input && "coverSeed" in input) {
    if (input.coverSeed !== null && !isCoverSeed(input.coverSeed))
      return apiError(400, "invalid_cover_seed", t.invalidCoverSeed);
    changes.cover_seed = input.coverSeed;
  }
  if (input?.name !== undefined || !("cover_seed" in changes)) {
    const name = parseProjectName(input?.name);
    if (!name) return apiError(400, "invalid_name", t.invalidName);
    changes.name = name;
  }

  const { data, error } = await auth.supabase
    .from("projects")
    .update(changes)
    .eq("id", id)
    .select(PROJECT_COLUMNS)
    .single();
  if (error) return apiError(500, "internal_error", t.saveFailed);
  return json({ project: toProjectDTO(data) });
}

// As faixas não são apagadas: ficam "Sem projeto" (ON DELETE SET NULL).
export async function DELETE(req: Request, { params }: Params) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  if (!(await getOwnProject(auth.supabase, id))) return apiError(404, "not_found", t.notFound);
  const { error } = await auth.supabase.from("projects").delete().eq("id", id);
  if (error) return apiError(500, "internal_error", t.deleteFailed);
  return new Response(null, { status: 204 });
}
