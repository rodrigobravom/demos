# MyDemos — o site também em inglês: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Todo texto do site em português e em inglês, com a língua escolhida pelo IP (ou pelo navegador) e trocada por um seletor "PT / EN" que fica guardado.

**Architecture:** Regras puras de escolha da língua (`src/lib/i18n/locale.ts`) usadas no servidor (páginas, rotas da API, imagem de compartilhamento, manifesto) a partir de cookie e cabeçalhos. Dois dicionários só de dados, com a mesma forma, por áreas (comum, página inicial, app, link, legais, API). O layout raiz entrega ao cliente a língua e o dicionário dela por um provedor de contexto. Os endereços não mudam.

**Tech Stack:** Next.js 16.4.3 (App Router, `cookies()`/`headers()`, server actions), React 19, TypeScript, Vitest, Playwright, taste skill.

**Spec:** `docs/superpowers/specs/2026-10-27-mydemos-ingles-design.md`

## Global Constraints

- Branch `feat/mydemos-ingles`; nada vai para a `main` sem aprovação do usuário na prévia da Vercel.
- Antes de mexer em `cookies()`, `headers()`, server actions, `generateMetadata`, `manifest.ts` ou `opengraph-image.tsx`: ler os guias em `node_modules/next/dist/docs/` (regra do `AGENTS.md`).
- Línguas: `pt` (`<html lang="pt-BR">`) e `en` (`<html lang="en">`). Cookie `lang`, valores `pt`/`en`, 1 ano, `path=/`, `SameSite=Lax`, gravado só pelo seletor.
- Ordem da escolha: cookie válido → `x-vercel-ip-country` (`BR PT AO MZ CV GW ST TL` → `pt`, outro país → `en`) → primeira língua do `Accept-Language` (`pt*` → `pt`, outra → `en`) → `pt`.
- Endereços iguais nas duas línguas. Sem biblioteca nova de tradução. Sem `app/[lang]`.
- Dicionários só com dados serializáveis (texto, números, listas, objetos). Variáveis no texto como `{nome}`, preenchidas por `fill`; contagens por `count` com `one`/`other`.
- Inglês natural, no tom do português; glossário do item 5.1 da spec obrigatório; títulos em no máximo duas linhas em 360, 390, 768, 1440 e 1920.
- Não traduzir: nomes escritos pelas pessoas, "MyDemos", email de login.
- O ambiente de teste fala português por padrão: `playwright.config.ts` ganha `locale: "pt-BR"`; testes em inglês mandam `x-vercel-ip-country: US`.
- Comandos de verificação: `npx eslint .` · `npx tsc --noEmit -p .` · `npm run test:unit` · `npm run test:int` · `rm -rf .next/dev && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e` · `npm run build`. Serviços locais via `./scripts/dev-services.sh`.

## Review Focus

1. **Texto esquecido em português na versão em inglês** (um texto escrito direto numa tela, um `aria-label`, um título de aba): nenhuma palavra do site em português aparece com a língua em inglês. Teste na Task 8.
2. **Cache servindo a língua errada** no build de produção: dois pedidos seguidos à mesma página, um do Brasil e um dos Estados Unidos, recebem cada um a sua língua. Teste na Task 8.
3. **Trocar a língua com uma faixa tocando:** o player continua tocando e a página não volta ao início. Teste na Task 3.
4. **Inglês mais comprido ou mais curto quebrando a composição:** títulos das cenas e da abertura em no máximo duas linhas, botões sem quebrar, nada passando da largura da tela, nas cinco larguras. Teste na Task 4.
5. **Cabeçalhos estranhos ou ausentes:** cookie com valor inválido, país em minúsculas, `Accept-Language` vazio ou com pesos (`en;q=0.8, pt-BR`), nenhum cabeçalho. A escolha segue a regra. Teste na Task 1.

---

### Task 1: A regra da língua

**Files:**
- Create: `src/lib/i18n/locale.ts`
- Test: `tests/unit/locale.test.ts`

**Interfaces:**
- Produces: `type Locale = "pt" | "en"` · `LOCALES: readonly Locale[]` · `LANG_COOKIE = "lang"` · `PT_COUNTRIES: readonly string[]` · `isLocale(v: unknown): v is Locale` · `resolveLocale(input: { cookie?: string | null; country?: string | null; acceptLanguage?: string | null }): Locale` · `localeFromRequest(req: Request): Locale` (lê `Cookie`, `x-vercel-ip-country` e `Accept-Language` do pedido) · `htmlLang(locale: Locale): "pt-BR" | "en"`

