import type { SupabaseClient } from "@supabase/supabase-js";
import type { TrackRow } from "./dto";

// Lê a faixa com o cliente do usuário: a RLS devolve null para faixas de outros.
export async function getOwnTrack(supabase: SupabaseClient, id: string): Promise<TrackRow | null> {
  const { data } = await supabase.from("tracks").select("*").eq("id", id).maybeSingle();
  return (data as TrackRow | null) ?? null;
}

// O navegador precisa enviar no PUT o mesmo Content-Type assinado na URL.
export function uploadContentType(mime: string | undefined | null): string {
  return mime && /^[\w.+-]+\/[\w.+-]+$/.test(mime) ? mime : "application/octet-stream";
}
