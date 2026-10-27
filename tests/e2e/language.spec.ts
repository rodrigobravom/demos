import { expect, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { uploadReady } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

const visit = async (browser: import("@playwright/test").Browser, country: string) =>
  (await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": country } })).newPage();

test("visita do Brasil: página em pt-BR, com a descrição em português", async ({ browser }) => {
  const page = await visit(browser, "BR");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toBe(
    getDictionary("pt").common.meta.description,
  );
});

test("visita dos Estados Unidos: página em inglês, com a descrição em inglês", async ({ browser }) => {
  const page = await visit(browser, "US");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("MyDemos");
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toBe(
    getDictionary("en").common.meta.description,
  );
});

test("o seletor troca a língua na mesma página, e a troca vence o IP depois de recarregar", async ({ browser }) => {
  const page = await visit(browser, "BR");
  await page.goto("/entrar");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/\/entrar$/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "English" })).toHaveAttribute("aria-current", "true");
  await page.getByRole("button", { name: "Português" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
});

test("o seletor está no topo da página inicial", async ({ browser }) => {
  const page = await visit(browser, "US");
  await page.goto("/");
  const button = page.getByRole("button", { name: "Português" }).first();
  await expect(button).toBeVisible();
  expect((await button.boundingBox())!.y).toBeLessThan(100);
});

test("teclado: Tab chega ao seletor, o foco aparece e Enter troca", async ({ browser }) => {
  const page = await visit(browser, "BR");
  await page.goto("/entrar");
  const english = page.getByRole("button", { name: "English" });
  for (let i = 0; i < 12 && !(await english.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press("Tab");
  await expect(english).toBeFocused();
  expect(await english.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("trocar a língua na Conta não para o player", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");
  await page.getByRole("button", { name: "Tocar long" }).click();
  await expect.poll(() => page.evaluate(() => !document.querySelector("audio")!.paused)).toBe(true);
  await page.getByRole("link", { name: "Conta" }).first().click();
  await expect(page).toHaveURL(/\/conta$/);
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/\/conta$/);
  expect(await page.evaluate(() => !document.querySelector("audio")!.paused)).toBe(true);
});
