import { requestText } from "@/lib/i18n/request";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { toShareLinkDTO, type ShareLinkRow } from "@/lib/share/server";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { id } = await params;

  const input = (await req.json().catch(() => null)) as { isActive?: unknown; allowDownload?: unknown } | null;
  const changes: { is_active?: boolean; allow_download?: boolean } = {};
  if (typeof input?.isActive === "boolean") changes.is_active = input.isActive;
  if (typeof input?.allowDownload === "boolean") changes.allow_download = input.allowDownload;
  if (Object.keys(changes).length === 0) return apiError(400, "invalid_body", t.nothingToChange);

  // A RLS limita a atualização aos links do próprio usuário.
  const { data } = await auth.supabase.from("share_links").update(changes).eq("id", id).select().maybeSingle();
  if (!data) return apiError(404, "not_found", t.notFound);
  return json({ link: toShareLinkDTO(data as ShareLinkRow) });
}
