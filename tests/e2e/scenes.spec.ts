import { expect, type Page, test } from "@playwright/test";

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
});
