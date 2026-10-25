import { expect, test } from "vitest";
import { nextIndex, prevIndex } from "@/components/player/queue";

test("próxima faixa; no fim da fila não há próxima", () => {
  expect(nextIndex(3, 0)).toBe(1);
  expect(nextIndex(3, 2)).toBeNull();
});

test("anterior: depois de 3 s volta ao início da mesma faixa", () => {
  expect(prevIndex(3, 1, 5)).toBe(1);
});

test("anterior: no começo da faixa vai para a anterior, sem passar da primeira", () => {
  expect(prevIndex(3, 1, 1)).toBe(0);
  expect(prevIndex(3, 0, 1)).toBe(0);
});
