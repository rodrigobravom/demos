import { expect, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { expectNoHorizontalScroll, openMenu, uploadReady } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("páginas de privacidade e termos acessíveis pelo rodapé", async ({ page }) => {
  await page.goto("/");
  // As cenas da página inicial ganham a altura final quando o script liga o palco; o rodapé só para depois disso.
  await expect(page.locator('[data-scene="scene-link"]')).toHaveClass(/is-(live|rest)/);
  await page.getByRole("link", { name: "Privacidade" }).click();
  await expect(page.getByRole("heading", { name: "Privacidade" })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await page.goto("/entrar");
  await page.getByRole("link", { name: "Termos" }).click();
  await expect(page.getByRole("heading", { name: "Termos de uso" })).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test("fluxo completo: entrar, enviar, tocar, compartilhar, baixar e desativar", async ({ page, browser }) => {
  test.setTimeout(150_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");

  await page.getByRole("button", { name: "Tocar long" }).click();
  await expect.poll(() => page.evaluate(() => !document.querySelector("audio")!.paused)).toBe(true);

  await openMenu(page, "long");
  await page.getByRole("button", { name: "Compartilhar" }).click();
  const dialog = page.getByRole("dialog");
  const linkInput = dialog.getByLabel("Link", { exact: true });
  await expect(linkInput).toHaveValue(/\/s\//);
  const link = await linkInput.inputValue();

  const anon = await (await browser.newContext()).newPage();
  await anon.goto(link);
  await anon.getByRole("button", { name: "Tocar long" }).click();
  await expect.poll(() => anon.evaluate(() => !document.querySelector("audio")!.paused)).toBe(true);
  await expect(anon.getByRole("link", { name: "Baixar" })).toHaveCount(0);
  const blocked = await anon.request.get(link.replace("/s/", "/api/s/") + "/download/x", { maxRedirects: 0 });
  expect(blocked.status()).toBe(403);

  await dialog.getByLabel("Permitir download").check();
  await expect(dialog.getByLabel("Permitir download")).toBeChecked();
  await expect.poll(async () => {
    await anon.reload();
    return anon.getByRole("link", { name: "Baixar" }).count();
  }).toBe(1);
  const download = anon.waitForEvent("download");
  await anon.getByRole("link", { name: "Baixar" }).click();
  expect((await download).suggestedFilename()).toBe("long.wav");

  await dialog.getByLabel("Link ativo").uncheck();
  await expect.poll(async () => (await anon.reload())?.status()).toBe(404);
  await expect(anon.getByText(getDictionary("pt").share.linkUnavailable)).toBeVisible();
});
