import { expect, test } from "vitest";
import { coverArt } from "@/lib/cover";
import { getDictionary } from "@/lib/i18n/dictionary";
import { count, fill } from "@/lib/i18n/fill";
import { LOCALES } from "@/lib/i18n/locale";

// A forma do dicionário: as mesmas chaves, listas do mesmo tamanho e o mesmo tipo em cada folha.
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === "object")
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  return typeof value;
}
function strings(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  return [];
}
// A nota "o português prevalece" só existe na tradução; em português ela fica vazia e não aparece.
const MAY_BE_EMPTY = { pt: ["legal.ptPrevails"], en: [] as string[] };

test("as duas línguas têm as mesmas chaves, na mesma forma", () =>
  expect(shape(getDictionary("en"))).toEqual(shape(getDictionary("pt"))));

test("nenhum texto vazio", () => {
  for (const locale of LOCALES)
    for (const [path, s] of strings(getDictionary(locale)))
      if (!MAY_BE_EMPTY[locale].includes(path)) expect(s.trim(), `${locale} ${path}`).not.toBe("");
});

test("os dicionários são só dados (passam do servidor para o navegador)", () => {
  for (const locale of LOCALES)
    expect(JSON.parse(JSON.stringify(getDictionary(locale)))).toEqual(getDictionary(locale));
});

test("fill preenche as variáveis", () =>
  expect(fill("Seu espaço acabou ({limit}).", { limit: "2 GB" })).toBe("Seu espaço acabou (2 GB)."));

test("count escolhe a forma pelo número", () => {
  const tracks = { one: "1 faixa", other: "{n} faixas" };
  expect([count(tracks, 1), count(tracks, 0), count(tracks, 4)]).toEqual(["1 faixa", "0 faixas", "4 faixas"]);
});

test("só a tradução avisa que o português prevalece", () => {
  expect(getDictionary("pt").legal.ptPrevails).toBe("");
  expect(getDictionary("en").legal.ptPrevails).toBe("If the two versions differ, the Portuguese version prevails.");
});

// As capas de exemplo da página inicial: a mesma arte nas duas línguas (a semente vem junto do nome traduzido),
// e em português a arte continua a que nasce do nome.
function exampleArt(locale: (typeof LOCALES)[number], useSeeds = true) {
  const { covers, fragments } = getDictionary(locale).landing;
  const seed = (s: number | undefined) => (useSeeds ? s : undefined);
  return [
    coverArt(covers.initial, seed(covers.initialSeed)),
    ...fragments.tracks.flatMap((t) => (t.project ? [coverArt(t.project, seed(t.seed))] : [])),
    coverArt(fragments.shared.album, seed(fragments.shared.seed)),
  ].map((a) => [a.palette.ground, a.composition]);
}

test("as capas de exemplo têm a mesma arte nas duas línguas", () => expect(exampleArt("en")).toEqual(exampleArt("pt")));

test("em português, as capas de exemplo continuam com a arte do nome", () =>
  expect(exampleArt("pt")).toEqual(exampleArt("pt", false)));
