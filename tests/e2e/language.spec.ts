import { expect, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";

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
