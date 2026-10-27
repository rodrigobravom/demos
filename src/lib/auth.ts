import type { SupabaseClient, User } from "@supabase/supabase-js";
import { apiError } from "./api";
import { requestText } from "./i18n/request";
import { requestCookieClient, tokenClient } from "./supabase/server";

export type AuthContext = { user: User; supabase: SupabaseClient };

// Aceita o header Authorization: Bearer (app nativo) ou a sessão por cookie (web).
export async function requireUser(req: Request): Promise<AuthContext | Response> {
  const header = req.headers.get("authorization");
  const token = header?.match(/^Bearer\s+(.+)$/i)?.[1];
  const supabase = token ? tokenClient(token) : requestCookieClient(req);
  const { data, error } = token ? await supabase.auth.getUser(token) : await supabase.auth.getUser();
  if (error || !data.user) return apiError(401, "unauthorized", requestText(req).t.unauthorized);
  return { user: data.user, supabase };
}
