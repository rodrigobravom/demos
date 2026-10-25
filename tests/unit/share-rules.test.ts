import { expect, test } from "vitest";
import { canAccessSharedTrack } from "@/lib/share/rules";

const on = { isActive: true, allowDownload: true };
const noDl = { isActive: true, allowDownload: false };
const off = { isActive: false, allowDownload: true };
const ready = { status: "ready", inShare: true } as const;

test("link ativo sem download: toca, não baixa", () => {
  expect(canAccessSharedTrack(noDl, ready, "play")).toBe(true);
  expect(canAccessSharedTrack(noDl, ready, "download")).toBe(false);
});
test("download permitido: baixa", () => {
  expect(canAccessSharedTrack(on, ready, "download")).toBe(true);
});
test("link inativo: não toca", () => {
  expect(canAccessSharedTrack(off, ready, "play")).toBe(false);
});
test("faixa não pronta ou fora do compartilhamento: nega", () => {
  expect(canAccessSharedTrack(on, { status: "processing", inShare: true }, "play")).toBe(false);
  expect(canAccessSharedTrack(on, { status: "ready", inShare: false }, "play")).toBe(false);
});
test("link ou faixa inexistente: nega", () => {
  expect(canAccessSharedTrack(null, ready, "play")).toBe(false);
  expect(canAccessSharedTrack(on, null, "download")).toBe(false);
});
