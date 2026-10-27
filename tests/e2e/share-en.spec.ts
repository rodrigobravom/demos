import { expect, test, type Page } from "@playwright/test";
import { uploadReady } from "../helpers/e2e-actions";
import { loginViaMagicLink } from "../helpers/e2e-login";

// Quem recebe o link vem de outro país: o cabeçalho de país da Vercel decide a língua.
// Nenhum destes testes toca áudio: o cabeçalho extra também iria para o bucket, que o recusa.
const FROM_US = { extraHTTPHeaders: { "x-vercel-ip-country": "US" } };
const FROM_BR = { extraHTTPHeaders: { "x-vercel-ip-country": "BR" } };
const PT_PREVAILS = "If the two versions differ, the Portuguese version prevails.";

// O dono, no Brasil, junta duas faixas num projeto e gera o link (pela API, com a sessão do navegador).
async function sharedProject(page: Page): Promise<string> {
  await loginViaMagicLink(page);
  await uploadReady(page, "tests/fixtures/tone.wav", "tone", "0:03");
  await uploadReady(page, "tests/fixtures/long.wav", "long", "0:30");
  const { project } = await (await page.request.post("/api/projects", { data: { name: "Ensaio aberto" } })).json();
  const { tracks } = await (await page.request.get("/api/tracks")).json();
  for (const track of tracks as { id: string }[]) {
    const moved = await page.request.patch(`/api/tracks/${track.id}`, { data: { projectId: project.id } });
    expect(moved.ok()).toBe(true);
  }
  const { link } = await (await page.request.post("/api/share-links", { data: { projectId: project.id } })).json();
  return link.url;
}

test("o link compartilhado abre na língua de quem recebe", async ({ page, browser }) => {
  test.setTimeout(120_000);
  const url = await sharedProject(page);

  const us = await (await browser.newContext(FROM_US)).newPage();
  await us.goto(url);
  await expect(us.locator("html")).toHaveAttribute("lang", "en");
  await expect(us.getByRole("heading", { level: 1, name: "Ensaio aberto" })).toBeVisible();
  await expect(us.getByText(/^Project with 2 tracks, \d+:\d\d in total, shared via MyDemos\.$/)).toBeVisible();
  await expect(us.getByRole("button", { name: "Play all" })).toBeVisible();
  await expect(us.getByRole("button", { name: "Play tone" })).toBeVisible();
  await expect(us.getByRole("region", { name: "Tracks" })).toBeVisible();
  await expect(us.getByRole("link", { name: "Discover MyDemos" })).toHaveAttribute("href", "/");
  const html = await (await us.request.get(url)).text();
  expect(html).toContain('content="Demo shared on MyDemos"');

  const br = await (await browser.newContext(FROM_BR)).newPage();
  await br.goto(url);
  await expect(br.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expect(br.getByRole("button", { name: "Tocar tudo" })).toBeVisible();
  await expect(br.getByText(/^Projeto com 2 faixas, \d+:\d\d no total, compartilhado pelo MyDemos\.$/)).toBeVisible();
});

test("link desligado em inglês", async ({ browser }) => {
  const us = await (await browser.newContext(FROM_US)).newPage();
  const response = await us.goto("/s/AAAAAAAAAAAAAAAAAAAAAA");
  expect(response?.status()).toBe(404);
  await expect(us.getByRole("heading", { name: "This link is no longer available" })).toBeVisible();
  await expect(us.getByText("The person who shared it turned off this link or deleted the demo.")).toBeVisible();
  await expect(us.getByRole("link", { name: "Discover MyDemos" })).toBeVisible();
});

test("Privacy e Terms em inglês, com a nota de que o português prevalece", async ({ browser }) => {
  const us = await (await browser.newContext(FROM_US)).newPage();
  await us.goto("/privacidade");
  await expect(us).toHaveTitle("Privacy — MyDemos");
  await expect(us.getByRole("heading", { level: 1, name: "Privacy" })).toBeVisible();
  await expect(us.getByRole("heading", { level: 2, name: "What we store" })).toBeVisible();
  await expect(us.getByText(PT_PREVAILS)).toBeVisible();
  await us.goto("/termos");
  await expect(us.getByRole("heading", { level: 1, name: "Terms of use" })).toBeVisible();
  await expect(us.getByText(PT_PREVAILS)).toBeVisible();

  const br = await (await browser.newContext(FROM_BR)).newPage();
  await br.goto("/privacidade");
  await expect(br.getByRole("heading", { level: 1, name: "Privacidade" })).toBeVisible();
  await expect(br.getByRole("heading", { level: 2, name: "O que guardamos" })).toBeVisible();
  await expect(br.getByText(PT_PREVAILS)).toHaveCount(0);
});

test("a imagem de compartilhamento muda com a língua", async ({ request }) => {
  const image = async (country: string) => {
    const res = await request.get("/opengraph-image", { headers: { "x-vercel-ip-country": country } });
    expect(res.headers()["content-type"]).toBe("image/png");
    return res.body();
  };
  expect((await image("US")).equals(await image("BR"))).toBe(false);
  expect((await image("BR")).equals(await image("PT"))).toBe(true);
});
