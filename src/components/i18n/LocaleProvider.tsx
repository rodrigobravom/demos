"use client";

import { createContext, useContext, useMemo } from "react";
import type { Dictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";

const LocaleContext = createContext<{ locale: Locale; t: Dictionary } | null>(null);

// O layout raiz entrega a língua da visita e o dicionário dela; os componentes de cliente leem daqui.
export function LocaleProvider({ locale, t, children }: { locale: Locale; t: Dictionary; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, t }), [locale, t]);
  return <LocaleContext value={value}>{children}</LocaleContext>;
}

function useLocaleContext() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("LocaleProvider ausente");
  return value;
}

export function useLocale(): Locale {
  return useLocaleContext().locale;
}

export function useT(): Dictionary {
  return useLocaleContext().t;
}
