import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { parseProjectName, PROJECT_COLUMNS, toProjectDTO } from "@/lib/projects";

export async function GET(req: Request) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;

  const { data, error } = await auth.supabase.from("projects").select(PROJECT_COLUMNS).order("name");
  if (error) return apiError(500, "internal_error", "Não foi possível carregar os projetos.");
  return json({ projects: data.map(toProjectDTO) });
}

export async function POST(req: Request) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;

  const input = (await req.json().catch(() => null)) as { name?: unknown } | null;
  const name = parseProjectName(input?.name);
  if (!name) return apiError(400, "invalid_name", "O nome precisa ter de 1 a 100 caracteres.");

  const { data, error } = await auth.supabase.from("projects").insert({ name }).select(PROJECT_COLUMNS).single();
  if (error) return apiError(500, "internal_error", "Não foi possível criar o projeto.");
  return json({ project: toProjectDTO(data) }, 201);
}
