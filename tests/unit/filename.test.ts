import { describe, expect, test } from "vitest";
import { contentDisposition, titleFromFilename } from "@/lib/filename";

describe("titleFromFilename", () => {
  test("preserva acentos, barras, aspas e emoji; só tira a extensão", () => {
    expect(titleFromFilename('Música nova / v2 "final" 🎤.wav', "Sem título")).toBe('Música nova / v2 "final" 🎤');
  });
  test("nome vazio vira 'Sem título'", () => {
    expect(titleFromFilename(".wav", "Sem título")).toBe("Sem título");
  });
  test("corta em 200 caracteres", () => {
    expect(titleFromFilename("a".repeat(300) + ".mp3", "Sem título")).toHaveLength(200);
  });
});

describe("contentDisposition", () => {
  const cd = contentDisposition('Música nova / v2 "final" 🎤', "wav");
  test("tem fallback ASCII e forma UTF-8", () => {
    expect(cd).toMatch(/^attachment; filename="[\x20-\x7e]+\.wav"; filename\*=UTF-8''/);
  });
  test("fallback sem caracteres proibidos em nomes de arquivo", () => {
    expect(cd).not.toMatch(/filename="[^"]*[\/\\:*?<>|][^"]*"/);
  });
  test("forma UTF-8 decodifica para o nome limpo", () => {
    expect(decodeURIComponent(cd.split("UTF-8''")[1])).toBe("Música nova - v2 final 🎤.wav");
  });
});
