import { expect, test } from "@playwright/test";
import { expectNoHorizontalScroll } from "../helpers/e2e-actions";

test("primeira tela: título, botão e fundo grafite", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Guarde e mande\s*suas demos/);
  await expect(page.getByRole("link", { name: "Começar grátis" }).first()).toHaveAttribute("href", "/entrar");
  await expect(page.getByRole("link", { name: "Entrar", exact: true })).toHaveAttribute("href", "/entrar");
  await expect(page.getByRole("img", { name: "Gravador MyDemos" }).first()).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(20, 20, 20)");
  await expectNoHorizontalScroll(page);
});

// A abertura corta o que passa da borda: sem este teste, um topo largo demais esconde o botão sem rolagem nenhuma.
for (const width of [320, 360, 375, 390])
  test(`no celular (${width}px), o topo cabe inteiro: logo, seletor de língua e Começar grátis`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/");
    const cta = (await page.getByRole("link", { name: "Começar grátis" }).first().boundingBox())!;
    expect(cta.x + cta.width).toBeLessThanOrEqual(width - 8);
    await expect(page.getByRole("button", { name: /English/ })).toBeInViewport({ ratio: 1 });
    if (width >= 360) await expect(page.getByRole("link", { name: "Entrar", exact: true })).toBeInViewport({ ratio: 1 });
  });

test("título em Unbounded 800 e botões cor de massa", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("font-weight", "800");
  for (const button of await page.getByRole("link", { name: "Começar grátis" }).all())
    await expect(button).toHaveCSS("background-color", "rgb(217, 212, 203)");
  // A chamada da abertura é a tecla grande: texto de 16px, não o de 14px dos botões das telas.
  await expect(page.getByRole("link", { name: "Começar grátis" }).nth(1)).toHaveCSS("font-size", "16px");
});

for (const [w, h] of [
  [1280, 720],
  [1920, 1080],
]) {
  test(`título e botão inteiros na primeira tela em ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Começar grátis" }).nth(1)).toBeInViewport({ ratio: 1 });
  });
}

test("a capa muda conforme o nome digitado, até 40 caracteres", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nome do álbum").fill("Verão de 2026");
  await expect(page.getByRole("img", { name: "Capa de Verão de 2026" })).toBeVisible();
  await page.getByLabel("Nome do álbum").fill("X".repeat(60));
  await expect(page.getByLabel("Nome do álbum")).toHaveValue("X".repeat(40));
  await expectNoHorizontalScroll(page);
});

test("nome de 40 caracteres na capa termina com reticências", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nome do álbum").fill("Noite de domingo no estúdio do vizinho!!");
  const label = page.getByRole("img", { name: /^Capa de Noite/ }).locator("[data-part=cover-name]");
  await expect(label).toHaveCSS("text-overflow", "ellipsis");
  expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expectNoHorizontalScroll(page);
});

test("na página inicial, Outra arte troca a capa e digitar volta para a arte do nome", async ({ page }) => {
  await page.goto("/");
  const section = page.locator('section[aria-labelledby="capas-titulo"]');
  const big = section.getByRole("img", { name: "Capa de Primeiro EP" }).locator("svg");
  const original = await big.evaluate((el) => el.outerHTML);
  await section.getByRole("button", { name: "Outra arte" }).click();
  await expect.poll(() => big.evaluate((el) => el.outerHTML)).not.toBe(original);
  await page.getByLabel("Nome do álbum").fill("Primeiro EP ");
  await page.getByLabel("Nome do álbum").fill("Primeiro EP");
  await expect.poll(() => big.evaluate((el) => el.outerHTML)).toBe(original);
});

// A vitrine da arte: as quatro capas da seção (a grande e as três pequenas) mostram composições diferentes.
test("as capas de exemplo mostram quatro composições diferentes", async ({ page }) => {
  await page.goto("/");
  const kinds = await page
    .locator('section[aria-labelledby="capas-titulo"] [data-composition]')
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-composition")));
  expect(kinds).toHaveLength(4);
  expect(new Set(kinds).size).toBe(4);
});

test("sem JavaScript, todas as seções aparecem", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/");
  for (const name of [
    /Tudo que você grava/,
    /Primeiro, envie/,
    /Por fim, mande/,
    /Cada projeto/,
    /Quem recebe/,
    /O download/,
    /O que vem/,
    /Comece pela/,
  ])
    await expect(page.getByRole("heading", { name })).toBeVisible();
});
