import { describe, expect, test } from "vitest";
import { COMPOSITIONS, coverArt, isCoverSeed, nameSeed, PALETTES, randomCoverSeed, TITLE_BAND } from "@/lib/cover";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// Matiz e saturação HSL (0–360, 0–1).
function hueSat(hex: string): [number, number] {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    l = (max + min) / 2;
  if (d === 0) return [0, 0];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s];
}

// Luminância relativa e contraste da WCAG.
function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("a arte da capa", () => {
  test("mesma entrada, mesma arte", () => expect(coverArt("Primeiro EP")).toEqual(coverArt("Primeiro EP")));

  test("sem semente é a arte do nome", () =>
    expect(coverArt("Primeiro EP", null)).toEqual(coverArt("Outro", nameSeed("Primeiro EP"))));

  test("com semente, o nome não muda a arte", () => expect(coverArt("A", 5)).toEqual(coverArt("B", 5)));

  test("variedade: 200 sementes cobrem pelo menos 70 das 96 combinações", () => {
    const seen = new Set(
      Array.from({ length: 200 }, (_, s) => {
        const a = coverArt("x", s * 7919);
        return `${a.composition}:${PALETTES.indexOf(a.palette)}`;
      }),
    );
    expect(seen.size).toBeGreaterThanOrEqual(70);
  });

  test("as 8 composições aparecem em 500 nomes", () => {
    expect(COMPOSITIONS).toHaveLength(8);
    expect(new Set(Array.from({ length: 500 }, (_, i) => coverArt(`projeto ${i}`).composition)).size).toBe(8);
  });

  test("nenhuma forma entra na faixa do título", () => {
    for (let s = 0; s < 400; s++)
      for (const shape of coverArt("x", s).shapes)
        expect(shape.box[1], `semente ${s}`).toBeGreaterThanOrEqual(TITLE_BAND);
  });

  test("nomes estranhos não quebram", () => {
    for (const n of ["   ", "🎸🔥", "Ação Ñ", "a".repeat(100)]) expect(coverArt(n).shapes.length).toBeGreaterThan(0);
  });
});

describe("as paletas", () => {
  test("são 12, em #rrggbb", () => {
    expect(PALETTES).toHaveLength(12);
    for (const p of PALETTES) for (const c of Object.values(p)) expect(c).toMatch(/^#[0-9a-f]{6}$/i);
  });

  test("nenhuma cor de paleta é violeta/índigo", () => {
    for (const p of PALETTES)
      for (const c of Object.values(p)) {
        const [h, s] = hueSat(c);
        if (s > 0.1) expect(h < 250 || h > 290, c).toBe(true);
      }
  });

  test("tinta com contraste ≥ 4,5:1 sobre o fundo", () => {
    for (const p of PALETTES)
      expect(contrast(p.ink, p.ground), `${p.ink} sobre ${p.ground}`).toBeGreaterThanOrEqual(4.5);
  });

  // Sem isso, um creme sobre fundo claro vira mancha na miniatura de 40px da biblioteca.
  test("as duas cores das formas se destacam do fundo (≥ 2:1)", () => {
    for (const p of PALETTES)
      for (const c of [p.one, p.two]) expect(contrast(c, p.ground), `${c} sobre ${p.ground}`).toBeGreaterThanOrEqual(2);
  });

  test("pelo menos 4 fundos claros e 4 escuros", () => {
    expect(PALETTES.filter((p) => luminance(p.ground) > 0.4).length).toBeGreaterThanOrEqual(4);
    expect(PALETTES.filter((p) => luminance(p.ground) < 0.1).length).toBeGreaterThanOrEqual(4);
  });
});

describe("a semente", () => {
  test("isCoverSeed", () => {
    expect([0, 2147483647, 123].every(isCoverSeed)).toBe(true);
    expect([-1, 2147483648, 1.5, "5", null, NaN].some(isCoverSeed)).toBe(false);
  });

  test("randomCoverSeed fica na faixa", () => {
    for (let i = 0; i < 50; i++) expect(isCoverSeed(randomCoverSeed())).toBe(true);
  });

  test("a semente do nome fica na faixa e ignora espaços nas pontas", () => {
    expect(isCoverSeed(nameSeed("Primeiro EP"))).toBe(true);
    expect(nameSeed("  Primeiro EP ")).toBe(nameSeed("Primeiro EP"));
  });
});
