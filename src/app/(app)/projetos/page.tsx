"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { buttonStyles, Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { api, errorMessage } from "@/lib/client/api";
import type { ProjectDTO } from "@/lib/types";

export default function ProjetosPage() {
  const toast = useToast();
  const [projects, setProjects] = useState<ProjectDTO[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const load = useCallback(() => {
    api<{ projects: ProjectDTO[] }>("/api/projects").then((r) => setProjects(r.projects), (e) => toast(errorMessage(e)));
  }, [toast]);

  useEffect(load, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/projects", { method: "POST", json: { name } });
      setCreating(false);
      setName("");
      load();
    } catch (error) {
      toast(errorMessage(error));
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Projetos</h1>
        <button type="button" className={buttonStyles.primary} onClick={() => setCreating(true)}>
          Novo projeto
        </button>
      </header>

      {projects?.length === 0 && (
        <p className="py-10 text-center text-muted">Nenhum projeto ainda. Crie um para juntar as faixas de um álbum.</p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {projects?.map((p) => (
          <li key={p.id}>
            <Link
              href={`/projetos/${p.id}`}
              className="flex min-h-16 flex-col justify-center rounded-2xl border border-border bg-surface px-4 py-3 hover:bg-surface-2"
            >
              <span className="truncate font-semibold">{p.name}</span>
              <span className="text-sm text-muted">{p.trackCount === 1 ? "1 faixa" : `${p.trackCount} faixas`}</span>
            </Link>
          </li>
        ))}
      </ul>

      <Modal open={creating} title="Novo projeto" onClose={() => setCreating(false)}>
        <form onSubmit={create} className="flex flex-col gap-4">
          <label className="flex flex-col gap-2 text-sm text-muted">
            Nome do projeto
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={buttonStyles.input}
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={() => setCreating(false)}>
              Cancelar
            </button>
            <button type="submit" className={buttonStyles.primary}>
              Criar
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