- [ ] **Step 1: Escrever os testes**

```ts
test.each([
  [{ cookie: "en", country: "BR" }, "en"],            // escolha guardada vence o IP
  [{ cookie: "pt", country: "US" }, "pt"],
  [{ cookie: "fr", country: "US" }, "en"],            // cookie inválido é ignorado
  ...["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"].map((c) => [{ country: c }, "pt"]),
  [{ country: "br" }, "pt"],                          // país em minúsculas
  [{ country: "US" }, "en"], [{ country: "AR" }, "en"],
  [{ acceptLanguage: "pt-BR,pt;q=0.9,en;q=0.8" }, "pt"],
  [{ acceptLanguage: "en-US,en;q=0.9" }, "en"],
  [{ acceptLanguage: "es-ES,es;q=0.9" }, "en"],
  [{ acceptLanguage: "" }, "pt"], [{}, "pt"],
])("resolveLocale(%j) = %s", (input, expected) => expect(resolveLocale(input)).toBe(expected));

test("país vence o navegador", () => expect(resolveLocale({ country: "US", acceptLanguage: "pt-BR" })).toBe("en"));
test("localeFromRequest lê cookie e cabeçalhos", () => {
  const req = new Request("http://x/", { headers: { cookie: "a=1; lang=en", "x-vercel-ip-country": "BR" } });
  expect(localeFromRequest(req)).toBe("en");
  expect(localeFromRequest(new Request("http://x/", { headers: { "x-vercel-ip-country": "US" } }))).toBe("en");
  expect(localeFromRequest(new Request("http://x/"))).toBe("pt");
});
test("htmlLang", () => expect([htmlLang("pt"), htmlLang("en")]).toEqual(["pt-BR", "en"]));
```

- [ ] **Step 2: Rodar e ver falhar** — `npm run test:unit -- locale` → FAIL (módulo não existe).
- [ ] **Step 3: Implementar `src/lib/i18n/locale.ts`.** A "primeira língua" do `Accept-Language` é a primeira entrada da lista, na ordem escrita (sem reordenar por peso).
- [ ] **Step 4: Rodar e ver passar** — `npm run test:unit -- locale` → PASS.
- [ ] **Step 5: Commit** — `feat(idioma): regra de escolha da língua`.

### Task 2: Dicionários, provedor e formatação

**Files:**
- Create: `src/lib/i18n/pt/index.ts`, `src/lib/i18n/en/index.ts` (cada um junta as áreas; nesta task só `common`), `src/lib/i18n/dictionary.ts`, `src/lib/i18n/fill.ts`, `src/lib/i18n/server.ts`, `src/components/i18n/LocaleProvider.tsx`
- Modify: `src/app/layout.tsx` (`<html lang>`, provedor, `generateMetadata`), `src/lib/format.ts` (`formatBytes(n, locale)`), `playwright.config.ts` (`locale: "pt-BR"`)
- Test: `tests/unit/dictionary.test.ts`, `tests/unit/format.test.ts`, `tests/e2e/language.spec.ts` (novo)

**Interfaces:**
- Consumes: `Locale`, `resolveLocale`, `LANG_COOKIE`, `htmlLang` (Task 1)
- Produces:
  - `type Dictionary = typeof pt` (o português é a referência; `en: Dictionary`) · `getDictionary(locale: Locale): Dictionary`
  - `fill(template: string, vars: Record<string, string | number>): string` · `count(forms: { one: string; other: string }, n: number): string` (`other` recebe `{n}`)
  - `getLocale(): Promise<Locale>` e `getT(): Promise<Dictionary>` em `src/lib/i18n/server.ts` (`cookies()` + `headers()`, `import "server-only"`)
  - `LocaleProvider({ locale, t, children })`, `useLocale(): Locale`, `useT(): Dictionary` (cliente)
  - `common.meta.{ title, description }`, `common.errors.{ offline, generic }`, `common.language.{ label, pt, en, ptFull, enFull }` (`label`: "Idioma" / "Language")
  - `formatBytes(n: number, locale: Locale): string` (separador decimal da língua: `1,5 GB` / `1.5 GB`)

