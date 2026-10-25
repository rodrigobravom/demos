import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { MESSAGES } from "@/lib/messages";
import { getOwnProject, parseProjectName, PROJECT_COLUMNS, toProjectDTO } from "@/lib/projects";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  if (!(await getOwnProject(auth.supabase, id))) return apiError(404, "not_found", MESSAGES.notFound);
  const input = (await req.json().catch(() => null)) as { name?: unknown } | null;
  const name = parseProjectName(input?.name);
  if (!name) return apiError(400, "invalid_name", "O nome precisa ter de 1 a 100 caracteres.");

  const { data, error } = await auth.supabase
    .from("projects")
    .update({ name })
    .eq("id", id)
    .select(PROJECT_COLUMNS)
    .single();
  if (error) return apiError(500, "internal_error", "Não foi possível salvar.");
  return json({ project: toProjectDTO(data) });
}

// As faixas não são apagadas: ficam "Sem projeto" (ON DELETE SET NULL).
export async function DELETE(req: Request, { params }: Params) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  if (!(await getOwnProject(auth.supabase, id))) return apiError(404, "not_found", MESSAGES.notFound);
  const { error } = await auth.supabase.from("projects").delete().eq("id", id);
  if (error) return apiError(500, "internal_error", "Não foi possível excluir.");
  return new Response(null, { status: 204 });
}
