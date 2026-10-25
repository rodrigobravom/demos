import { expect, type Page } from "@playwright/test";

export async function expectNoHorizontalScroll(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
}

export async function chooseFile(page: Page, file: string) {
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "+ Enviar" }).click();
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
