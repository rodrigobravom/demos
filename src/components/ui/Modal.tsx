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

// Um só formato de botão: retângulo de cantos 12px que afunda ao apertar, como tecla de aparelho.
const key = "btn-press inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-control)] px-5 text-sm font-medium md:min-h-10";

export const buttonStyles = {
  // O único botão de destaque por tela: cor de massa com texto grafite.
  primary: `${key} bg-putty text-ground hover:bg-putty-light disabled:opacity-50`,
  secondary: `${key} bg-raised text-text hover:bg-raised-hover disabled:opacity-50`,
  danger: `${key} bg-raised text-negative hover:bg-raised-hover disabled:opacity-50`,
  text: "inline-flex min-h-11 items-center px-2 text-sm font-medium text-text hover:underline underline-offset-4 md:min-h-9",
  menuItem: "flex min-h-11 w-full items-center rounded-[var(--radius-control)] px-3 text-left text-sm hover:bg-raised",
  input:
    "min-h-11 w-full rounded-[var(--radius-control)] border-2 border-control bg-ground px-4 text-sm text-text outline-none placeholder:text-faint focus:border-text md:min-h-10",
  label: "flex flex-col gap-2 text-sm font-medium text-text",
};
