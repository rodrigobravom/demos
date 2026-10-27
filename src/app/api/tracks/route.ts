import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { toTrackDTO, type TrackRow } from "@/lib/tracks/dto";

export async function GET(req: Request) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;

  const params = new URL(req.url).searchParams;
  const q = params.get("q")?.trim();
  const projectId = params.get("projectId");

  let query = auth.supabase.from("tracks").select("*");
  if (q) query = query.ilike("title", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  if (projectId === "none") query = query.is("project_id", null).order("created_at", { ascending: false });
  else if (projectId) query = query.eq("project_id", projectId).order("position", { ascending: true });
  else query = query.order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) return apiError(500, "internal_error", t.loadTracksFailed);
  return json({ tracks: (data as TrackRow[]).map(toTrackDTO) });
}
