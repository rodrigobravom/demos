import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AlbumCover } from "@/components/AlbumCover";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { type Dictionary, getDictionary } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/i18n/locale";

const html = (name: string, props: { showName?: boolean; seed?: number | null } = {}, locale: Locale = "pt") =>
  renderToStaticMarkup(
    createElement(
      LocaleProvider as (p: { locale: Locale; t: Dictionary }) => ReactNode,
      { locale, t: getDictionary(locale) },
      createElement(AlbumCover, { name, ...props }),
    ),
  );

test("capa tem papel de imagem com o nome", () =>
  expect(html("Verão 2026")).toContain('role="img" aria-label="Capa de Verão 2026"'));

test("em inglês, o nome da capa também", () =>
  expect(html("Summer 2026", {}, "en")).toContain('role="img" aria-label="Summer 2026 cover"'));

test("a capa pesa até 3 KB", () => {
  for (let i = 0; i < 200; i++) expect(html(`projeto ${i}`).length, `projeto ${i}`).toBeLessThanOrEqual(3072);
});

test("sem showName não escreve o nome", () => expect(html("Fila", { showName: false })).not.toContain(">Fila<"));
