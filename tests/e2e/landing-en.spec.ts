import { expect, type Page, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { expectNoHorizontalScroll } from "../helpers/e2e-actions";

test.use({ extraHTTPHeaders: { "x-vercel-ip-country": "US" } });
const en = getDictionary("en").landing;
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Quantas linhas cada título visível ocupa: as caixas de texto agrupadas pelo topo.
async function titleLines(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("main h1, main h2, main h3")]
      .filter((h) => h.getClientRects().length > 0 && !h.closest("[aria-hidden=true]"))
      .map((h) => {
        const tops = new Set<number>();
        const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) if (r.width > 1) tops.add(Math.round(r.top / 6));
        }
        return { text: (h as HTMLElement).innerText.replace(/\s+/g, " ").trim(), lines: tops.size };
      }),
  );
}

test("visita dos Estados Unidos vê a página inicial em inglês", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(new RegExp(escape(en.hero.title[0]), "i"));
  for (const name of [
    en.library.title[0],
    en.steps.title,
    en.covers.title[0],
    en.link.title,
    en.features.title[0],
    en.closing.title[0],
  ])
    await expect(page.getByRole("heading", { name: new RegExp(escape(name), "i") }).first()).toBeAttached();
  await expect(page.getByRole("link", { name: "Start free" }).first()).toHaveAttribute("href", "/entrar");
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toHaveAttribute("href", "/entrar");
  await expect(page.getByLabel(en.ui.albumName)).toHaveValue(en.covers.initial);
  await expect(page.getByRole("button", { name: en.covers.another })).toBeVisible();
});

// As cenas mudam a coluna dos títulos durante a rolagem: mede de cima a baixo e guarda o pior caso de cada título.
for (const [width, height] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]])
  test(`títulos em inglês em no máximo duas linhas em ${width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const worst = new Map<string, number>();
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += 300) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(50);
      for (const { text, lines } of await titleLines(page)) worst.set(text, Math.max(worst.get(text) ?? 0, lines));
    }
    for (const [text, lines] of worst) expect(lines, text).toBeLessThanOrEqual(2);
    await expectNoHorizontalScroll(page);
  });

test("sem JavaScript, a página inicial em inglês mostra todas as seções", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    extraHTTPHeaders: { "x-vercel-ip-country": "US" },
  });
  const page = await context.newPage();
  await page.goto("/");
  for (const name of [
    en.library.title[0],
    en.steps.items[0].clause[0],
    en.steps.items[3].clause[0],
    en.covers.title[0],
    en.link.beats[0][0],
    en.link.beats[1][0],
    en.features.title[0],
    en.closing.title[0],
  ])
    await expect(page.getByRole("heading", { name: new RegExp(escape(name), "i") }).first()).toBeVisible();
});
