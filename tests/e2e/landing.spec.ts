import { expect, test } from "@playwright/test";

test("página inicial em tema escuro, sem scroll horizontal no celular", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Suas\s*demos\./);
  await expect(page.getByRole("link", { name: "Entrar", exact: true })).toHaveAttribute("href", "/entrar");
  await expect(page.getByRole("link", { name: "Começar grátis" }).first()).toHaveAttribute("href", "/entrar");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(20, 20, 20)");
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

test("a capa muda conforme o nome digitado", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Nome do álbum");
  await input.fill("Verão de 2026");
  await expect(page.getByRole("img", { name: "Capa de Verão de 2026" })).toBeVisible();
});

test("a régua de etapas troca a frase", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Compartilhar", exact: true }).click();
  await expect(page.getByRole("heading", { name: /Por fim, mande/ })).toBeVisible();
});
