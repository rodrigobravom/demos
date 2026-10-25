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
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-2xl border border-border bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:rounded-2xl md:pb-5"
      >
        <h2 className="mb-4 truncate text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export const buttonStyles = {
  primary:
    "min-h-11 rounded-full bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60",
  secondary: "min-h-11 rounded-full border border-border px-5 font-medium hover:bg-surface-2",
  danger: "min-h-11 rounded-full bg-danger px-5 font-semibold text-bg hover:opacity-90",
  menuItem: "flex min-h-11 w-full items-center rounded-xl px-3 text-left hover:bg-surface-2",
  input:
    "min-h-11 w-full rounded-xl border border-border bg-bg px-4 text-text outline-none focus:border-accent",
};
