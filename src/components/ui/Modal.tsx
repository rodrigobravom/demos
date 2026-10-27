"use client";

import { useEffect } from "react";

type ModalProps = { open: boolean; title: string; onClose: () => void; children: React.ReactNode };

// Folha que sobe de baixo no celular e vira janela centralizada no computador.
export function Modal({ open, title, onClose, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-overlay md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-[var(--radius-card)] bg-surface p-[22px] pb-[calc(22px+env(safe-area-inset-bottom))] md:rounded-[var(--radius-card)] md:pb-[22px]"
      >
        <h2 className="mb-4 truncate font-display text-base tracking-[-0.02em] uppercase">{title}</h2>
        {children}
      </div>
    </div>
  );
}
