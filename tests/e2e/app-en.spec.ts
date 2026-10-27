import { expect, test } from "@playwright/test";
import { uploadReady } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

// A língua vem da escolha guardada (o cookie do seletor). O cabeçalho de país não serve aqui: o Playwright o mandaria
// também no envio direto ao armazenamento, e o CORS do bucket recusa cabeçalhos que um navegador de verdade não manda.
test("login e app em inglês: biblioteca, projeto, compartilhar e conta", async ({ page }) => {
  test.setTimeout(150_000);
  await page.context().addCookies([{ name: "lang", value: "en", domain: "localhost", path: "/" }]);
  await page.goto("/entrar");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Sign in to\s*MyDemos/i);
  await expect(page.getByRole("button", { name: "Get sign-in link" })).toBeVisible();

  await loginViaMagicLink(page);
  for (const name of ["Library", "Projects", "Account"])
    await expect(page.getByRole("link", { name, exact: true }).first()).toBeVisible();
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");
  await expect(page.getByRole("button", { name: "Play tone" })).toBeVisible();
  await page.getByRole("button", { name: "Play tone" }).click();
  await expect.poll(() => page.evaluate(() => !document.querySelector("audio")!.paused)).toBe(true);
  await expect(page.getByRole("img", { name: "Playing now" })).toBeAttached();
  await expect(page.locator('[aria-label="Tocando agora"]')).toHaveCount(0);
  await expect(page.getByText(/ of 2 GB/).first()).toBeVisible();

  await page.getByRole("link", { name: "Projects", exact: true }).first().click();
  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Project name").fill("Fila");
  await page.getByRole("button", { name: "Create" }).click();
  await page.getByRole("link", { name: /Fila/ }).click();
  await expect(page.getByRole("button", { name: "New artwork" })).toBeVisible();
  await page.getByRole("button", { name: "Share project" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Allow download")).toBeVisible();
  await expect(dialog.getByText("Link active")).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("link", { name: "Account", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Language" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});