- [ ] **Step 1: Escrever os testes**

```ts
// tests/unit/dictionary.test.ts — percorre os dois dicionários em paralelo
test("as duas línguas têm as mesmas chaves, na mesma forma", () => expect(shape(getDictionary("en"))).toEqual(shape(getDictionary("pt"))));
test("nenhum texto vazio", () => { for (const l of LOCALES) for (const s of strings(getDictionary(l))) expect(s.trim()).not.toBe(""); });
test("os dicionários são só dados", () => { for (const l of LOCALES) expect(JSON.parse(JSON.stringify(getDictionary(l)))).toEqual(getDictionary(l)); });
test("fill e count", () => {
  expect(fill("Seu espaço acabou ({limit}).", { limit: "2 GB" })).toBe("Seu espaço acabou (2 GB).");
  expect([count({ one: "1 faixa", other: "{n} faixas" }, 1), count({ one: "1 faixa", other: "{n} faixas" }, 4)]).toEqual(["1 faixa", "4 faixas"]);
});
// tests/unit/format.test.ts
test("formatBytes na língua", () => expect([formatBytes(1.5 * 1024 ** 3, "pt"), formatBytes(1.5 * 1024 ** 3, "en")]).toEqual(["1,5 GB", "1.5 GB"]));
```

```ts
// tests/e2e/language.spec.ts
test("visita do Brasil: html em pt-BR e título em português", async ({ browser }) => {
  const page = await (await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "BR" } })).newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
});
test("visita dos Estados Unidos: html em en", async ({ browser }) => {
  const page = await (await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "US" } })).newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle("MyDemos");
  expect(await page.locator('meta[name="description"]').getAttribute("content")).toBe(getDictionary("en").common.meta.description);
});
```

- [ ] **Step 2: Rodar e ver falhar** — unit e `npx playwright test language` → FAIL.
- [ ] **Step 3: Implementar.** Descrição em inglês: "Keep your demos, organize them into albums, listen on your phone and send a link to whoever needs to hear them." O layout raiz lê `getLocale()`/`getT()`, põe `lang={htmlLang(locale)}` e envolve o `body` com `<LocaleProvider locale t>`. Os chamadores atuais de `formatBytes` passam `"pt"` por enquanto (as tasks das telas trocam pela língua da vez).
- [ ] **Step 4: Rodar e ver passar** — unit, `language.spec.ts` e o resto da suíte e2e → PASS (o português continua o padrão).
- [ ] **Step 5: Commit** — `feat(idioma): dicionários e língua da página`.

### Task 3: O seletor "PT / EN"

**Files:**
- Create: `src/app/actions/language.ts` (`"use server"`), `src/components/i18n/LanguageSwitch.tsx`
- Modify: `src/components/landing/Hero.tsx` (no `nav`, antes de Entrar), `src/app/entrar/page.tsx` (topo), `src/app/s/[token]/SharedView.tsx` (topo, junto do logo), `src/app/(app)/conta/page.tsx` (linha "Idioma")
- Test: `tests/e2e/language.spec.ts`

**Interfaces:**
- Consumes: `isLocale`, `LANG_COOKIE` (Task 1); `useLocale`, `useT` (Task 2)
- Produces: `setLanguage(locale: Locale): Promise<void>` (server action: valida com `isLocale`, grava o cookie com as opções da Global Constraints) · `LanguageSwitch({ className? })`: dois botões `PT`/`EN`, `aria-current="true"` no da vez, `aria-label` com `ptFull`/`enFull`; ao clicar, `await setLanguage(l)` e `router.refresh()`

- [ ] **Step 1: Escrever os testes**

```ts
test("o seletor troca a língua na mesma página, e a troca vence o IP depois de recarregar", async ({ browser }) => {
  const page = await (await browser.newContext({ extraHTTPHeaders: { "x-vercel-ip-country": "BR" } })).newPage();
  await page.goto("/entrar");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/\/entrar$/);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("button", { name: "English" })).toHaveAttribute("aria-current", "true");
});

test("trocar a língua na Conta não para o player", async ({ page }) => {
  test.setTimeout(120_000);
  // login, envia long.wav, toca, vai para /conta, clica "English", espera html lang="en": o áudio continua tocando
});

test("teclado: Tab chega ao seletor e Enter troca", async ({ page }) => { /* foco visível (outline) no botão */ });
```

- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test language` → FAIL (botão não existe).
- [ ] **Step 3: Implementar** a action, o seletor e as quatro posições. No topo da página inicial ele não pode empurrar "Começar grátis" para outra linha em 360px (no celular, o seletor fica antes de Entrar e Entrar some abaixo de 360px como hoje).
- [ ] **Step 4: Rodar e ver passar** — `language.spec.ts` e `landing.spec.ts` → PASS.
- [ ] **Step 5: Commit** — `feat(idioma): seletor PT / EN`.

### Task 4: A página inicial em inglês

**Files:**
- Create: `src/lib/i18n/pt/landing.ts`, `src/lib/i18n/en/landing.ts`
- Delete: `src/components/landing/copy.ts` (o conteúdo vira `pt/landing.ts`)
- Modify: `src/components/landing/{Hero,HeroRecorder,Covers,Features,Closing,Fragments}.tsx`, `src/components/landing/sections/{LibraryScene,StepsScene,LinkScene}.tsx`, `src/components/brand/Recorder.tsx` (rótulo padrão vem de quem chama), `tests/e2e/scenes.spec.ts` (importa do dicionário)
- Test: `tests/e2e/landing-en.spec.ts` (novo)

**Interfaces:**
- Consumes: `useT().landing` nos componentes de cliente; `getT()` nos de servidor (Task 2)
- Produces: `Dictionary["landing"]` com a forma de hoje do `LANDING` (hero, library, steps, covers, link, features, closing, footer), mais `landing.recorderLabel` ("Gravador MyDemos" / "MyDemos recorder")

- [ ] **Step 1: Escrever os testes**

```ts
test.use({ extraHTTPHeaders: { "x-vercel-ip-country": "US" } });
const en = getDictionary("en").landing;

test("visita dos Estados Unidos vê a página inicial em inglês", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(new RegExp(en.hero.title[0], "i"));
  for (const name of [en.library.title[0], en.steps.title, en.covers.title[0], en.link.title, en.features.title[0], en.closing.title[0]])
    await expect(page.getByRole("heading", { name: new RegExp(name, "i") }).first()).toBeAttached();
  await expect(page.getByRole("link", { name: "Start free" }).first()).toHaveAttribute("href", "/entrar");
});

