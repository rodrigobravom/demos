"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlbumCover } from "@/components/AlbumCover";
import { Modal } from "@/components/ui/Modal";
import { useT } from "@/components/i18n/LocaleProvider";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { count } from "@/lib/i18n/fill";
import { useToast } from "@/components/ui/Toast";
import { api, errorMessage } from "@/lib/client/api";
import type { ProjectDTO } from "@/lib/types";

export default function ProjetosPage() {
  const toast = useToast();
  const t = useT();
  const copy = t.app.projects;
  const [projects, setProjects] = useState<ProjectDTO[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const load = useCallback(() => {
    api<{ projects: ProjectDTO[] }>("/api/projects").then((r) => setProjects(r.projects), (e) => toast(errorMessage(e, t)));
  }, [toast, t]);

  useEffect(load, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api("/api/projects", { method: "POST", json: { name } });
      setCreating(false);
      setName("");
      load();
    } catch (error) {
      toast(errorMessage(error, t));
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-[14px] px-4 pt-6 md:px-[29px] md:pt-9">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[22px] leading-tight tracking-[-0.03em] uppercase md:text-[28px]">{copy.title}</h1>
          {projects && (
            <p className="num mt-1 text-sm text-muted">
              {count(copy.albums, projects.length)}
            </p>
          )}
        </div>
        <button type="button" className={buttonStyles.primary} onClick={() => setCreating(true)}>
          {copy.new}
        </button>
      </header>

      {projects?.length === 0 && (
        <p className="rounded-[var(--radius-card)] bg-surface px-4 py-10 text-center text-sm text-muted">
          {copy.empty}
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-[14px] gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
        {projects?.map((p) => (
          <li key={p.id}>
            <Link href={`/projetos/${p.id}`} className="group flex flex-col gap-2">
              <AlbumCover name={p.name} seed={p.coverSeed} className="transition-transform duration-150 group-hover:scale-[1.02]" />
              <span className="flex flex-col">
                <span className="truncate text-sm font-medium">{p.name}</span>
                <span className="num text-xs text-faint">{count(copy.tracks, p.trackCount)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <Modal open={creating} title={copy.new} onClose={() => setCreating(false)}>
        <form onSubmit={create} className="flex flex-col gap-4">
          <label className={buttonStyles.label}>
            {copy.name}
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={buttonStyles.input}
            />
          </label>
          {name.trim() && <AlbumCover name={name.trim()} className="w-28" />}
          <div className="flex justify-end gap-2">
            <button type="button" className={buttonStyles.secondary} onClick={() => setCreating(false)}>
              {copy.cancel}
            </button>
            <button type="submit" className={buttonStyles.primary}>
              {copy.create}
            </button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
