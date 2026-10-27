import { expect, test } from "@playwright/test";
import { MESSAGES } from "../../src/lib/messages";
import { chooseFile, expectNoHorizontalScroll, openMenu } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("enviar, renomear, mover para projeto e excluir", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await expectNoHorizontalScroll(page);

  await chooseFile(page, "tests/fixtures/tone.wav");
  const row = page.getByRole("listitem").filter({ hasText: "tone" });
  await expect(row).toBeVisible();
  await expect(row.getByText("0:03")).toBeVisible({ timeout: 30_000 });

  await openMenu(page, "tone");
  await page.getByRole("button", { name: "Renomear" }).click();
  await page.getByLabel("Nome da faixa").fill("Música nova 🎤");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Música nova 🎤")).toBeVisible();

  await page.goto("/projetos");
  await page.getByRole("button", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill("Álbum 1");
  await page.getByRole("button", { name: "Criar" }).click();
  await expect(page.getByRole("link", { name: /Álbum 1/ })).toBeVisible();
  await expectNoHorizontalScroll(page);

  await page.goto("/biblioteca");
  await openMenu(page, "Música nova 🎤");
  await page.getByRole("button", { name: "Mover para projeto" }).click();
  await page.getByLabel("Projeto").selectOption({ label: "Álbum 1" });
  await page.getByRole("button", { name: "Mover", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Música nova 🎤" }).getByRole("img", { name: "Capa de Álbum 1" }),
  ).toBeVisible();

  await page.goto("/projetos");
  await page.getByRole("link", { name: /Álbum 1/ }).click();
  await expect(page.getByRole("heading", { name: "Álbum 1" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Música nova 🎤" })).toBeVisible();
  await expectNoHorizontalScroll(page);

  await openMenu(page, "Música nova 🎤");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Excluir", exact: true }).click();
  await expect(dialog.getByText("Excluir “Música nova 🎤”? Isso apaga o arquivo para sempre.")).toBeVisible();
  await dialog.getByRole("button", { name: "Excluir" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Música nova 🎤" })).toHaveCount(0);
});

test("arquivo que não é áudio mostra o erro e não cria faixa", async ({ page }) => {
  await loginViaMagicLink(page);
  await chooseFile(page, "tests/fixtures/doc.pdf");
  await expect(page.getByText(MESSAGES.unsupported_format)).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});
