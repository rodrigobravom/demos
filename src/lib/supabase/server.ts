import { createServerClient, parseCookieHeader } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = () => process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Cliente com o token do app nativo (header Authorization: Bearer).
export function tokenClient(accessToken: string): SupabaseClient {
  return createClient(url(), anonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

// Cliente com a sessão dos cookies da requisição. A renovação da sessão
// (e a escrita de cookies novos) fica a cargo do proxy.
export function requestCookieClient(req: Request): SupabaseClient {
  return createServerClient(url(), anonKey(), {
    cookies: {
      getAll: () =>
        parseCookieHeader(req.headers.get("cookie") ?? "").map(({ name, value }) => ({ name, value: value ?? "" })),
      setAll: () => {},
    },
  });
}
