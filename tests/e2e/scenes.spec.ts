import { expect, type Page, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { expectNoHorizontalScroll } from "../helpers/e2e-actions";

const LANDING = getDictionary("pt").landing;

// Rola até uma fração da cena (0 = começo do palco grudado, 1 = fim). Antes, espera o palco começar: a cena
// só fica alta depois que as fontes chegam, e uma rolagem medida antes disso cai no lugar errado.
async function scrollScene(page: Page, scene: string, at = 1) {
  await expect(page.locator(`[data-scene="${scene}"]`)).toHaveClass(/is-(live|rest)/);
  await page.evaluate(
    ([sel, f]) => {
      const s = document.querySelector<HTMLElement>(`[data-scene="${sel}"]`)!;
      window.scrollTo(0, s.offsetTop + (s.offsetHeight - window.innerHeight) * Number(f));
    },
    [scene, at] as const,
  );
  await page.waitForTimeout(600);
}

// Quantos blocos de texto da cena estão à mostra: a primeira linha do título de cada bloco, pela opacidade efetiva
// (a dela vezes a de cada ancestral) e pela visibility. Não importa em qual elemento a cena põe a opacidade.
function shownCount(page: Page, scene: string, part: string) {
  return page.evaluate(
    ([scene, part]) => {
      const seen = (el: Element) => {
        let opacity = 1;
        for (let p: Element | null = el; p; p = p.parentElement) opacity *= Number(getComputedStyle(p).opacity);
        return getComputedStyle(el).visibility === "visible" ? opacity : 0;
      };
      return [
        ...document.querySelectorAll(`[data-scene="${scene}"] [data-part="${part}"] h3 > span:first-child`),
      ].filter((line) => seen(line) > 0.05).length;
    },
    [scene, part] as const,
  );
}

test.describe("computador", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("cena 1 termina com a biblioteca e o título", async ({ page }) => {
    await page.goto("/");
    await scrollScene(page, "scene-library");
    await expect(page.getByRole("heading", { name: /Tudo que você grava/ })).toBeInViewport();
    await expect(page.locator('[data-scene="scene-library"]')).toHaveClass(/is-live/);
  });

  // Com a cena viva, as etapas que não estão na vez ficam escondidas: toBeVisible prova que a etapa certa aparece.
  test("botão Mande leva à última etapa", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    await page.getByRole("button", { name: "Mande", exact: true }).click();
    const heading = page.getByRole("heading", { name: /Por fim, mande/ });
    await expect(heading).toBeInViewport();
    await expect(heading).toBeVisible();
  });

  // Trocar a língua refaz a página no lugar: as cenas precisam se montar de novo com os textos novos.
  test("trocar para inglês na página inicial deixa cada cena com um texto à mostra", async ({ page }) => {
    const en = getDictionary("en").landing;
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    await page.getByRole("button", { name: "English (EN)" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(new RegExp(en.hero.title[0], "i"));
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    for (const at of [0.1, 0.6]) {
      await scrollScene(page, "scene-steps", at);
      expect(await shownCount(page, "scene-steps", "step-text"), `etapas em ${at}`).toBe(1);
      await scrollScene(page, "scene-link", at);
      expect(await shownCount(page, "scene-link", "beat-text"), `link em ${at}`).toBe(1);
    }
    await expect(page.getByLabel(en.ui.albumName)).toHaveValue(en.covers.initial);
    const grow = page.locator('[data-reveal="grow"]').first();
    await grow.scrollIntoViewIfNeeded();
    await expect.poll(() => grow.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  // Parar exatamente numa virada (o inspetor rola de 900 em 900px e cai nelas) não pode mostrar a cena vazia.
  test("nas viradas da cena 2 sempre há uma etapa à mostra, e só uma", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    for (const at of [0, 0.245, 0.25, 0.2502, 0.255, 0.5, 0.75]) {
      await scrollScene(page, "scene-steps", at);
      expect(await shownCount(page, "scene-steps", "step-text"), `virada em ${at}`).toBe(1);
    }
  });

  // As etapas ficam empilhadas no mesmo lugar: a que está à mostra fica por cima, senão clicar ou selecionar o
  // texto dela pega o texto apagado de outra etapa.
  test("o texto à mostra fica por cima da pilha", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    const onTop = (sel: string) =>
      page
        .locator(sel)
        .first()
        .evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
        });
    await scrollScene(page, "scene-steps", 0.1);
    expect(await onTop("#etapa-0 h3")).toBe(true);
    await scrollScene(page, "scene-steps", 0.6);
    expect(await onTop("#etapa-2 h3")).toBe(true);
    await scrollScene(page, "scene-link", 0.1);
    expect(await onTop('[data-scene="scene-link"] [data-part="beat-text"] h3')).toBe(true);
  });

  test("no começo da cena 3 só a primeira frase aparece", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-link"]')).toHaveClass(/is-live/);
    await scrollScene(page, "scene-link", 0);
    expect(await shownCount(page, "scene-link", "beat-text")).toBe(1);
  });

  test("teclado: Tab até Junte e Enter mostram a etapa", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    const junte = page.getByRole("button", { name: "Junte", exact: true });
    await junte.focus();
    await page.keyboard.press("Enter");
    const heading = page.getByRole("heading", { name: /Depois, junte/ });
    await expect(heading).toBeInViewport();
    await expect(heading).toBeVisible();
    await expect(junte).toBeFocused();
  });

  // A composição parada já tem os três celulares; o teste olha o celular da cena viva e a ordem dos estados.
  test("cena 3 chega ao download e ao link desligado", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-link"]')).toHaveClass(/is-live/);
    const phone = page.locator('[data-part="live-phone"]');
    await scrollScene(page, "scene-link", 0.75);
    await expect(phone.getByText("Baixar", { exact: true })).toBeVisible();
    await expect(phone.getByText(getDictionary("pt").share.linkUnavailable)).toBeHidden();
    await scrollScene(page, "scene-link", 1);
    await expect(phone.getByText(getDictionary("pt").share.linkUnavailable)).toBeVisible();
  });

  test("a abertura se mexe: carretéis giram e a tela troca de demo", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("main > section").first();
    const running = await hero.evaluate(
      (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
    );
    expect(running).toBeGreaterThan(0);
    await expect(hero.locator('[data-part="screen-layer"][data-active]')).toContainText("Beat 92 BPM", {
      timeout: 9000,
    });
  });

  test("com movimento reduzido nada fica animando e as três cenas aparecem inteiras", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForTimeout(1500);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    expect(running).toBe(0);
    for (const scene of ["scene-library", "scene-steps", "scene-link"])
      await expect(page.locator(`[data-scene="${scene}"]`)).toHaveClass(/is-rest/);
    for (const name of [/Tudo que você grava/, /Por fim, mande/, /O download/]) {
      const heading = page.getByRole("heading", { name });
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
    }
  });

  // O que a cena esconde para quem vê só some da tela: o leitor de tela continua lendo todos os textos.
  test("leitor de tela: com as cenas vivas, todo o texto delas fica acessível", async ({ page }) => {
    await page.goto("/");
    for (const scene of ["scene-library", "scene-steps", "scene-link"])
      await expect(page.locator(`[data-scene="${scene}"]`)).toHaveClass(/is-live/);
    await scrollScene(page, "scene-steps", 0.5);
    const texts = [
      LANDING.library.title[0],
      LANDING.library.sentence,
      ...LANDING.steps.items.flatMap((s) => [s.clause[0], s.detail]),
      ...LANDING.link.beats.map(([first]) => first),
      ...LANDING.link.details,
    ];
    const tree = (
      await Promise.all(
        ["scene-library", "scene-steps", "scene-link"].map((s) => page.locator(`[data-scene="${s}"]`).ariaSnapshot()),
      )
    ).join("\n");
    for (const text of texts) expect(tree, text).toContain(text);
  });

  test("de 1440 para 390, as etapas empilham sem rolagem horizontal", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(400);
    await expectNoHorizontalScroll(page);
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-rest/);
    for (const name of [/Primeiro, envie/, /Depois, junte/, /Então, ouça/, /Por fim, mande/])
      await expect(page.getByRole("heading", { name })).toBeVisible();
  });
});

