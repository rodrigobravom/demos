import { expect, test, type Page } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { openMenu, uploadReady } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

async function shareLinkFromDialog(page: Page): Promise<string> {
  const dialog = page.getByRole("dialog");
  const input = dialog.getByLabel("Link", { exact: true });
  await expect(input).toHaveValue(/\/s\/[A-Za-z0-9_-]{22}$/);
  return input.inputValue();
}

async function toggle(page: Page, label: string, on: boolean) {
  const response = page.waitForResponse((r) => r.url().includes("/api/share-links/") && r.request().method() === "PATCH");
  const box = page.getByRole("dialog").getByLabel(label);
  if (on) await box.check();
  else await box.uncheck();
  expect((await response).ok()).toBe(true);
}

test("compartilhar faixa: tocar sem login, download opcional e desativar", async ({ page, browser, context }) => {
  test.setTimeout(120_000);
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");

  await openMenu(page, "tone");
  await page.getByRole("button", { name: "Compartilhar" }).click();
  const link = await shareLinkFromDialog(page);
  await page.getByRole("button", { name: "Copiar link" }).click();
  await expect(page.getByText("Link copiado")).toBeVisible();

  const anon = await (await browser.newContext()).newPage();
  await anon.goto(link);
  await expect(anon.getByRole("heading", { name: "tone" })).toBeVisible();
  await anon.getByRole("button", { name: "Tocar tone" }).click();
  await expect.poll(() => anon.evaluate(() => !document.querySelector("audio")!.paused)).toBe(true);
  await expect(anon.getByRole("link", { name: "Baixar" })).toHaveCount(0);

  await expect(anon).toHaveTitle("tone — MyDemos");
  const html = await (await anon.request.get(link)).text();
  expect(html).toContain('content="Demo compartilhada no MyDemos"');
  expect(html).toContain("noindex");
  expect(html).toContain('property="og:title"');
  expect(html).toMatch(/property="og:image" content="http:\/\/localhost:3000\/opengraph-image/);

  await toggle(page, "Permitir download", true);
  await anon.reload();
  const download = anon.waitForEvent("download");
  await anon.getByRole("link", { name: "Baixar" }).click();
  expect((await download).suggestedFilename()).toBe("tone.wav");

  await toggle(page, "Link ativo", false);
  const response = await anon.reload();
  expect(response?.status()).toBe(404);
  await expect(anon.getByText(getDictionary("pt").share.linkUnavailable)).toBeVisible();
});

test("projeto compartilhado sem faixas prontas mostra aviso, sem player", async ({ page, browser }) => {
  await loginViaMagicLink(page);
  await page.goto("/projetos");
  await page.getByRole("button", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill("Vazio");
  await page.getByRole("button", { name: "Criar" }).click();
  await page.getByRole("link", { name: /Vazio/ }).click();
  await page.getByRole("button", { name: "Compartilhar projeto" }).click();
  const link = await shareLinkFromDialog(page);

  const anon = await (await browser.newContext()).newPage();
  await anon.goto(link);
  await expect(anon.getByRole("heading", { name: "Vazio" })).toBeVisible();
  await expect(anon.getByText(getDictionary("pt").share.emptyProject)).toBeVisible();
  await expect(anon.getByRole("button", { name: /^Tocar/ })).toHaveCount(0);
  await expect(anon.getByText(/compartilhado pelo MyDemos/)).toBeVisible();
  await expect(anon.getByRole("link", { name: "Conhecer o MyDemos" })).toHaveAttribute("href", "/");
  await expect(anon.getByRole("heading", { level: 1 })).toHaveCSS("text-transform", "uppercase");
});
