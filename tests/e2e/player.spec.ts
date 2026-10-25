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
