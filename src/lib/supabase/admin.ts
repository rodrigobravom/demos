import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Service role: ignora RLS. Usar só nas rotas públicas de compartilhamento,
// no processamento, no cron, na exclusão de conta e nas rotas de upload/exclusão.
export function adminClient(): SupabaseClient {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
