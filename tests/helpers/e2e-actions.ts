import { expect, type Page } from "@playwright/test";

// A página não pode ser mais larga que a janela (vale para qualquer largura de tela).
export async function expectNoHorizontalScroll(page: Page) {
  const { scroll, width } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    width: window.innerWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(width);
}

export async function chooseFile(page: Page, file: string) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: /^\+ (Enviar|Upload)$/ }).click();
  await (await chooser).setFiles(file);
}

export async function openMenu(page: Page, title: string) {
  await page.getByRole("listitem").filter({ hasText: title }).getByRole("button", { name: "Mais opções" }).click();
}

// Envia um fixture e espera a conversão terminar (a duração aparece na linha).
export async function uploadReady(page: Page, file: string, title: string, duration: string) {
  await chooseFile(page, file);
  // Dentro de um projeto, no celular, a duração fica na segunda linha (a coluna da direita some).
  const row = page.getByRole("listitem").filter({ hasText: title });
  await expect(row.getByText(duration).filter({ visible: true })).toBeVisible({ timeout: 30_000 });
}
