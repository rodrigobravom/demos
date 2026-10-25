import { expect, test } from "@playwright/test";

test("página inicial em tema escuro, sem scroll horizontal no celular", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Demos" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/entrar");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(11, 11, 15)");
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});