// Celular deitado e janela baixa: as cenas não cabem e ficam paradas; o gravador da abertura continua grande,
// à direita do título, sem ficar embaixo dele.
for (const [w, h] of [
  [844, 390],
  [667, 375],
  [1280, 560],
] as const) {
  test(`tela baixa ${w}x${h}: cenas paradas e o gravador da abertura à vista`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    for (const scene of ["scene-library", "scene-steps", "scene-link"])
      await expect(page.locator(`[data-scene="${scene}"]`)).toHaveClass(/is-rest/);
    await expectNoHorizontalScroll(page);
    const recorder = (await page.getByRole("img", { name: "Gravador MyDemos" }).first().boundingBox())!;
    const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
    expect(recorder.width, "largura do gravador").toBeGreaterThanOrEqual(h * 0.4);
    expect(recorder.x + recorder.width / 2, "metade do gravador na tela").toBeLessThanOrEqual(w);
    expect(recorder.y, "gravador começa na primeira tela").toBeLessThan(h * 0.5);
    expect(recorder.x, "gravador à direita do título").toBeGreaterThanOrEqual(title.x + title.width - 12);
    const sentence = (await page.getByText(LANDING.hero.sentence).boundingBox())!;
    expect(recorder.x, "gravador à direita da frase").toBeGreaterThanOrEqual(sentence.x + sentence.width - 12);
  });
}
