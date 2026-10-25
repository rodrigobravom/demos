import { expect, test } from "@playwright/test";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("conta: mostra o email e exclui a conta só depois de digitar EXCLUIR", async ({ page }) => {
  const email = await loginViaMagicLink(page);
  await page.getByRole("link", { name: "Conta" }).click();
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText(/de 2 GB$/)).toBeVisible();

  await page.getByRole("button", { name: "Excluir minha conta" }).click();
  const dialog = page.getByRole("dialog");
  const confirm = dialog.getByRole("button", { name: "Excluir conta" });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel("Digite EXCLUIR para confirmar").fill("EXCLUIR");
  await confirm.click();

  await expect(page).toHaveURL(/\/$/);
  await page.goto("/biblioteca");
  await expect(page).toHaveURL(/\/entrar/);
});

test("sair volta para a página inicial", async ({ page }) => {
  await loginViaMagicLink(page);
  await page.goto("/conta");
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Entrar" })).toBeVisible();
});
