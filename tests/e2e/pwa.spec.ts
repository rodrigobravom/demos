import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { getDictionary } from "../../src/lib/i18n/dictionary";
import { loginViaMagicLink } from "../helpers/e2e-login";

test("manifest instalável com share_target e ícones PNG", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({
    name: "MyDemos",
    short_name: "MyDemos",
    display: "standalone",
    start_url: "/biblioteca",
    theme_color: "#141414",
  });
  expect(manifest.share_target).toMatchObject({ action: "/share-target", method: "POST", enctype: "multipart/form-data" });
  const icon = await request.get("/icons/192");
  expect(icon.headers()["content-type"]).toBe("image/png");
});

test("manifesto na língua de quem pede", async ({ request }) => {
  const manifest = async (country: string) =>
    (await request.get("/manifest.webmanifest", { headers: { "x-vercel-ip-country": country } })).json();
  expect(await manifest("US")).toMatchObject({ lang: "en", description: getDictionary("en").common.meta.description });
  expect(await manifest("BR")).toMatchObject({ lang: "pt-BR", description: getDictionary("pt").common.meta.description });
});

test("áudio recebido pelo Compartilhar do Android vai para a biblioteca", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  const bytes = Array.from(await readFile("tests/fixtures/tone.wav"));
  const landedOn = await page.evaluate(async (data) => {
    const form = new FormData();
    form.append("audio", new File([new Uint8Array(data)], "tone.wav", { type: "audio/wav" }));
    const res = await fetch("/share-target", { method: "POST", body: form });
    return new URL(res.url).pathname;
  }, bytes);
  expect(landedOn).toBe("/enviar");

  await page.goto("/enviar");
  await expect(page.getByText("tone.wav")).toBeVisible();
  await page.getByRole("button", { name: "Enviar para a biblioteca" }).click();
  await expect(page).toHaveURL(/\/biblioteca$/, { timeout: 30_000 });
  await expect(page.getByRole("listitem").filter({ hasText: "tone" })).toBeVisible();
});

test("sem arquivos recebidos, /enviar avisa", async ({ page }) => {
  await loginViaMagicLink(page);
  await page.goto("/enviar");
  await expect(page.getByText("Nenhum arquivo recebido.")).toBeVisible();
});

test("sem login, /enviar pede para entrar e retoma com os arquivos guardados", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  const bytes = Array.from(await readFile("tests/fixtures/tone.wav"));
  await page.evaluate(async (data) => {
    const form = new FormData();
    form.append("audio", new File([new Uint8Array(data)], "tone.wav", { type: "audio/wav" }));
    await fetch("/share-target", { method: "POST", body: form });
  }, bytes);

  await page.goto("/enviar");
  await expect(page).toHaveURL(/\/entrar\?next=(%2F|\/)enviar$/);
  await loginViaMagicLink(page, undefined, "/enviar");
  await expect(page).toHaveURL(/\/enviar$/);
  await expect(page.getByText("tone.wav")).toBeVisible();
});

test("se um arquivo recebido falha, /enviar mantém esse arquivo e mostra o motivo", async ({ page }) => {
  test.setTimeout(120_000);
  await loginViaMagicLink(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  const bytes = Array.from(await readFile("tests/fixtures/tone.wav"));
  await page.evaluate(async (data) => {
    const form = new FormData();
    form.append("audio", new File([new Uint8Array(data)], "tone.wav", { type: "audio/wav" }));
    form.append("audio", new File(["oi"], "nota.txt", { type: "text/plain" }));
    await fetch("/share-target", { method: "POST", body: form });
  }, bytes);

  await page.goto("/enviar");
  await page.getByRole("button", { name: "Enviar para a biblioteca" }).click();
  await expect(page.getByText(getDictionary("pt").app.upload.errors.unsupported_format).first()).toBeVisible();
  await expect(page).toHaveURL(/\/enviar$/);
  await expect(page.getByText("nota.txt")).toBeVisible();
  await expect(page.getByText("tone.wav")).toHaveCount(0);

  await page.reload();
  await expect(page.getByText("nota.txt")).toBeVisible();
  await page.goto("/biblioteca");
  await expect(page.getByRole("listitem").filter({ hasText: "tone" })).toBeVisible();
});
