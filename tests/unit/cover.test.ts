import { describe, expect, test } from "vitest";
import { coverArt, coverInitials } from "@/lib/cover";

describe("coverInitials", () => {
  test("duas primeiras palavras", () => {
    expect(coverInitials("Álbum 1")).toBe("Á1");
    expect(coverInitials("verão de 2026")).toBe("VD");
  });
  test("uma palavra usa as duas primeiras letras", () => {
    expect(coverInitials("beat")).toBe("BE");
    expect(coverInitials("EP")).toBe("EP");
  });
  test("nome vazio vira D", () => {
    expect(coverInitials("   ")).toBe("D");
  });
});

describe("coverArt", () => {
  test("o mesmo nome sempre gera a mesma capa", () => {
    expect(coverArt("Primeiro EP")).toEqual(coverArt("Primeiro EP"));
  });

  test("nomes diferentes costumam ter tons diferentes", () => {
    const hues = new Set(["Álbum 1", "EP", "Fila", "Verão", "Demos 2026", "Acústico"].map((n) => coverArt(n).hue));
    expect(hues.size).toBeGreaterThanOrEqual(5);
  });

  test("nunca cai na faixa de violeta/índigo", () => {
    for (let i = 0; i < 500; i++) {
      const { hue } = coverArt(`projeto ${i}`);
      expect(hue < 250 || hue > 290).toBe(true);
    }
  });

  test("fundo escuro e tinta clara do mesmo tom", () => {
    const art = coverArt("Primeiro EP");
    expect(art.background).toBe(`hsl(${art.hue} 30% 16%)`);
    expect(art.ink).toBe(`hsl(${art.hue} 55% 86%)`);
  });
});
