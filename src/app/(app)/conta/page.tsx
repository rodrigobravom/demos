"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { StorageBar } from "@/components/StorageBar";
import { buttonStyles, Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { api, errorMessage } from "@/lib/client/api";
import { browserClient } from "@/lib/supabase/browser";
import type { MeDTO } from "@/lib/types";

const CONFIRM_WORD = "EXCLUIR";

export default function ContaPage() {
  const toast = useToast();
  const router = useRouter();
  const [me, setMe] = useState<MeDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<MeDTO>("/api/me").then(setMe, (e) => toast(errorMessage(e)));
  }, [toast]);

  // Sai das telas logadas (o player para) e recarrega a sessão no servidor.
  function leave() {
    router.replace("/");
    router.refresh();
  }

  async function signOut() {
    await browserClient().auth.signOut();
    leave();
  }

  async function deleteAccount() {
    setBusy(true);
    try {
      await api("/api/me", { method: "DELETE" });
      await browserClient().auth.signOut();
      leave();
    } catch (e) {
      toast(errorMessage(e));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-6">
      <h1 className="text-2xl font-bold">Conta</h1>

      <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4">
        <div>
          <p className="text-sm text-muted">Email</p>
          <p className="truncate">{me?.email}</p>
        </div>
        <div>
          <p className="mb-2 text-sm text-muted">Espaço</p>
          <StorageBar />
        </div>
      </section>

      <button type="button" className={buttonStyles.secondary} onClick={signOut}>
        Sair
      </button>

      <section className="flex flex-col gap-3 rounded-2xl border border-danger/40 p-4">
        <p className="text-sm text-muted">
          Excluir a conta apaga todas as suas demos, projetos e links para sempre.
        </p>
        <button type="button" className={`${buttonStyles.secondary} text-danger`} onClick={() => setDeleting(true)}>
          Excluir minha conta
        </button>
      </section>

      <Modal
        open={deleting}
        title="Excluir conta"
        onClose={() => {
          setDeleting(false);
          setConfirmText("");
        }}
      >
        <div className="flex flex-col gap-4">
          <p>Todas as suas demos, projetos e links serão apagados. Isso não pode ser desfeito.</p>
          <label className="flex flex-col gap-2 text-sm text-muted">
            Digite {CONFIRM_WORD} para confirmar
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoCapitalize="characters"
              className={buttonStyles.input}
            />
          </label>
          <button
            type="button"
            disabled={confirmText !== CONFIRM_WORD || busy}
            onClick={deleteAccount}
            className={`${buttonStyles.danger} disabled:opacity-40`}
          >
            Excluir conta
          </button>
        </div>
      </Modal>
    </main>
  );
}
