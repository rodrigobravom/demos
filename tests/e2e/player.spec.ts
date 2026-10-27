import { expect, test, type Page } from "@playwright/test";
import { uploadReady } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

const isPlaying = (page: Page) => page.evaluate(() => !document.querySelector("audio")!.paused);

test("o player continua tocando ao trocar de página", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");

  await page.getByRole("button", { name: "Tocar long" }).click();
  const player = page.getByRole("region", { name: "Player" });
  await expect(player.getByText("long")).toBeVisible();
  await expect.poll(() => isPlaying(page)).toBe(true);
  await expect(player).toHaveCSS("background-color", "rgb(217, 212, 203)");
  await expect(player.getByRole("button", { name: "Pausar" })).toHaveCSS("background-color", "rgb(242, 179, 61)");

  await page.getByRole("link", { name: "Projetos" }).click();
  await expect(page).toHaveURL(/\/projetos$/);
  await expect(player.getByText("long")).toBeVisible();
  expect(await isPlaying(page)).toBe(true);
});

test("link de áudio expirado: pede um novo e continua tocando", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");

  let playUrlRequests = 0;
  page.on("request", (req) => {
    if (/\/api\/tracks\/[^/]+\/play$/.test(new URL(req.url()).pathname)) playUrlRequests++;
  });
  let failedOnce = false;
  await page.route("**/demos-test/previews/**", async (route) => {
    if (!failedOnce) {
      failedOnce = true;
      await route.fulfill({ status: 403, body: "expired" });
    } else {
      await route.continue();
    }
  });

  await page.getByRole("button", { name: "Tocar long" }).click();
  await expect.poll(() => isPlaying(page), { timeout: 15_000 }).toBe(true);
  expect(failedOnce).toBe(true);
  expect(playUrlRequests).toBe(2);
  await expect(page.getByText("Não foi possível tocar")).toHaveCount(0);
});

test("a fila pula faixas que não podem tocar (envio interrompido)", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");
  // Envio iniciado e nunca concluído: fica "Envio interrompido" entre as duas faixas.
  await page.evaluate(() =>
    fetch("/api/uploads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: "quebrada.wav", size: 10, mimeType: "audio/wav" }),
    }),
  );
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");

  await page.getByRole("button", { name: "Tocar tone" }).click();
  const player = page.getByRole("region", { name: "Player" });
  await expect(player.getByText("long")).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => isPlaying(page)).toBe(true);
  await expect(page.getByText("Não foi possível tocar")).toHaveCount(0);
});

test("no link público, faixa excluída depois de a página abrir é pulada", async ({ page, browser }) => {
  test.setTimeout(150_000);
  await loginViaMagicLink(page);
  await page.goto("/projetos");
  await page.getByRole("button", { name: "Novo projeto" }).click();
  await page.getByLabel("Nome do projeto").fill("Fila");
  await page.getByRole("button", { name: "Criar" }).click();
  await page.getByRole("link", { name: /Fila/ }).click();
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");
  await page.getByRole("listitem").filter({ hasText: "tone" }).getByRole("button", { name: "Mais opções" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Renomear" }).click();
  await page.getByLabel("Nome da faixa").fill("primeira");
  await page.getByRole("button", { name: "Salvar" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");

  await page.getByRole("button", { name: "Compartilhar projeto" }).click();
  const link = await page.getByRole("dialog").getByLabel("Link", { exact: true }).inputValue();
  await page.keyboard.press("Escape");

  const anon = await (await browser.newContext()).newPage();
  await anon.goto(link);
  await expect(anon.getByRole("button", { name: "Tocar tone" })).toBeVisible();

  const projectId = new URL(page.url()).pathname.split("/").pop();
  const { tracks } = await (await page.request.get(`/api/tracks?projectId=${projectId}`)).json();
  const middle = tracks.find((t: { title: string }) => t.title === "tone");
  expect((await page.request.delete(`/api/tracks/${middle.id}`)).status()).toBe(204);

  await anon.getByRole("button", { name: "Tocar primeira" }).click();
  const player = anon.getByRole("region", { name: "Player" });
  await expect(player.getByText("long")).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => isPlaying(anon)).toBe(true);
});

// No celular, a mensagem de erro ganha uma linha só dela: não passa da tela do player nem fica sob as teclas.
test("no celular, o erro do player cabe na tela sem cobrir as teclas", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");
  await page.route("**/api/tracks/*/play", (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: { code: "internal_error", message: "x" } }) }),
  );

  await page.getByRole("button", { name: "Tocar tone" }).click();
  const player = page.getByRole("region", { name: "Player" });
  const error = player.getByText("Não foi possível tocar");
  await expect(error).toBeVisible();
  const e = (await error.boundingBox())!;
  const prev = (await player.getByRole("button", { name: "Anterior" }).boundingBox())!;
  expect(e.x + e.width).toBeLessThanOrEqual(prev.x);
  const title = (await player.getByText("tone", { exact: true }).boundingBox())!;
  expect(title.width).toBeGreaterThan(0);
});
