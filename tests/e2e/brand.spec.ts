import { expect, test } from "@playwright/test";

test("marca MyDemos: título, fontes e fundo grafite", async ({ page }) => {
  await page.goto("/entrar");
  await expect(page).toHaveTitle(/MyDemos/);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(20, 20, 20)");
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((f) => f.status === "loaded")
      .map((f) => f.family)
      .join(",");
  });
  expect(fonts).toMatch(/Unbounded/);
  expect(fonts).toMatch(/Onest/);
  await expect(page.getByText("MYDEMOS").first()).toBeVisible();
});

test("ícones e imagem de compartilhamento respondem como PNG", async ({ request }) => {
  for (const path of ["/icons/192", "/icons/512", "/apple-icon", "/opengraph-image"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()["content-type"], path).toBe("image/png");
  }
});
