"use server";

import { cookies } from "next/headers";
import { isLocale, LANG_COOKIE, type Locale } from "@/lib/i18n/locale";

// Grava a língua escolhida no seletor por um ano. Gravar o cookie numa server action já redesenha a página atual
// na nova língua (sem recarregar e sem perder o que está tocando). Qualquer um pode chamar: só aceita pt ou en.
export async function setLanguage(locale: Locale): Promise<void> {
  if (!isLocale(locale)) return;
  (await cookies()).set(LANG_COOKIE, locale, { maxAge: 60 * 60 * 24 * 365, path: "/", sameSite: "lax" });
}
