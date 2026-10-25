import { expect, test } from "vitest";
import { nextIndex, playableQueue, prevIndex } from "@/components/player/queue";
import type { FailureReason, TrackStatus } from "@/lib/types";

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

test("a fila só leva faixas que podem tocar, começando pela escolhida", () => {
  const t = (id: string, status: TrackStatus, failureReason: FailureReason | null = null) => ({ id, status, failureReason });
  const tracks = [
    t("a", "ready"),
    t("b", "uploading"),
    t("c", "processing"),
    t("d", "failed", "invalid_audio"),
    t("e", "failed", "processing_error"),
  ];
  const { items, start } = playableQueue(tracks, 2);
  expect(items.map((x) => x.id)).toEqual(["a", "c", "e"]);
  expect(start).toBe(1);
});
