import { expect, test, type Page } from "@playwright/test";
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

// Palavras e terminações que só o português tem; til e cedilha também denunciam.
const PORTUGUESE =
  /(?<!\p{L})(você|não|seu|sua|faixas?|projetos?|entrar|enviar|baixar|compartilhar|tocar|excluir|capa|conta)(?!\p{L})|ções?(?!\p{L})|[ãõç]/iu;

// Todo texto da página, inclusive o escondido (menus do celular, rótulos de leitor de tela), mais título, metadados e atributos.
async function portugueseOn(page: Page): Promise<string[]> {
  const texts = await page.evaluate(() => {
    const found: string[] = [document.title];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode())
      if (!node.parentElement?.closest("script, style, noscript, template")) found.push(node.nodeValue ?? "");
    for (const el of document.querySelectorAll("[aria-label], [title], [alt], [placeholder]"))
      for (const name of ["aria-label", "title", "alt", "placeholder"]) found.push(el.getAttribute(name) ?? "");
    for (const meta of document.head.querySelectorAll("meta[content]")) found.push(meta.getAttribute("content") ?? "");
    return found;
  });
  return texts.map((t) => t.trim()).filter((t) => PORTUGUESE.test(t));
}

const FROM_US = { extraHTTPHeaders: { "x-vercel-ip-country": "US" } };

// Os nomes da conta de teste são neutros ("Fila", "tone"): o que sobrar em português é texto do site.
test("nada em português na versão em inglês", async ({ page, browser, context }) => {
  test.setTimeout(150_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");
  const { project } = await (await page.request.post("/api/projects", { data: { name: "Fila" } })).json();
  const { tracks } = await (await page.request.get("/api/tracks")).json();
  await page.request.patch(`/api/tracks/${tracks[0].id}`, { data: { projectId: project.id } });
  const { link } = await (await page.request.post("/api/share-links", { data: { projectId: project.id } })).json();

  // A sessão do dono, agora vinda dos EUA (nenhuma destas telas toca áudio).
  const owner = await (await browser.newContext({ ...FROM_US, storageState: await context.storageState() })).newPage();
  const visitor = await (await browser.newContext(FROM_US)).newPage();
  const check = async (on: Page, what: string) => expect(await portugueseOn(on), what).toEqual([]);

  for (const path of ["/", "/entrar", "/privacidade", "/termos", link.url, "/s/AAAAAAAAAAAAAAAAAAAAAA"]) {
    await visitor.goto(path);
    await expect(visitor.locator("html")).toHaveAttribute("lang", "en");
    await check(visitor, path);
  }
  for (const path of ["/biblioteca", "/projetos", `/projetos/${project.id}`, "/conta", "/enviar"]) {
    await owner.goto(path);
    await expect(owner.locator("html")).toHaveAttribute("lang", "en");
    await expect(owner.getByRole("heading", { level: 1 })).toBeVisible();
    await check(owner, path);
  }

  // Menus e janelas que só aparecem com um toque.
  await owner.goto("/biblioteca");
  await owner.getByRole("listitem").filter({ hasText: "tone" }).getByRole("button", { name: "More options" }).click();
  await check(owner, "menu da faixa");
  await owner.getByRole("button", { name: "Share" }).click();
  await expect(owner.getByRole("dialog").getByLabel("Link", { exact: true })).toHaveValue(/\/s\//);
  await check(owner, "compartilhar faixa");
  await owner.goto("/conta");
  await owner.getByRole("button", { name: "Delete my account" }).click();
  await check(owner, "excluir conta");
});

// No build de produção (PLAYWRIGHT_BASE_URL na porta 3100): nenhuma página fica em cache numa língua só.
test("duas visitas seguidas, uma do Brasil e uma dos EUA, recebem cada uma a sua língua", async ({ request }) => {
  const lang = async (path: string, country: string) => {
    const html = await (await request.get(path, { headers: { "x-vercel-ip-country": country } })).text();
    return html.match(/<html[^>]*\slang="([^"]+)"/)?.[1];
  };
  for (const path of ["/", "/entrar", "/privacidade", "/termos"]) {
    expect([await lang(path, "BR"), await lang(path, "US"), await lang(path, "BR")], path).toEqual(["pt-BR", "en", "pt-BR"]);
  }
});

test("o aviso de erro do login acompanha a troca de língua", async ({ browser }) => {
  const page = await visit(browser, "BR");
  await page.goto("/entrar?erro=1");
  await expect(page.getByText(getDictionary("pt").app.login.failed)).toBeVisible();
  await page.getByRole("button", { name: "English (EN)" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByText(getDictionary("en").app.login.failed)).toBeVisible();
});

test("sem conexão, tocar no seletor não derruba a página, e depois a troca funciona", async ({ browser }) => {
  const page = await visit(browser, "BR");
  await page.goto("/entrar");
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toBeVisible();
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "English (EN)" }).click();
  await page.waitForTimeout(1500);
  await expect(title).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "English (EN)" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