for (const width of [360, 390, 768, 1440, 1920])
  test(`títulos em inglês em no máximo duas linhas em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    // conta as linhas de cada h1, h2 e h3 pelas caixas de texto (Range.getClientRects agrupadas por topo) → ≤ 2
    await expectNoHorizontalScroll(page);
  });

test("sem JavaScript, a página inicial em inglês mostra todas as seções", async ({ browser }) => { /* como o teste em português, com os títulos de `en` */ });
```

- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test landing-en` → FAIL (página em português).
- [ ] **Step 3: Implementar.** Textos em inglês escritos para o leitor de lá (não palavra por palavra), seguindo o glossário. Exemplos: título da abertura "Keep and send / your demos"; capas de exemplo "First EP", "Summer 2026", "Open rehearsal", "Bedroom tape" com as mesmas sementes (27, 142, 44); "Outra arte" → "New artwork". Se um título passar de duas linhas, reescrever o texto (não mudar o tamanho da letra).
- [ ] **Step 4: Rodar e ver passar** — `landing-en.spec.ts`, `landing.spec.ts`, `scenes.spec.ts` → PASS.
- [ ] **Step 5: Commit** — `feat(idioma): página inicial em inglês`.

### Task 5: Login e telas do app em inglês

**Files:**
- Create: `src/lib/i18n/pt/app.ts`, `src/lib/i18n/en/app.ts`
- Modify: `src/app/entrar/{page,LoginForm}.tsx`, `src/app/(app)/layout.tsx`, `src/components/nav/{Sidebar,TopBar,BottomNav}.tsx`, `src/app/(app)/{biblioteca,projetos,conta}/page.tsx`, `src/app/(app)/projetos/[id]/page.tsx`, `src/components/tracks/{TrackList,TrackRow,TrackMenu}.tsx`, `src/components/tracks/useTracks.ts`, `src/components/share/ShareDialog.tsx`, `src/components/StorageBar.tsx`, `src/components/upload/UploadButton.tsx`, `src/components/upload/useUploader.ts`, `src/components/player/{PlayerProvider,MiniPlayer}.tsx`, `src/components/ui/{Modal,Toast}.tsx` (rótulos como "Fechar"), `src/app/enviar/page.tsx`, `src/lib/client/api.ts` (`errorMessage(error, t)` usa `t.common.errors` para `offline` e para o genérico)
- Test: `tests/e2e/app-en.spec.ts` (novo)

**Interfaces:**
- Consumes: `useT`, `useLocale`, `count`, `fill`, `formatBytes(n, locale)` (Task 2); o seletor (Task 3)
- Produces: `Dictionary["app"]`; `errorMessage(error: unknown, t: Dictionary): string`

- [ ] **Step 1: Escrever o teste**

```ts
test.use({ extraHTTPHeaders: { "x-vercel-ip-country": "US" } });
test("login e app em inglês: biblioteca, projeto, compartilhar e conta", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/entrar");
  await expect(page.getByRole("button", { name: "Get sign-in link" })).toBeVisible();
  // login (helper aceita os rótulos das duas línguas), envia tone.wav, confere:
  // nav "Library" "Projects" "Account"; botão "+ Upload"; "New project" → "Create"; "New artwork";
  // "Share project" abre o diálogo com "Allow download" e "Link active"; a Conta mostra "Language" e "Sign out";
  // a barra de espaço diz "… of 2 GB"; a linha da faixa diz "0:03".
});
```

- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test app-en` → FAIL.
- [ ] **Step 3: Implementar.** Mover cada texto de tela para `app.ts`; contagens com `count` ("1 track"/"{n} tracks", "1 album"/"{n} albums"); `tests/helpers/e2e-login.ts` passa a aceitar o botão nas duas línguas.
- [ ] **Step 4: Rodar e ver passar** — `app-en.spec.ts` e a suíte e2e inteira → PASS.
- [ ] **Step 5: Commit** — `feat(idioma): login e telas do app em inglês`.

### Task 6: Mensagens do servidor na língua de quem pediu

**Files:**
- Create: `src/lib/i18n/pt/api.ts`, `src/lib/i18n/en/api.ts`
- Delete: `src/lib/messages.ts` (os textos vão para `api.ts`, `app.ts` e `share.ts`; os que as telas usam passam pelo dicionário)
- Modify: as 26 chamadas de `apiError` em `src/app/api/**` e `src/lib/**`, e os que importam `MESSAGES`
- Test: `tests/integration/i18n.test.ts` (novo)

**Interfaces:**
- Consumes: `localeFromRequest` (Task 1), `getDictionary`, `fill` (Task 2)
- Produces: `Dictionary["api"]` com uma chave por mensagem de hoje (por exemplo `api.createProjectFailed`, `api.invalidName`, `api.quotaExceeded` com `{limit}`); cada rota faz `const t = getDictionary(localeFromRequest(req)).api`

- [ ] **Step 1: Escrever os testes**

```ts
test("mensagem de erro em inglês para quem pede dos Estados Unidos", async () => {
  const u = await createTestUser();
  const res = await createProject(authed("/api/projects", u.accessToken, { method: "POST", body: JSON.stringify({ name: "" }), headers: { "x-vercel-ip-country": "US" } }));
  expect((await res.json()).error).toEqual({ code: "invalid_name", message: getDictionary("en").api.invalidName });
});
test("sem cabeçalho, a mensagem é a de hoje, em português", async () => { /* mesmo pedido sem cabeçalho → "O nome precisa ter de 1 a 100 caracteres." */ });
test("cota com o limite formatado na língua", async () => { /* quota_exceeded em en contém "2 GB" e o texto de en */ });
```

- [ ] **Step 2: Rodar e ver falhar** — `npm run test:int -- i18n` → FAIL.
- [ ] **Step 3: Implementar.** Os textos em português ficam exatamente como hoje (os testes de integração existentes comparam alguns).
- [ ] **Step 4: Rodar e ver passar** — `npm run test:int` (suíte inteira) e `npm run test:unit` → PASS.
- [ ] **Step 5: Commit** — `feat(idioma): mensagens do servidor nas duas línguas`.

### Task 7: Link compartilhado, páginas legais, imagem de compartilhamento e manifesto

