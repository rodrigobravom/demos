import { cookies, headers } from "next/headers";
import { type Dictionary, getDictionary } from "./dictionary";
import { LANG_COOKIE, type Locale, resolveLocale } from "./locale";

// A língua do pedido em componentes de servidor: o cookie do seletor e os cabeçalhos da Vercel e do navegador.
// Ler cookies e cabeçalhos deixa a página dinâmica: cada visita recebe a sua língua, nada fica em cache trocado.
export async function getLocale(): Promise<Locale> {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveLocale({
    cookie: cookieStore.get(LANG_COOKIE)?.value,
    country: headerList.get("x-vercel-ip-country"),
    acceptLanguage: headerList.get("accept-language"),
  });
}

export async function getT(): Promise<Dictionary> {
  return getDictionary(await getLocale());
}
