"use client";

import { useCallback, useEffect, useState } from "react";
import { api, LIBRARY_CHANGED } from "@/lib/client/api";
import type { ProjectDTO, TrackDTO } from "@/lib/types";

const POLL_MS = 3000;

// Faixas (com busca/filtro) e projetos do usuário. Enquanto há conversão em andamento
// ou envio deste aparelho, recarrega a cada 3 s.
export function useTracks(query: { q?: string; projectId?: string }, uploading: boolean) {
  const [tracks, setTracks] = useState<TrackDTO[] | null>(null);
  const [projects, setProjects] = useState<ProjectDTO[]>([]);

  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.projectId) params.set("projectId", query.projectId);
  const search = params.toString();

  // Em caso de erro mantém a última lista; o próximo ciclo tenta de novo.
  const reload = useCallback(
    () =>
      Promise.all([
        api<{ tracks: TrackDTO[] }>(`/api/tracks${search ? `?${search}` : ""}`),
        api<{ projects: ProjectDTO[] }>("/api/projects"),
      ]).then(
        ([t, p]) => {
          setTracks(t.tracks);
          setProjects(p.projects);
        },
        () => {},
      ),
    [search],
  );

  useEffect(() => {
    reload();
    window.addEventListener(LIBRARY_CHANGED, reload);
    return () => window.removeEventListener(LIBRARY_CHANGED, reload);
  }, [reload]);

  const busy = uploading || (tracks ?? []).some((t) => t.status === "processing");
  useEffect(() => {
    if (!busy) return;
    const timer = setInterval(reload, POLL_MS);
    return () => clearInterval(timer);
  }, [busy, reload]);

  return { tracks, projects, reload };
}
