import { expect, test } from "vitest";
import { beatAt, scenePlan } from "@/components/landing/scenes/plan";

test("movimento reduzido sempre descansa", () =>
  expect(scenePlan({ phone: false, reduced: true }, { hold: 2 })).toEqual({ mode: "rest" }));

test("computador usa o hold da cena", () =>
  expect(scenePlan({ phone: false, reduced: false }, { hold: 3 })).toEqual({ mode: "live", hold: 3 }));

test("celular com 'rest' descansa", () =>
  expect(scenePlan({ phone: true, reduced: false }, { hold: 3, phone: "rest" })).toEqual({ mode: "rest" }));

test("celular com hold próprio", () =>
  expect(scenePlan({ phone: true, reduced: false }, { hold: 2, phone: { hold: 1 } })).toEqual({ mode: "live", hold: 1 }));

test("celular 'same' herda o hold", () =>
  expect(scenePlan({ phone: true, reduced: false }, { hold: 2 })).toEqual({ mode: "live", hold: 2 }));

// Celular deitado ou janela baixa: o palco não cabe, a cena mostra a composição final.
test("tela baixa descansa, no computador e no celular", () => {
  expect(scenePlan({ phone: false, reduced: false, short: true }, { hold: 2 })).toEqual({ mode: "rest" });
  expect(scenePlan({ phone: true, reduced: false, short: true }, { hold: 2, phone: { hold: 1 } })).toEqual({ mode: "rest" });
});

test("beatAt divide o progresso em batidas", () => {
  expect([0, 0.24, 0.25, 0.5, 0.99, 1].map((p) => beatAt(p, 4))).toEqual([0, 0, 1, 2, 3, 3]);
});
