import { expect, type Page, test } from "@playwright/test";
import { MESSAGES } from "../../src/lib/messages";
import { expectNoHorizontalScroll } from "../helpers/e2e-actions";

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

  // Parar exatamente numa virada (o inspetor rola de 900 em 900px e cai nelas) não pode mostrar a cena vazia.
  test("nas viradas da cena 2 sempre há uma etapa à mostra, e só uma", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-steps"]')).toHaveClass(/is-live/);
    for (const at of [0, 0.245, 0.25, 0.2502, 0.255, 0.5, 0.75]) {
      await scrollScene(page, "scene-steps", at);
      const shown = await page.evaluate(
        () =>
          [...document.querySelectorAll('[data-scene="scene-steps"] [data-part="step-text"]')].filter(
            (el) => getComputedStyle(el).visibility === "visible" && Number(getComputedStyle(el).opacity) > 0.05,
          ).length,
      );
      expect(shown, `virada em ${at}`).toBe(1);
    }
  });

  test("no começo da cena 3 só a primeira frase aparece", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-scene="scene-link"]')).toHaveClass(/is-live/);
    await scrollScene(page, "scene-link", 0);
    const shown = await page.evaluate(
      () =>
        [...document.querySelectorAll('[data-scene="scene-link"] [data-part="beat-text"]')].filter(
          (el) => getComputedStyle(el).visibility === "visible" && Number(getComputedStyle(el).opacity) > 0.05,
        ).length,
    );
    expect(shown).toBe(1);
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
    await expect(phone.getByText(MESSAGES.linkUnavailable)).toBeHidden();
    await scrollScene(page, "scene-link", 1);
    await expect(phone.getByText(MESSAGES.linkUnavailable)).toBeVisible();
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
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === "running").length,
    );
    expect(running).toBe(0);
    for (const scene of ["scene-library", "scene-steps", "scene-link"])
      await expect(page.locator(`[data-scene="${scene}"]`)).toHaveClass(/is-rest/);
    for (const name of [/Tudo que você grava/, /Por fim, mande/, /O download/]) {
      const heading = page.getByRole("heading", { name });
      await heading.scrollIntoViewIfNeeded();
      await expect(heading).toBeVisible();
    }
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
