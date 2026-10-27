import { expect, test } from "vitest";
import { htmlLang, localeFromRequest, resolveLocale } from "@/lib/i18n/locale";

test.each([
  [{ cookie: "en", country: "BR" }, "en"], // a escolha guardada vence o IP
  [{ cookie: "pt", country: "US" }, "pt"],
  [{ cookie: "fr", country: "US" }, "en"], // cookie inválido é ignorado
  ...["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"].map((country) => [{ country }, "pt"] as const),
  [{ country: "br" }, "pt"], // país em minúsculas
  [{ country: "US" }, "en"],
  [{ country: "AR" }, "en"],
  [{ acceptLanguage: "pt-BR,pt;q=0.9,en;q=0.8" }, "pt"],
  [{ acceptLanguage: "en-US,en;q=0.9" }, "en"],
  [{ acceptLanguage: "es-ES,es;q=0.9" }, "en"],
  [{ acceptLanguage: "en;q=0.8, pt-BR" }, "en"], // a primeira da lista decide, sem reordenar por peso
  [{ acceptLanguage: "" }, "pt"],
  [{}, "pt"],
] as const)("resolveLocale(%j) = %s", (input, expected) => expect(resolveLocale(input)).toBe(expected));

test("o país vence o navegador", () => expect(resolveLocale({ country: "US", acceptLanguage: "pt-BR" })).toBe("en"));

test("localeFromRequest lê o cookie e os cabeçalhos do pedido", () => {
  const req = new Request("http://x/", { headers: { cookie: "a=1; lang=en", "x-vercel-ip-country": "BR" } });
  expect(localeFromRequest(req)).toBe("en");
  expect(localeFromRequest(new Request("http://x/", { headers: { "x-vercel-ip-country": "US" } }))).toBe("en");
  expect(localeFromRequest(new Request("http://x/", { headers: { "accept-language": "pt-PT" } }))).toBe("pt");
  expect(localeFromRequest(new Request("http://x/"))).toBe("pt");
});

test("htmlLang", () => expect([htmlLang("pt"), htmlLang("en")]).toEqual(["pt-BR", "en"]));
