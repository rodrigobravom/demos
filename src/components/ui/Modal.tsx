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
        <h2 className="mb-4 truncate text-base font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  );
}

const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium md:min-h-9";

export const buttonStyles = {
  // O único botão de destaque por tela: branco com texto preto.
  primary: `${pill} bg-text text-ground hover:bg-muted disabled:opacity-50`,
  secondary: `${pill} bg-raised text-text hover:bg-raised-hover disabled:opacity-50`,
  danger: `${pill} bg-raised text-negative hover:bg-raised-hover disabled:opacity-50`,
  text: "inline-flex min-h-11 items-center px-2 text-sm font-medium text-text hover:underline underline-offset-4 md:min-h-9",
  menuItem: "flex min-h-11 w-full items-center rounded-xl px-3 text-left text-sm hover:bg-raised",
  input:
    "min-h-11 w-full rounded-full border border-control bg-ground px-4 text-sm text-text outline-none placeholder:text-faint focus:border-text md:min-h-10",
  label: "flex flex-col gap-2 text-sm font-medium text-text",
};
