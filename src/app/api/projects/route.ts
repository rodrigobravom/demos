import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { parseProjectName, PROJECT_COLUMNS, toProjectDTO } from "@/lib/projects";

export async function GET(req: Request) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;

  const { data, error } = await auth.supabase.from("projects").select(PROJECT_COLUMNS).order("name");
  if (error) return apiError(500, "internal_error", t.loadProjectsFailed);
  return json({ projects: data.map(toProjectDTO) });
}

export async function POST(req: Request) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;

  const input = (await req.json().catch(() => null)) as { name?: unknown } | null;
  const name = parseProjectName(input?.name);
  if (!name) return apiError(400, "invalid_name", t.invalidName);

  const { data, error } = await auth.supabase.from("projects").insert({ name }).select(PROJECT_COLUMNS).single();
  if (error) return apiError(500, "internal_error", t.createProjectFailed);
  return json({ project: toProjectDTO(data) }, 201);
}
