import { type Dictionary, getDictionary } from "./dictionary";
import { type Locale, localeFromRequest } from "./locale";

// A língua e o dicionário de um pedido às rotas da API (cookie do seletor, país do IP, navegador).
export function requestText(req: Request): { locale: Locale; t: Dictionary["api"] } {
  const locale = localeFromRequest(req);
  return { locale, t: getDictionary(locale).api };
}
