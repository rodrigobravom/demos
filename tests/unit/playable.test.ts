import { expect, test } from "vitest";
import { ownerPlayable } from "@/components/player/playable";
import type { TrackDTO } from "@/lib/types";

const track: TrackDTO = {
  id: "t1",
  title: "Voz guia, refrão",
  projectId: "p1",
  position: 0,
  status: "ready",
  failureReason: null,
  durationSeconds: 192,
  originalExt: "wav",
  sizeBytes: 1000,
  createdAt: "2026-10-27T00:00:00.000Z",
};

test("ownerPlayable repassa o nome do projeto como subtitle", () => {
  expect(ownerPlayable(track, "Primeiro EP").subtitle).toBe("Primeiro EP");
  expect(ownerPlayable(track).subtitle).toBeUndefined();
});