**Files:**
- Create: `src/lib/i18n/pt/share.ts`, `src/lib/i18n/en/share.ts`, `src/lib/i18n/pt/legal.ts`, `src/lib/i18n/en/legal.ts`
- Modify: `src/app/s/[token]/{page,SharedView,not-found}.tsx`, `src/app/privacidade/page.tsx`, `src/app/termos/page.tsx`, `src/app/opengraph-image.tsx`, `src/app/manifest.ts`
- Test: `tests/e2e/share-en.spec.ts` (novo), `tests/e2e/pwa.spec.ts`

**Interfaces:**
- Consumes: `getT`, `getLocale` (Task 2); `LanguageSwitch` (Task 3)
- Produces: `Dictionary["share"]`, `Dictionary["legal"]` (Privacidade e Termos com as mesmas seções; `legal.ptPrevails` só tem texto real em inglês: "If the two versions differ, the Portuguese version prevails." — em português, "")

- [ ] **Step 1: Escrever os testes**

```ts
test("o link compartilhado abre na língua de quem recebe", async ({ page, browser }) => {
  test.setTimeout(120_000);
  // dono no Brasil cria projeto, envia tone.wav, compartilha; quem recebe dos EUA vê "Play all" e o resumo em inglês;
  // quem recebe do Brasil vê "Tocar tudo"
});
test("link desligado em inglês", async () => { /* "This link is no longer available" */ });
test("Privacy e Terms em inglês, com a nota de que o português prevalece", async ({ browser }) => { /* US → /privacidade h1 "Privacy", nota visível; BR → sem a nota */ });
test("manifesto na língua de quem pede", async ({ request }) => { /* GET /manifest.webmanifest com US → description em inglês; lang "en" */ });
```

- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test share-en pwa` → FAIL.
- [ ] **Step 3: Implementar.** A nota de `legal.ptPrevails` só aparece quando o texto não é vazio. A imagem de compartilhamento e o manifesto leem `getLocale()`.
- [ ] **Step 4: Rodar e ver passar** — `share-en.spec.ts`, `share.spec.ts`, `pwa.spec.ts` → PASS.
- [ ] **Step 5: Commit** — `feat(idioma): link, páginas legais e manifesto em inglês`.

### Task 8: Portão final

**Files:**
- Test: `tests/e2e/language.spec.ts`

- [ ] **Step 1: Escrever os testes**

```ts
// Nenhum texto do site em português com a língua em inglês (conta de teste com nomes neutros: "Fila", "tone").
test("nada em português na versão em inglês", async ({ page }) => {
  test.setTimeout(150_000);
  // US; percorre /, /entrar, /biblioteca, /projetos, /projetos/<id>, /conta, /s/<token>, /privacidade, /termos;
  // em cada uma: document.body.innerText, os aria-label e o <title> não têm /\b(você|não|seu|sua|faixas?|projetos?|entrar|enviar|baixar|compartilhar)\b|ção\b|ções\b/i
});
test("duas visitas seguidas, uma do Brasil e uma dos EUA, recebem cada uma a sua língua", async ({ browser }) => {
  // no build de produção (porta 3100, `PLAYWRIGHT_BASE_URL`): BR → lang pt-BR; US → lang en; BR de novo → pt-BR
});
```

- [ ] **Step 2: Rodar e ver falhar** — esperado FAIL se sobrou texto; corrigir cada achado movendo o texto para o dicionário.
- [ ] **Step 3: Rodar a verificação inteira** — `npx eslint .` · `npx tsc --noEmit -p .` · unit · integração · e2e completo · `npm run build`; build de produção na porta 3100; o teste BR/US contra ela; `inspect.mjs` na página inicial em inglês e `--app` em `/biblioteca`, `/projetos/<id>`, `/conta` e `/s/<token>` em inglês (proxy com sessão de teste e cookie `lang=en`) → 0 FAIL, cada WARN com defesa no ledger.
- [ ] **Step 4: Fotos** — página inicial, login, biblioteca e link compartilhado em inglês, em 1440 e 390, para o usuário.
- [ ] **Step 5: Commit** — `test(idioma): portão final do site em inglês`.
- [ ] **Step 6: Entrega** — `git push -u origin feat/mydemos-ingles`; pegar o endereço de prévia da Vercel deste branch e mandar ao usuário (sem mudança de banco nem de variáveis).
