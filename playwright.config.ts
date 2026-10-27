import { defineConfig, devices } from "@playwright/test";

// Ambientes com navegador pré-instalado de outra revisão apontam o executável aqui.
const launchOptions = process.env.PW_CHROMIUM_PATH
  ? { executablePath: process.env.PW_CHROMIUM_PATH }
  : {};

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 1,
  use: {
    // O portão final roda alguns testes contra o build de produção (porta 3100).
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000",
    // O ambiente de teste fala português (Accept-Language pt-BR); os testes em inglês mandam o país do IP.
    locale: "pt-BR",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, launchOptions },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
