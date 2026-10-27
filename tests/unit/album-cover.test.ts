import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AlbumCover } from "@/components/AlbumCover";

const html = (name: string, props: { showName?: boolean; seed?: number | null } = {}) =>
  renderToStaticMarkup(createElement(AlbumCover, { name, ...props }));

test("capa tem papel de imagem com o nome", () =>
  expect(html("Verão 2026")).toContain('role="img" aria-label="Capa de Verão 2026"'));

test("a capa pesa até 3 KB", () => {
  for (let i = 0; i < 200; i++) expect(html(`projeto ${i}`).length, `projeto ${i}`).toBeLessThanOrEqual(3072);
});

test("sem showName não escreve o nome", () => expect(html("Fila", { showName: false })).not.toContain(">Fila<"));
