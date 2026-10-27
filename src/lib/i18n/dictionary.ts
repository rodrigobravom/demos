import { en } from "./en";
import type { Locale } from "./locale";
import { pt } from "./pt";

// Os textos do site nas duas línguas: só dados (texto, números, listas), para passarem do servidor ao navegador.
export type Dictionary = typeof pt;

const DICTIONARIES: Record<Locale, Dictionary> = { pt, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
