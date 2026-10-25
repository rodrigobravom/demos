import { describe, expect, test } from "vitest";
import { validateUpload } from "@/lib/validation";

describe("validateUpload", () => {
  test("aceita extensão em maiúsculas (o MIME não decide nada)", () => {
    expect(validateUpload({ filename: "beat.WAV", size: 10 })).toEqual({ ok: true, ext: "wav" });
  });
  test("aceita .opus, que alguns navegadores mandam com MIME vazio", () => {
    expect(validateUpload({ filename: "nota.opus", size: 10 })).toEqual({ ok: true, ext: "opus" });
  });
  test("aceita .Aiff", () => {
    expect(validateUpload({ filename: "x.Aiff", size: 10 })).toEqual({ ok: true, ext: "aiff" });
  });
  test("recusa arquivo sem extensão", () => {
    expect(validateUpload({ filename: "semextensao", size: 10 })).toEqual({ ok: false, code: "unsupported_format" });
  });
  test("recusa formato que não é áudio", () => {
    expect(validateUpload({ filename: "doc.pdf", size: 10 })).toEqual({ ok: false, code: "unsupported_format" });
  });
  test("recusa acima de 200 MB e aceita exatamente 200 MB", () => {
    expect(validateUpload({ filename: "a.mp3", size: 209715201 })).toEqual({ ok: false, code: "too_large" });
    expect(validateUpload({ filename: "a.mp3", size: 209715200 }).ok).toBe(true);
  });
  test("recusa arquivo vazio", () => {
    expect(validateUpload({ filename: "a.mp3", size: 0 })).toEqual({ ok: false, code: "empty" });
  });
});
