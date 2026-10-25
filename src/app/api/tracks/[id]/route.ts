import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { MESSAGES } from "@/lib/messages";
import { getOwnProject } from "@/lib/projects";
import { deleteObjects, storageKeys } from "@/lib/storage/r2";
import { adminClient } from "@/lib/supabase/admin";
import { toTrackDTO, type TrackRow } from "@/lib/tracks/dto";
import { getOwnTrack } from "@/lib/tracks/store";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { supabase } = auth;
  const { id } = await params;

  const track = await getOwnTrack(supabase, id);
  if (!track) return apiError(404, "not_found", MESSAGES.notFound);

  const input = (await req.json().catch(() => null)) as { title?: unknown; projectId?: unknown } | null;
  if (!input) return apiError(400, "invalid_body", "Pedido inválido.");
  const changes: Partial<Pick<TrackRow, "title" | "project_id" | "position">> = {};

  if (input.title !== undefined) {
    const title = typeof input.title === "string" ? input.title.trim() : "";
    if (!title || Array.from(title).length > 200) {
      return apiError(400, "invalid_title", "O nome precisa ter de 1 a 200 caracteres.");
    }
    changes.title = title;
  }

  if (input.projectId !== undefined && input.projectId !== track.project_id) {
    const projectId = input.projectId;
    if (projectId !== null && typeof projectId !== "string") return apiError(400, "invalid_body", "Pedido inválido.");
    changes.project_id = projectId;
    changes.position = 0;
    if (projectId) {
      if (!(await getOwnProject(supabase, projectId))) return apiError(404, "project_not_found", "Projeto não encontrado.");
      const { data: last } = await supabase
        .from("tracks")
        .select("position")
        .eq("project_id", projectId)
        .order("position", { ascending: false })
        .limit(1)
        .maybeSingle();
      changes.position = last ? last.position + 1 : 0;
    }
  }

  if (Object.keys(changes).length === 0) return json({ track: toTrackDTO(track) });
  const { data, error } = await supabase.from("tracks").update(changes).eq("id", id).select().single();
  if (error) return apiError(500, "internal_error", "Não foi possível salvar.");
  return json({ track: toTrackDTO(data as TrackRow) });
}

export async function DELETE(req: Request, { params }: Params) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  const track = await getOwnTrack(auth.supabase, id);
  if (!track) return apiError(404, "not_found", MESSAGES.notFound);

  // Primeiro a linha: uma conversão em andamento deixa de achar a faixa e apaga o próprio MP3.
  // Depois os arquivos, pelas chaves conhecidas (a versão leve pode ter acabado de ser gravada).
  const { error } = await adminClient().from("tracks").delete().eq("id", id);
  if (error) return apiError(500, "internal_error", "Não foi possível excluir.");
  await deleteObjects([
    track.original_key,
    storageKeys.preview(track.user_id, track.id),
    storageKeys.staging(track.user_id, track.id, track.original_ext),
  ]);
  return new Response(null, { status: 204 });
}
