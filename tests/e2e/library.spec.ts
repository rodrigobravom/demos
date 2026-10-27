import { expect, type Page, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { chooseFile, expectNoHorizontalScroll, openMenu } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("enviar, renomear, mover para projeto e excluir", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await expectNoHorizontalScroll(page);

  await chooseFile(page, "tests/fixtures/tone.wav");
  const row = page.getByRole("listitem").filter({ hasText: "tone" });
  await expect(row).toBeVisible();
  await expect(row.getByText("0:03")).toBeVisible({ timeout: 30_000 });

  await openMenu(page, "tone");
  await page.getByRole("button", { name: "Renomear" }).click();
  await page.getByLabel("Nome da faixa").fill("Música nova 🎤");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Música nova 🎤")).toBeVisible();

  await page.goto("/projetos");
  await page.getByRole("button", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill("Álbum 1");
  await page.getByRole("button", { name: "Criar" }).click();
  await expect(page.getByRole("link", { name: /Álbum 1/ })).toBeVisible();
  await expectNoHorizontalScroll(page);

  await page.goto("/biblioteca");
  await openMenu(page, "Música nova 🎤");
  await page.getByRole("button", { name: "Mover para projeto" }).click();
  await page.getByLabel("Projeto").selectOption({ label: "Álbum 1" });
  await page.getByRole("button", { name: "Mover", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Música nova 🎤" }).getByRole("img", { name: "Capa de Álbum 1" }),
  ).toBeVisible();

  await page.goto("/projetos");
  await page.getByRole("link", { name: /Álbum 1/ }).click();
  await expect(page.getByRole("heading", { name: "Álbum 1" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Música nova 🎤" })).toBeVisible();
  await expectNoHorizontalScroll(page);

  await openMenu(page, "Música nova 🎤");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Excluir", exact: true }).click();
  await expect(dialog.getByText("Excluir “Música nova 🎤”? Isso apaga o arquivo para sempre.")).toBeVisible();
  await dialog.getByRole("button", { name: "Excluir" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Música nova 🎤" })).toHaveCount(0);
});

test("arquivo que não é áudio mostra o erro e não cria faixa", async ({ page }) => {
  await loginViaMagicLink(page);
  await chooseFile(page, "tests/fixtures/doc.pdf");
  await expect(page.getByText(getDictionary("pt").app.upload.errors.unsupported_format)).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(0);
});

// A arte da capa (só o desenho, sem o nome por cima), para comparar entre telas.
const art = (page: Page, name: string) =>
  page
    .getByRole("img", { name: `Capa de ${name}` })
    .first()
    .locator("svg")
    .evaluate((el) => el.outerHTML);

async function createProject(page: Page, name: string) {
  await page.goto("/projetos");
  await page.getByRole("button", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill(name);
  const preview = await art(page, name);
  await page.getByRole("button", { name: "Criar" }).click();
  await page.getByRole("link", { name: new RegExp(name) }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  return preview;
}

test("Outra arte troca a capa, fica salva e aparece na grade e no link", async ({ page, browser }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await createProject(page, "Fila");
  const before = await art(page, "Fila");
  const saved = page.waitForResponse((r) => r.url().includes("/api/projects/") && r.request().method() === "PATCH");
  await page.getByRole("button", { name: "Outra arte" }).click();
  expect((await saved).status()).toBe(200);
  await expect.poll(() => art(page, "Fila")).not.toBe(before);
  const chosen = await art(page, "Fila");
  await page.reload();
  await expect.poll(() => art(page, "Fila")).toBe(chosen);

  await page.getByRole("button", { name: "Compartilhar projeto" }).click();
  const link = await page.getByRole("dialog").getByLabel("Link", { exact: true }).inputValue();
  await page.keyboard.press("Escape");
  await page.goto("/projetos");
  await expect.poll(() => art(page, "Fila")).toBe(chosen);

  const anon = await (await browser.newContext()).newPage();
  await anon.goto(link);
  await expect.poll(() => art(anon, "Fila")).toBe(chosen);
});

test("cliques seguidos em Outra arte: fica salva a última que apareceu", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await createProject(page, "Rápido");
  // O primeiro pedido demora: sem fila, ele chegaria por último ao servidor e venceria.
  let first = true;
  await page.route("**/api/projects/*", async (route) => {
    if (route.request().method() === "PATCH" && first) {
      first = false;
      await new Promise((r) => setTimeout(r, 1500));
    }
    await route.continue();
  });
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Outra arte" }).click();
  const last = await art(page, "Rápido");
  await page.waitForTimeout(3000);
  await page.reload();
  await expect.poll(() => art(page, "Rápido")).toBe(last);
});

test("projeto sem arte escolhida mostra a arte do nome", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  const preview = await createProject(page, "Antigo");
  await expect.poll(() => art(page, "Antigo")).toBe(preview);
});

test("se salvar a arte falhar, a capa volta para a última arte salva e avisa", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await createProject(page, "Falha");
  // O primeiro pedido demora e passa; o segundo (mandado pela fila logo depois) o servidor recusa.
  let patches = 0;
  await page.route("**/api/projects/*", async (route) => {
    if (route.request().method() !== "PATCH") return route.continue();
    patches++;
    if (patches === 1) {
      await new Promise((r) => setTimeout(r, 1000));
      return route.continue();
    }
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "internal_error", message: "Não foi possível salvar." } }),
    });
  });
  await page.getByRole("button", { name: "Outra arte" }).click();
  const first = await art(page, "Falha");
  await page.getByRole("button", { name: "Outra arte" }).click();
  await expect(page.getByText("Não foi possível salvar.")).toBeVisible();
  await expect.poll(() => art(page, "Falha")).toBe(first);
});
