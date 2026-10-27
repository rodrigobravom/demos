import { expect, test } from "@playwright/test";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("biblioteca sem login manda para /entrar", async ({ page }) => {
  await page.goto("/biblioteca");
  await expect(page).toHaveURL(/\/entrar\?next=%2Fbiblioteca$/);
  await expect(page.getByRole("button", { name: "Entrar com Google" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Entrar no\s*MyDemos/);
});

test("login por link mágico cai na biblioteca", async ({ page }) => {
  await loginViaMagicLink(page);
  await expect(page).toHaveURL(/\/biblioteca$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/biblioteca$/);
});
