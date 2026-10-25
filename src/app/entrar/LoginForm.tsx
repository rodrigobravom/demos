"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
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
      <p className="rounded-xl border border-border bg-surface p-4 text-center">
        Enviamos um link para {sentTo}. Abra no mesmo aparelho.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={signInWithGoogle}
        className="min-h-11 rounded-full bg-text px-6 font-semibold text-bg hover:opacity-90"
      >
        Entrar com Google
      </button>

      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={sendMagicLink} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm text-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-11 rounded-xl border border-border bg-surface px-4 text-text outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 rounded-full bg-accent px-6 font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60"
        >
          Receber link de acesso
        </button>
      </form>

      {error && <p className="text-center text-sm text-danger">{error}</p>}
    </div>
  );
}
