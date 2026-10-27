"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { useT } from "@/components/i18n/LocaleProvider";
import { StorageBar } from "@/components/StorageBar";
import { Modal } from "@/components/ui/Modal";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { useToast } from "@/components/ui/Toast";
import { api, errorMessage } from "@/lib/client/api";
import { fill } from "@/lib/i18n/fill";
import { browserClient } from "@/lib/supabase/browser";
import type { MeDTO } from "@/lib/types";

// Cada seção é uma linha: título e descrição à esquerda, o painel à direita (empilha no celular).
function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-rule py-8 first-of-type:mt-6 md:grid-cols-[minmax(0,320px)_1fr] md:gap-8">
      <div>
        <h2 className="text-base font-medium">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="rounded-[var(--radius-card)] bg-surface p-4">{children}</div>
    </section>
  );
}

export default function ContaPage() {
  const toast = useToast();
  const router = useRouter();
  const t = useT();
  const { language } = t.common;
  const copy = t.app.account;
  const CONFIRM_WORD = copy.delete.word;
  const [me, setMe] = useState<MeDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<MeDTO>("/api/me").then(setMe, (e) => toast(errorMessage(e, t)));
  }, [toast, t]);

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
      toast(errorMessage(e, t));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col px-4 pt-6 md:px-[29px] md:pt-9">
      <h1 className="font-display text-[22px] leading-tight tracking-[-0.03em] uppercase md:text-[28px]">{copy.title}</h1>
      <p className="mt-1 truncate text-sm text-muted">{me?.email ?? " "}</p>

      <Section title={copy.space.title} description={copy.space.description}>
        <StorageBar />
      </Section>

      <Section title={language.label} description={language.description}>
        <LanguageSwitch />
      </Section>

      <Section title={copy.session.title} description={copy.session.description}>
        <button type="button" className={buttonStyles.secondary} onClick={signOut}>
          {copy.session.signOut}
        </button>
      </Section>

      <Section title={copy.delete.title} description={copy.delete.description}>
        <button type="button" className={buttonStyles.danger} onClick={() => setDeleting(true)}>
          {copy.delete.action}
        </button>
      </Section>

      <Modal
        open={deleting}
        title={copy.delete.title}
        onClose={() => {
          setDeleting(false);
          setConfirmText("");
        }}
      >
        <div className="flex flex-col gap-4">
          <p>{copy.delete.warning}</p>
          <label className={buttonStyles.label}>
            {fill(copy.delete.type, { word: CONFIRM_WORD })}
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
            {copy.delete.confirm}
          </button>
        </div>
      </Modal>
    </main>
  );
}
