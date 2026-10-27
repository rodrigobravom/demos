"use client";

import { useTransition } from "react";
import { unstable_isUnrecognizedActionError } from "next/navigation";
import { setLanguage } from "@/app/actions/language";
import { htmlLang, LANG_COOKIE, LANG_MAX_AGE, LOCALES, type Locale } from "@/lib/i18n/locale";
import { useLocale, useT } from "./LocaleProvider";

// "PT / EN": duas teclas curtas, a da vez marcada. O nome para o leitor de tela é o da língua escrito nela mesma,
// com a sigla visível junto ("English (EN)"), e cada tecla diz a sua língua para a pronúncia sair certa.
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const { language } = useT().common;
  const [pending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === locale || pending) return;
    startTransition(async () => {
      try {
        await setLanguage(next);
      } catch (error) {
        // Uma aba aberta desde antes de uma nova versão do site não acha mais a ação: grava aqui e recarrega.
        if (unstable_isUnrecognizedActionError(error)) {
          document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${LANG_MAX_AGE}; samesite=lax`;
          window.location.reload();
        }
        // Sem conexão, a página fica como está e a tecla volta a responder.
      }
    });
  };

  return (
    <div role="group" aria-label={language.label} className={`flex items-center ${className}`}>
      {LOCALES.map((l) => {
        const short = l === "pt" ? language.pt : language.en;
        const full = l === "pt" ? language.ptFull : language.enFull;
        return (
          <button
            key={l}
            type="button"
            lang={htmlLang(l)}
            aria-label={`${full} (${short})`}
            aria-current={l === locale ? "true" : undefined}
            onClick={() => choose(l)}
            className="btn-press flex min-h-11 min-w-9 items-center justify-center rounded-[var(--radius-control)] px-1.5 text-sm font-medium text-nav hover:text-text aria-[current=true]:text-text md:min-h-10"
          >
            {short}
          </button>
        );
      })}
    </div>
  );
}
