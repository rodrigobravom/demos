import { requestText } from "@/lib/i18n/request";
import { deleteAccount } from "@/lib/account";
import { apiError, json } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import type { MeDTO } from "@/lib/types";

export async function GET(req: Request) {
  const { t } = requestText(req);
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  const { user, supabase } = auth;

  const [profile, used] = await Promise.all([
    supabase.from("profiles").select("display_name, storage_limit_bytes").single(),
    supabase.rpc("storage_used"),
  ]);
  if (profile.error || used.error) return apiError(500, "internal_error", t.loadAccountFailed);

  const me: MeDTO = {
    id: user.id,
    email: user.email ?? "",
    displayName: profile.data.display_name,
    storageUsedBytes: Number(used.data),
    storageLimitBytes: Number(profile.data.storage_limit_bytes),
  };
  return json(me);
}

export async function DELETE(req: Request) {
  const auth = await requireUser(req);
  if (auth instanceof Response) return auth;
  await deleteAccount(auth.user.id);
  return new Response(null, { status: 204 });
}
