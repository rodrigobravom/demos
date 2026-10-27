"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useT } from "@/components/i18n/LocaleProvider";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { fill } from "@/lib/i18n/fill";
import { browserClient } from "@/lib/supabase/browser";

type LoginError = "failed" | "googleFailed" | "sendFailed";

export function LoginForm() {
  const { login } = useT().app;
  const params = useSearchParams();
  const next = params.get("next") ?? "/biblioteca";
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  // Guarda qual aviso é, não o texto: trocar a língua com o aviso na tela mostra ele na língua nova.
  const [error, setError] = useState<LoginError | null>(params.get("erro") ? "failed" : null);
  const [busy, setBusy] = useState(false);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function signInWithGoogle() {
    setError(null);
    const { error } = await browserClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectTo() },
    });
    if (error) setError("googleFailed");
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
    if (error) setError("sendFailed");
    else setSentTo(email);
  }

  if (sentTo) {
    return (
      <p className="rounded-[var(--radius-card)] bg-surface p-5 text-center text-sm">
        {fill(login.sent, { email: sentTo })}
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
        {login.google}
      </button>

      <p className="text-center text-sm text-faint">{login.or}</p>

      <form onSubmit={sendMagicLink} className="flex flex-col gap-3">
        <label htmlFor="email" className="text-sm font-medium">
          {login.email}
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
          {login.send}
        </button>
      </form>

      {error && <p className="text-center text-sm text-negative">{login[error]}</p>}
    </div>
  );
}
