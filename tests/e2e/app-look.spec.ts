import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("botão principal retangular e título de tela na Unbounded", async ({ page }) => {
  await loginViaMagicLink(page);
  await page.waitForURL(/biblioteca/);
  await expect(page.getByRole("button", { name: "+ Enviar" })).toHaveCSS("border-radius", "12px");
  const family = await page.getByRole("heading", { level: 1 }).evaluate((h) => getComputedStyle(h).fontFamily);
  expect(family).toMatch(/Unbounded/i);
});

test("nome de projeto com 40 caracteres não cria rolagem horizontal", async ({ page }) => {
  await loginViaMagicLink(page);
  await page.goto("/projetos");
  await page.getByRole("button", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill("A".repeat(40));
  await page.getByRole("button", { name: "Criar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expectNoHorizontalScroll(page);
  await page.getByRole("link", { name: new RegExp("A".repeat(40)) }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoHorizontalScroll(page);
});
