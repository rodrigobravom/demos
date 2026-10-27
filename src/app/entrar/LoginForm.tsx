"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { browserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "/biblioteca";
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(params.get("erro") ? "Não foi possível entrar. Tente de novo." : null);
  const [busy, setBusy] = useState(false);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function signInWithGoogle() {
    setError(null);
    const { error } = await browserClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo() },
    });
    if (error) setError("Não foi possível entrar com Google. Tente de novo.");
  }

  async function sendMagicLink(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await browserClient().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo() },
    });
    setBusy(false);
    if (error) setError("Não foi possível enviar o link. Confira o email e tente de novo.");
    else setSentTo(email);
  }

  if (sentTo) {
    return (
      <p className="rounded-[var(--radius-card)] bg-surface p-5 text-center text-sm">
        Enviamos um link para {sentTo}. Abra no mesmo aparelho.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={signInWithGoogle}
        className={buttonStyles.primary}
      >
        Entrar com Google
      </button>

      <p className="text-center text-sm text-faint">ou receba um link por email</p>

      <form onSubmit={sendMagicLink} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={buttonStyles.input}
        />
        <button
          type="submit"
          disabled={busy}
          className={buttonStyles.secondary}
        >
          Receber link de acesso
        </button>
      </form>

      {error && <p className="text-center text-sm text-negative">{error}</p>}
    </div>
  );
}
