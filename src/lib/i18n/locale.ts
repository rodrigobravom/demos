// A língua de cada pedido: a escolha guardada no seletor, senão o país do IP (a Vercel manda em todo pedido),
// senão a primeira língua do navegador, senão português. Funções puras, usadas pelo servidor e pelos testes.

export type Locale = "pt" | "en";

export const LOCALES: readonly Locale[] = ["pt", "en"];

// Cookie gravado só pelo seletor "PT / EN". A língua que vem do IP não é guardada.
export const LANG_COOKIE = "lang";
// Um ano, em segundos: o seletor guarda a escolha por esse tempo.
export const LANG_MAX_AGE = 60 * 60 * 24 * 365;

// Países de língua portuguesa: o resto do mundo vê inglês.
export const PT_COUNTRIES: readonly string[] = ["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"];

export function isLocale(value: unknown): value is Locale {
  return value === "pt" || value === "en";
}

export function resolveLocale(input: {
  cookie?: string | null;
  country?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(input.cookie)) return input.cookie;
  const country = input.country?.trim().toUpperCase();
  if (country) return PT_COUNTRIES.includes(country) ? "pt" : "en";
  // A primeira língua da lista, na ordem escrita (sem reordenar pelos pesos q=).
  const first = input.acceptLanguage?.split(",")[0]?.split(";")[0]?.trim().toLowerCase();
  if (first) return first.startsWith("pt") ? "pt" : "en";
  return "pt";
}

// Como o leitor de cookies do Next (o das páginas): vale o último com esse nome, e um valor mal codificado é ignorado.
function cookieValue(header: string | null, name: string): string | null {
  let value: string | null = null;
  for (const part of header?.split(";") ?? []) {
    const [key, ...rest] = part.trim().split("=");
    if (key !== name) continue;
    try {
      value = decodeURIComponent(rest.join("="));
    } catch {
      // %E0 e afins: fica o valor anterior, e a escolha segue pelo país e pelo navegador.
    }
  }
  return value;
}

export function localeFromRequest(req: Request): Locale {
  return resolveLocale({
    cookie: cookieValue(req.headers.get("cookie"), LANG_COOKIE),
    country: req.headers.get("x-vercel-ip-country"),
    acceptLanguage: req.headers.get("accept-language"),
  });
}

export function htmlLang(locale: Locale): "pt-BR" | "en" {
  return locale === "pt" ? "pt-BR" : "en";
}
