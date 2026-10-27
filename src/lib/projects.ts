import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProjectDTO } from "./types";

type ProjectRow = {
  id: string;
  name: string;
  created_at: string;
  cover_seed: number | null;
  tracks?: { count: number }[];
};

export const PROJECT_COLUMNS = "id, name, created_at, cover_seed, tracks(count)";

export function toProjectDTO(row: ProjectRow): ProjectDTO {
  return {
    id: row.id,
    name: row.name,
    trackCount: row.tracks?.[0]?.count ?? 0,
    createdAt: row.created_at,
    coverSeed: row.cover_seed ?? null,
  };
}

// Lê o projeto com o cliente do usuário: a RLS devolve null para projetos de outros.
export async function getOwnProject(supabase: SupabaseClient, id: string): Promise<ProjectRow | null> {
  const { data } = await supabase.from("projects").select(PROJECT_COLUMNS).eq("id", id).maybeSingle();
  return (data as ProjectRow | null) ?? null;
}

export function parseProjectName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim();
  return name.length >= 1 && Array.from(name).length <= 100 ? name : null;
}
