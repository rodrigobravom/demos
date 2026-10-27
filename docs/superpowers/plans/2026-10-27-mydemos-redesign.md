# MyDemos — redesign completo: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a identidade do app para MyDemos (gravador desenhado, Unbounded + Onest, grafite) em todas as telas e refazer a página inicial com três cenas de rolagem, sem mudar o que o app faz.

**Architecture:** Tokens novos em `globals.css` e fontes por `next/font/google`. Um componente SVG do gravador (`brand/Recorder.tsx`) alimenta a página inicial, os ícones e a imagem Open Graph. As cenas usam um porte em TypeScript do palco da taste skill (`landing/scenes/stage.ts`) com GSAP + ScrollTrigger, só na página inicial. O HTML do servidor já é a composição final de cada cena, e o script só a anima.

**Tech Stack:** Next.js 16.4.3 (App Router), React 19.3.1, Tailwind 4.3.3, GSAP 3.15.0 (ScrollTrigger incluído), Vitest 5, Playwright 1.64.1, taste skill (`.claude/skills/design-taste-frontend`).

**Spec:** `docs/superpowers/specs/2026-10-27-mydemos-redesign-design.md` (imagens aprovadas em `docs/superpowers/specs/assets/2026-10-27-mydemos/`).

## Global Constraints

- Branch `feat/mydemos-redesign`; nada vai para a `main` sem aprovação do usuário na prévia da Vercel.
- Antes de mexer em fontes, metadados, ícones ou Open Graph: ler `node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md`, `.../04-functions/image-response.md` e `.../03-file-conventions/01-metadata/opengraph-image.md` (regra do `AGENTS.md`).
- Nome: "MyDemos" no texto, "MYDEMOS" no logo (Unbounded 800, maiúsculas, tracking -0.03em).
- Fontes: Unbounded 800 (títulos, logo, iniciais das capas, números grandes); Onest 400/500 (todo o resto). Nada abaixo de 13px.
- Cinco passos de tamanho: `small` 13–14px · `body` 17–19px · `lead` 20–26px · `head` 32–64px · `display` (vw). Título de tela do app: 22–28px.
- Cores (tokens): ground `#141414` · surface `#1d1d1c` · raised `#262625` · text `#e9e5dd` · muted `#a39e95` · putty `#d9d4cb` · accent `#f2b33d` (só dados) · rec `#e5484d` (só a luz REC) · negative `#f07a8e`. `themeColor` `#141414`.
- Um formato de botão: retângulo de cantos 12px. Principal `putty`/`ground`; secundário `raised`; perigo `raised` + `negative`. Ao apertar: `translateY(1px) scale(0.98)`.
- Metadados separados por espaço, nunca por "·". Sem rótulo acima de título, monospace, 01/02/03 decorativo, gradiente, sombra em repouso, linha fina decorativa ou violeta (regras da taste skill).
- Títulos em no máximo duas linhas em 1440, 768 e 390.
- Sem mudança de API, banco, variáveis de ambiente ou comportamento. As mensagens de `src/lib/messages.ts` não mudam.
- GSAP fixado em `3.15.0` e importado só por arquivos em `src/components/landing/scenes/`.
- `prefers-reduced-motion`, sem script e falha de script: composições finais completas.
- Comandos de verificação: `npx eslint .` · `npx tsc --noEmit -p .` · `npm run test:unit` · `npm run test:int` · `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e` · `npm run build`. Serviços locais via `./scripts/dev-services.sh`.
- Inspetor da taste skill, com Chrome como root: `CHROME_PATH=<wrapper com --no-sandbox>`. Página: `node .claude/skills/design-taste-frontend/scripts/inspect.mjs <url> --out .taste-skill/v2-hero/inspect` rodado a partir de `.taste-skill/v2-hero` (onde está o `direction.json` desta direção). App: o mesmo com `--app`.

## Review Focus

1. **Nome de álbum ou faixa de 40 caracteres** na capa, na tela do gravador, no player e nas linhas: o texto é cortado com reticências e não há rolagem horizontal. Testes nas Tasks 3 e 6.
2. **Notebook baixo (1280×720) e tela larga (1920×1080):** o h1 e "Começar grátis" aparecem inteiros na primeira tela. Teste na Task 6.
3. **Teclado nas cenas:** Tab chega aos botões das etapas, Enter rola até a etapa e o foco fica visível. Nada prende o foco. Teste na Task 9.
4. **Sem JavaScript:** a página inicial mostra todas as seções e os títulos das três cenas. Teste na Task 6.
5. **Redimensionar no meio de uma cena** (1440 → 390): o plano muda para o do celular, sem rolagem horizontal, e a cena 2 vira as etapas empilhadas. Teste na Task 9.

---

### Task 1: Base visual — tokens, fontes, gravador e logo

**Files:**
- Modify: `src/app/globals.css` (tokens, `.btn-press`, remoção de `--font-inter`)
- Modify: `src/app/layout.tsx` (Unbounded + Onest, metadados MyDemos, `themeColor`)
- Create: `src/components/brand/Recorder.tsx`
- Modify: `src/components/Mark.tsx` (gravador pequeno e MYDEMOS)
- Modify: `src/components/AlbumCover.tsx` (iniciais em Unbounded)
- Test: `tests/e2e/brand.spec.ts` (novo)

**Interfaces:**
- Produces:
  - Tokens Tailwind: `bg-ground bg-surface bg-raised bg-putty text-text text-muted text-accent text-negative`, `--color-rec`; famílias `font-display` (Unbounded) e `font-sans` (Onest).
  - `type RecorderScreen = { top: string; title: string; progress: number /* 0–1 */; left?: string; right?: string }`
  - `type RecorderKey = "rec" | "play" | "stop" | "share"`
  - `Recorder(props: { screen: RecorderScreen; lit?: RecorderKey | null; spin?: boolean; className?: string; label?: string }): JSX.Element`: SVG 600×900 com o desenho de `assets/2026-10-27-mydemos/caminho-a.png`; `role="img"`, `aria-label` = `label ?? "Gravador MyDemos"`; tela e botões com `data-part="screen" | "reel" | "key-<nome>" | "rec-light"` para as cenas animarem; `spin` põe a classe `.reel-spin` nos carretéis.
  - `Mark({ size?: number })`: ícone do gravador (viewBox 88, sem ponto REC abaixo de 40px). `Wordmark({ size?: number })`: Mark + "MYDEMOS" em `font-display`.
  - Classes CSS: `.btn-press` (feedback de tecla), `.reel-spin` (rotação contínua de 6s, parada sob movimento reduzido).

- [ ] **Step 1: Escrever o teste que falha** `tests/e2e/brand.spec.ts`
```ts
test("marca MyDemos: título, fontes e fundo grafite", async ({ page }) => {
  await page.goto("/entrar");
  await expect(page).toHaveTitle(/MyDemos/);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(20, 20, 20)");
  const fonts = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family).join(","); });
  expect(fonts).toMatch(/Unbounded/);
  expect(fonts).toMatch(/Onest/);
  await expect(page.getByText("MYDEMOS").first()).toBeVisible();
});
```
- [ ] **Step 2: Rodar e ver falhar** — `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/brand.spec.ts` → FAIL (título "Demos", fundo `rgb(0, 0, 0)`).
- [ ] **Step 3: Implementar** os tokens da Global Constraints em `@theme`. Em `layout.tsx`: `Unbounded({ weight: "800", subsets: ["latin"], variable: "--font-unbounded", display: "swap" })` e `Onest({ weight: ["400","500"], subsets: ["latin"], variable: "--font-onest", display: "swap" })`. Metadados: `title: "MyDemos"`, `appleWebApp.title: "MyDemos"`, `description: "Guarde suas demos, organize em álbuns, ouça no celular e mande um link para quem precisa ouvir."`. Depois o `Recorder`, o `Mark`/`Wordmark` e as iniciais das capas.
- [ ] **Step 4: Rodar e ver passar** — o mesmo comando → PASS. Depois `npm run test:unit` (o `cover.test.ts` continua verde).
- [ ] **Step 5: Crítica só do gravador** — renderizar o `Recorder` grande em 1512×982 (página de teste temporária fora do repo, como em `scratchpad/mock`) e conferir com `references/critique.md` §1, passes 1, 7, 8 e 13. Corrigir proporção, cantos e contraste antes de seguir; registrar o resultado no ledger.
- [ ] **Step 6: Commit** — `git commit -m "feat(marca): tokens grafite, Unbounded + Onest e o gravador MyDemos"`

### Task 2: Nome MyDemos em tudo, ícones e imagem de compartilhamento

**Files:**
- Modify: `src/app/manifest.ts`, `src/app/s/[token]/page.tsx` (metadados), `src/app/s/[token]/not-found.tsx`, `src/app/entrar/page.tsx`, `src/app/privacidade/page.tsx`, `src/app/termos/page.tsx`, `src/components/LegalPage.tsx`, `src/components/nav/TopBar.tsx`, `src/components/player/PlayerProvider.tsx` (`artist: "MyDemos"`), `public/sw.js` (comentário), `README.md`
- Modify: `src/components/AppIcon.tsx` (gravador no lugar do "D" roxo), `src/app/apple-icon.tsx`, `src/app/icons/[size]/route.tsx`, `src/app/opengraph-image.tsx`
- Create: `src/assets/fonts/Unbounded-ExtraBold.ttf` (Google Fonts, OFL) para o `ImageResponse`
- Test: `tests/e2e/pwa.spec.ts`, `tests/e2e/share.spec.ts`, `tests/e2e/brand.spec.ts`

**Interfaces:**
- Consumes: `Mark`, tokens (Task 1).
- Produces: manifest `{ name: "MyDemos", short_name: "MyDemos", theme_color: "#141414", background_color: "#141414" }`; descrição do link compartilhado: `"Demo compartilhada no MyDemos"`; título do link: `` `${title} — MyDemos` ``.

- [ ] **Step 1: Testes que falham**
  - `pwa.spec.ts`: `expect(manifest).toMatchObject({ name: "MyDemos", short_name: "MyDemos", display: "standalone", start_url: "/biblioteca", theme_color: "#141414" })`.
  - `share.spec.ts` (no teste de faixa compartilhada, depois de abrir o link sem login): `await expect(anon).toHaveTitle("tone — MyDemos")` e `expect(html).toContain('content="Demo compartilhada no MyDemos"')`.
  - `brand.spec.ts`: `test("ícones e imagem de compartilhamento respondem como PNG")` — `GET /icons/192`, `/icons/512`, `/apple-icon` e `/opengraph-image` → status 200 e `content-type` `image/png`.
- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test tests/e2e/pwa.spec.ts tests/e2e/share.spec.ts tests/e2e/brand.spec.ts` → FAIL no nome.
- [ ] **Step 3: Implementar** a troca de "Demos" por "MyDemos" nos textos de marca. "demos" com d minúsculo, no sentido de gravações, não muda (ex.: "Suas demos"). `grep -rn "Demos" src public README.md` deve sobrar só em "MyDemos". `AppIcon` desenha o ícone do gravador em `#d9d4cb` sobre `#141414`. A imagem Open Graph (1200×630) tem fundo grafite, o gravador à direita cortado pela borda e "MYDEMOS" em Unbounded carregada de `src/assets/fonts/Unbounded-ExtraBold.ttf` via `readFile`.
- [ ] **Step 4: Rodar e ver passar** — os mesmos testes → PASS; `npm run build` sem erro.
- [ ] **Step 5: Commit** — `git commit -m "feat(marca): nome MyDemos, ícones do gravador e imagem de compartilhamento"`

### Task 3: Telas do app na nova linguagem

**Files:**
- Modify: `src/components/ui/Modal.tsx` (`buttonStyles`: retângulo 12px + `.btn-press`; `input` cantos 12px), `src/components/nav/Sidebar.tsx`, `src/components/nav/BottomNav.tsx`, `src/components/nav/TopBar.tsx`, `src/components/StorageBar.tsx` (barra 6px âmbar, texto `small`)
- Modify: `src/components/tracks/TrackRow.tsx` (capa de 40px do projeto quando `projectName`; meta separada por espaço), `src/components/tracks/TrackList.tsx`
- Modify: `src/app/(app)/biblioteca/page.tsx`, `src/app/(app)/projetos/page.tsx`, `src/app/(app)/projetos/[id]/page.tsx`, `src/app/(app)/conta/page.tsx`, `src/app/enviar/page.tsx`, `src/components/share/ShareDialog.tsx`, `src/components/ui/Toast.tsx` (títulos de tela em `font-display`, 22–28px)
- Test: `tests/e2e/library.spec.ts`, `tests/e2e/app-look.spec.ts` (novo)

**Interfaces:**
- Consumes: `AlbumCover({ name, className, showName })`, `Mark`, `Wordmark`, tokens.
- Produces: `TrackRow` mostra `<AlbumCover name={projectName} showName={false} className="w-10" />` quando `projectName` existe, e um quadrado `bg-raised` de 40px quando não existe (só na biblioteca, `number === undefined`).

- [ ] **Step 1: Testes que falham**
  - `library.spec.ts`, depois de mover a faixa para "Álbum 1" e voltar à biblioteca: `await expect(page.getByRole("listitem").filter({ hasText: "Música nova 🎤" }).getByRole("img", { name: "Capa de Álbum 1" })).toBeVisible()`.
  - `app-look.spec.ts`: `test("botão principal retangular e título de tela na Unbounded")` — em `/biblioteca` logado, o botão "+ Enviar" tem `border-radius` `12px`, e `getComputedStyle(h1).fontFamily` contém `Unbounded`.
  - `app-look.spec.ts`: `test("nome de projeto com 40 caracteres não cria rolagem horizontal")` — cria o projeto `"A".repeat(40)` (via UI "Novo projeto"), abre `/projetos` e `/projetos/[id]` em 375px e roda `expectNoHorizontalScroll(page)`.
- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test tests/e2e/library.spec.ts tests/e2e/app-look.spec.ts` → FAIL (sem capa na linha, botão com 999px).
- [ ] **Step 3: Implementar** conforme a spec §5 e `assets/parte3-telas.png`. Botões e campos com cantos de 12px; listas em painéis `surface` com cantos de 16px; títulos de tela em `font-display` maiúsculo, 22–28px.
- [ ] **Step 4: Rodar e ver passar** — o mesmo comando → PASS; depois a suíte E2E inteira.
- [ ] **Step 5: Commit** — `git commit -m "feat(app): telas, listas e botões na linguagem MyDemos"`

### Task 4: Player com cara de gravador

**Files:**
- Modify: `src/components/player/MiniPlayer.tsx`, `src/components/player/PlayerProvider.tsx` (`PlayableTrack.subtitle?: string`), `src/components/player/playable.ts` (`ownerPlayable(track, subtitle?)`), `src/components/tracks/TrackList.tsx` e `src/app/s/[token]/SharedView.tsx` (passam o nome do projeto como `subtitle`)
- Test: `tests/e2e/player.spec.ts`, `tests/unit/playable.test.ts` (novo)

**Interfaces:**
- Consumes: tokens, `Recorder` não é usado aqui (o player é a "faixa" cor de massa, não o desenho).
- Produces: `ownerPlayable(track: TrackDTO, subtitle?: string): PlayableTrack` com `subtitle` repassado; o `MiniPlayer` mostra `subtitle` acima do título na "tela" grafite, com os rótulos atuais ("Anterior", "Tocar"/"Pausar", "Próxima", "Posição") mantidos.

- [ ] **Step 1: Testes que falham**
  - `playable.test.ts`: `test("ownerPlayable repassa o nome do projeto como subtitle")` → `expect(ownerPlayable(track, "Primeiro EP").subtitle).toBe("Primeiro EP")` e `expect(ownerPlayable(track).subtitle).toBeUndefined()`.
  - `player.spec.ts` (no teste que toca uma faixa): `const player = page.getByRole("region", { name: "Player" }); await expect(player).toHaveCSS("background-color", "rgb(217, 212, 203)"); await expect(player.getByRole("button", { name: "Pausar" })).toHaveCSS("background-color", "rgb(242, 179, 61)")`.
- [ ] **Step 2: Rodar e ver falhar** — `npm run test:unit -- playable` e `npx playwright test tests/e2e/player.spec.ts` → FAIL.
- [ ] **Step 3: Implementar** a faixa `bg-putty` com cantos de 18px. Dentro: a tela `bg-ground` (subtitle `small` `text-muted`, título `body` 500 truncado, barra âmbar de 4px com o `input type=range` transparente por cima, como hoje). Botões redondos `bg-ground` de 44px; o de tocar fica `bg-accent text-ground` quando toca.
- [ ] **Step 4: Rodar e ver passar** — os mesmos comandos → PASS.
- [ ] **Step 5: Commit** — `git commit -m "feat(player): faixa com cara de gravador e nome do projeto na tela"`

### Task 5: Link compartilhado, indisponível, entrar e páginas legais

**Files:**
- Modify: `src/app/s/[token]/SharedView.tsx`, `src/app/s/[token]/not-found.tsx`, `src/app/entrar/page.tsx`, `src/app/entrar/LoginForm.tsx`, `src/components/LegalPage.tsx`, `src/components/LegalFooter.tsx`
- Test: `tests/e2e/share.spec.ts`, `tests/e2e/login.spec.ts`

**Interfaces:**
- Consumes: `AlbumCover`, `Mark`, `Wordmark`, `buttonStyles` (Task 3).
- Produces: textos: `"Entrar no / MyDemos"` (h1 em duas linhas), resumo do link `"… compartilhado pelo MyDemos."` (já existe, só muda o nome), rodapé `"Conhecer o MyDemos"`.

- [ ] **Step 1: Testes que falham**
  - `login.spec.ts`: `await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Entrar no\s*MyDemos/)`.
  - `share.spec.ts` (projeto compartilhado): `await expect(anon.getByText(/compartilhado pelo MyDemos/)).toBeVisible()` e `await expect(anon.getByRole("link", { name: "Conhecer o MyDemos" })).toHaveAttribute("href", "/")`.
- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test tests/e2e/login.spec.ts tests/e2e/share.spec.ts` → FAIL.
- [ ] **Step 3: Implementar** conforme a spec §5 e `assets/parte3-telas.png`.
- [ ] **Step 4: Rodar e ver passar** → PASS. Inspetor `--app` em `/s/<token>` sem FAIL.
- [ ] **Step 5: Commit** — `git commit -m "feat(app): link compartilhado, login e páginas legais na nova linguagem"`

### Task 6: Página inicial — composição completa, ainda parada

**Files:**
- Modify: `src/app/page.tsx` (reescrita)
- Create: `src/components/landing/copy.ts` (todos os textos da spec §4.2, num objeto `LANDING`)
- Create: `src/components/landing/Hero.tsx`, `src/components/landing/Covers.tsx` (a coisa viva; substitui o capítulo 1 de `Chapters.tsx`), `src/components/landing/Features.tsx`, `src/components/landing/Closing.tsx` (final + rodapé), `src/components/landing/sections/LibraryScene.tsx`, `src/components/landing/sections/StepsScene.tsx`, `src/components/landing/sections/LinkScene.tsx` (as três cenas em composição final; o movimento chega nas Tasks 8–10)
- Modify: `src/components/landing/Fragments.tsx` (fragmentos na linguagem nova; acrescenta `PhoneSharedFragment`)
- Delete: `src/components/landing/Chapters.tsx`, `src/components/landing/Stages.tsx`
- Test: `tests/e2e/landing.spec.ts` (reescrito)

**Interfaces:**
- Consumes: `Recorder`, `RecorderScreen`, `Wordmark`, `AlbumCover`, `buttonStyles`, `RevealObserver` (já existe).
- Produces:
  - `LANDING` (`as const`) com `hero`, `library`, `steps: { name: "Envie" | "Junte" | "Ouça" | "Mande"; clause: [string, string]; detail: string; screen: RecorderScreen; lit: RecorderKey }[]`, `covers`, `link: { beats: [string, string][] }`, `features: { name: string; fact: string }[]`, `closing`, `footer`.
  - Cada cena: `<section className="scene" data-scene="<id>">` com `<div className="scene-stage">`; ids `scene-library`, `scene-steps` (com `id="como-funciona"`), `scene-link`. As peças que se movem levam `data-move` e um `data-part` descritivo.

- [ ] **Step 1: Testes que falham** em `tests/e2e/landing.spec.ts`:
```ts
test("primeira tela: título, botão e fundo grafite", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Guarde e mande\s*suas demos/);
  await expect(page.getByRole("link", { name: "Começar grátis" }).first()).toHaveAttribute("href", "/entrar");
  await expect(page.getByRole("link", { name: "Entrar", exact: true })).toHaveAttribute("href", "/entrar");
  await expect(page.getByRole("img", { name: "Gravador MyDemos" }).first()).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(20, 20, 20)");
  await expectNoHorizontalScroll(page);
});
for (const [w, h] of [[1280, 720], [1920, 1080]]) {
  test(`título e botão inteiros na primeira tela em ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Começar grátis" }).nth(1)).toBeInViewport({ ratio: 1 });
  });
}
test("a capa muda conforme o nome digitado, até 40 caracteres", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nome do álbum").fill("Verão de 2026");
  await expect(page.getByRole("img", { name: "Capa de Verão de 2026" })).toBeVisible();
  await page.getByLabel("Nome do álbum").fill("X".repeat(60));
  await expect(page.getByLabel("Nome do álbum")).toHaveValue("X".repeat(40));
  await expectNoHorizontalScroll(page);
});
test("sem JavaScript, todas as seções aparecem", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("/");
  for (const name of [/Tudo que você grava/, /Primeiro, envie/, /Por fim, mande/, /Cada projeto/, /Quem recebe/, /O download/, /O que vem/, /Comece pela/])
    await expect(page.getByRole("heading", { name })).toBeVisible();
});
```
  Remover os testes antigos ("Suas demos.", "a régua de etapas troca a frase"). `expectNoHorizontalScroll` vem de `tests/helpers/e2e-actions.ts`.
- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test tests/e2e/landing.spec.ts` → FAIL (h1 antigo).
- [ ] **Step 3: Implementar** a página com a ordem, os textos e as composições da spec §4.1–4.4, seguindo os blueprints do `direction.json` em `.taste-skill/v2-hero` (`node .claude/skills/design-taste-frontend/scripts/draw.mjs --show`, rodado de dentro de `.taste-skill/v2-hero`). Cada cena fica na sua composição final, que é o que o servidor entrega. O campo do nome tem `maxLength={40}`.
- [ ] **Step 4: Rodar e ver passar** — `npx playwright test tests/e2e/landing.spec.ts` → PASS. `npm run build && npx next start -p 3100` e o inspetor da página, que nesta task pode reclamar só de `still-page`, `no-real-pictures`, `no-footage` e `size-count`, nada mais. Ler as fotos `desktop-*` e `mobile-*`, e fotografar a primeira tela também em 1512×982, 1728×1117 e 1920×1080 (script Playwright no scratchpad) para conferir a composição nas telas de Mac.
- [ ] **Step 5: Commit** — `git commit -m "feat(inicio): página MyDemos com o gravador, composições finais e capas"`

### Task 7: Palco das cenas (porte do stage da taste skill)

**Files:**
- Modify: `package.json` / `package-lock.json` (`gsap@3.15.0` exato em `dependencies`)
- Create: `src/components/landing/scenes/plan.ts` (decisões puras), `src/components/landing/scenes/stage.ts` (GSAP), `src/components/landing/scenes/useScene.ts` (hook)
- Modify: `src/app/globals.css` (regras do `stage.css` da skill: `.scene`, `html.js .scene.is-live`, `.scene-stage` sticky, `[data-move]`, movimento reduzido)
- Modify: `src/app/layout.tsx` (`<script>` inline no `<head>`: `document.documentElement.classList.add('js')`)
- Test: `tests/unit/scene-plan.test.ts` (novo)

**Interfaces:**
- Produces:
  - `type SceneOptions = { hold: number; phone?: "same" | "rest" | { hold?: number }; beats?: number; build: (tl: gsap.core.Timeline, ctx: SceneContext) => void; buildPhone?: SceneOptions["build"] }`
  - `type SceneContext = { root: HTMLElement; stage: HTMLElement; phone: boolean; q: (sel: string) => HTMLElement[] }`
  - `scenePlan(env: { phone: boolean; reduced: boolean }, opts: Pick<SceneOptions, "hold" | "phone">): { mode: "rest" } | { mode: "live"; hold: number }` em `plan.ts`
  - `beatAt(progress: number, beats: number): number` em `plan.ts`: índice da batida, de 0 a beats-1.
  - `createScene(root: HTMLElement, opts: SceneOptions): () => void` em `stage.ts`: o mesmo comportamento de `Stage.scene` (`gsap.matchMedia`, ScrollTrigger com `start: "top top"`, `end: "bottom bottom"`, `scrub: true`, `--p` e `data-beat` no root, `is-live`/`is-rest`, timeline completada até 1). Devolve a limpeza (`mm.revert()`).
  - `useScene(ref: RefObject<HTMLElement | null>, opts: SceneOptions): void`: chama `createScene` num `useEffect` depois de `document.fonts.ready`, chama `ScrollTrigger.refresh()` e limpa ao desmontar.

- [ ] **Step 1: Testes que falham** `tests/unit/scene-plan.test.ts`
```ts
test("movimento reduzido sempre descansa", () => expect(scenePlan({ phone: false, reduced: true }, { hold: 2 })).toEqual({ mode: "rest" }));
test("computador usa o hold da cena", () => expect(scenePlan({ phone: false, reduced: false }, { hold: 3 })).toEqual({ mode: "live", hold: 3 }));
test("celular com 'rest' descansa", () => expect(scenePlan({ phone: true, reduced: false }, { hold: 3, phone: "rest" })).toEqual({ mode: "rest" }));
test("celular com hold próprio", () => expect(scenePlan({ phone: true, reduced: false }, { hold: 2, phone: { hold: 1 } })).toEqual({ mode: "live", hold: 1 }));
test("celular 'same' herda o hold", () => expect(scenePlan({ phone: true, reduced: false }, { hold: 2 })).toEqual({ mode: "live", hold: 2 }));
test("beatAt divide o progresso em batidas", () => {
  expect([0, 0.24, 0.25, 0.5, 0.99, 1].map((p) => beatAt(p, 4))).toEqual([0, 0, 1, 2, 3, 3]);
});
```
- [ ] **Step 2: Rodar e ver falhar** — `npm run test:unit -- scene-plan` → FAIL (módulo não existe).
- [ ] **Step 3: Implementar** `plan.ts`; depois `stage.ts` e `useScene.ts` usando `scenePlan` dentro do `matchMedia`; `npm install --save-exact gsap@3.15.0`.
- [ ] **Step 4: Rodar e ver passar** — `npm run test:unit -- scene-plan` → PASS; `npx tsc --noEmit -p .` limpo.
- [ ] **Step 5: Commit** — `git commit -m "feat(cenas): palco da taste skill em TypeScript com GSAP 3.15.0"`

### Task 8: Cena 1 — a tela vira o app

**Files:**
- Modify: `src/components/landing/sections/LibraryScene.tsx` (componente cliente com `useScene`)
- Test: `tests/e2e/scenes.spec.ts` (novo)

**Interfaces:**
- Consumes: `useScene`, `SceneOptions` (Task 7); `Recorder` e o fragmento da biblioteca (Task 6).
- Produces: `hold: 2`, `phone: { hold: 1 }`. Timeline: 0–0.6, o gravador escala e posiciona até a tela (`[data-part="screen"]`) cobrir a viewport (escala calculada a partir do retângulo da tela no `build`); 0.45–0.7, a biblioteca (`[data-part="library"]`) entra com `clipPath` de `inset(12%)` para `inset(0%)`; 0.7–0.85, o título sobe.

- [ ] **Step 1: Teste que falha** `scenes.spec.ts`:
  `test("cena 1 termina com a biblioteca e o título", ...)` em 1440×900: `await page.goto("/")`, rola até o fim de `[data-scene="scene-library"]` (`window.scrollTo` até `section.offsetTop + section.offsetHeight - innerHeight`), espera 600ms, `await expect(page.getByRole("heading", { name: /Tudo que você grava/ })).toBeInViewport()` e `await expect(page.locator('[data-scene="scene-library"]')).toHaveClass(/is-live/)`.
- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test tests/e2e/scenes.spec.ts` → FAIL (sem `is-live`).
- [ ] **Step 3: Implementar** a timeline descrita acima.
- [ ] **Step 4: Rodar e ver passar** → PASS; `node .claude/skills/design-taste-frontend/scripts/scenes.mjs http://localhost:3100/ --scene "[data-scene=scene-library]" --out .taste-skill/v2-hero/scenes` sem FAIL; ler as folhas de quadros (computador e celular).
- [ ] **Step 5: Commit** — `git commit -m "feat(cenas): a tela do gravador vira a biblioteca"`

### Task 9: Cena 2 — o gravador explica como funciona

**Files:**
- Modify: `src/components/landing/sections/StepsScene.tsx`
- Test: `tests/e2e/scenes.spec.ts`

**Interfaces:**
- Consumes: `LANDING.steps` (Task 6), `useScene` e `beatAt` (Task 7), `Recorder({ screen, lit, spin })` (Task 1).
- Produces: `hold: 4`, `beats: 4`, `phone: "rest"`. O `data-beat` do root escolhe a etapa: o React lê o atributo por `MutationObserver` e troca `screen`/`lit` do `Recorder` e o texto ativo; a timeline gira `[data-part="reel"]` 720° ao longo da cena e cruza os textos das etapas. Os botões "Envie", "Junte", "Ouça" e "Mande" rolam (`window.scrollTo({ top, behavior: "smooth" })`, `"auto"` sob movimento reduzido) até o meio da batida correspondente.

- [ ] **Step 1: Testes que falham** em `scenes.spec.ts`:
  - `test("botão Mande leva à última etapa")`: clicar em `getByRole("button", { name: "Mande", exact: true })` e depois `await expect(page.getByRole("heading", { name: /Por fim, mande/ })).toBeInViewport()`.
  - `test("teclado: Tab até Junte e Enter mostram a etapa")`: `await page.getByRole("button", { name: "Junte", exact: true }).focus(); await page.keyboard.press("Enter"); await expect(page.getByRole("heading", { name: /Depois, junte/ })).toBeInViewport()`; o foco continua no botão (`toBeFocused()`).
  - `test("de 1440 para 390, as etapas empilham sem rolagem horizontal")`: abre em 1440×900, `setViewportSize({ width: 390, height: 844 })`, espera 400ms, `expectNoHorizontalScroll` e as quatro manchetes das etapas `toBeVisible()` com `[data-scene="scene-steps"]` em `is-rest`.
- [ ] **Step 2: Rodar e ver falhar** → FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar e ver passar** → PASS; `scenes.mjs` nesta cena sem FAIL; ler as folhas.
- [ ] **Step 5: Commit** — `git commit -m "feat(cenas): o gravador conta as quatro etapas"`

### Task 10: Cena 3 — o link viaja

**Files:**
- Modify: `src/components/landing/sections/LinkScene.tsx`
- Test: `tests/e2e/scenes.spec.ts`

**Interfaces:**
- Consumes: `useScene` (Task 7), `PhoneSharedFragment` (Task 6), `LANDING.link.beats`.
- Produces: `hold: 2`, `beats: 3`, `phone: { hold: 1 }`. Timeline: 0–0.3, a etiqueta do link (`[data-part="link-chip"]`) sai do botão ↗ e atravessa até o celular; 0.3–0.6, o celular entra e a barra de progresso (`[data-part="phone-progress"]`) anda; 0.6–0.8, "Permitir download" liga e "Baixar" aparece; 0.8–1, "Link ativo" desliga e a tela do celular mostra "Este link não está mais disponível" (a mesma frase de `MESSAGES.linkUnavailable`).

- [ ] **Step 1: Teste que falha**: `test("cena 3 chega ao download e ao link desligado")` em 1440×900, rola até 75% da cena e espera `getByText("Baixar", { exact: true })` visível no celular; rola até o fim e espera `getByText(MESSAGES.linkUnavailable)` visível.
- [ ] **Step 2: Rodar e ver falhar** → FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar e ver passar** → PASS; `scenes.mjs` na página inteira sem FAIL.
- [ ] **Step 5: Commit** — `git commit -m "feat(cenas): o link sai do gravador e chega ao celular"`

### Task 11: Movimento discreto e movimento reduzido

**Files:**
- Modify: `src/components/landing/Hero.tsx` (troca cruzada da tela do gravador a cada 5,5s com transição de 1,6s, pausada com a aba oculta; `spin` nos carretéis; luz REC piscando), `src/components/landing/Covers.tsx`, `src/components/landing/Features.tsx` (entradas em sequência; medidor enchendo), `src/components/landing/Closing.tsx` (gravador girando com a rolagem; letras do MYDEMOS subindo), `src/app/globals.css` (keyframes; regra de movimento reduzido que zera `animation-iteration-count` e duração)
- Test: `tests/e2e/scenes.spec.ts`

**Interfaces:**
- Consumes: `RevealObserver` (atributos `data-reveal`, `--delay`), `.reel-spin` e `.btn-press` (Task 1).

- [ ] **Step 1: Teste que falha**: `test("com movimento reduzido nada fica animando e as três cenas aparecem inteiras")`, com `page.emulateMedia({ reducedMotion: "reduce" })`: depois de 1500ms, `document.getAnimations().filter((a) => a.playState === "running").length` é `0`; as três seções `[data-scene]` têm a classe `is-rest`; as manchetes "Tudo que você grava", "Por fim, mande" e "O download" ficam visíveis rolando a página.
- [ ] **Step 2: Rodar e ver falhar** → FAIL (carretéis e troca da tela ainda animam).
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar e ver passar** → PASS; inspetor da página sem `still-page`.
- [ ] **Step 5: Commit** — `git commit -m "feat(inicio): movimento discreto entre as cenas e movimento reduzido"`

### Task 12: Portão final, crítica e prévia

**Files:**
- Modify: o que as rodadas de crítica pedirem; `README.md` (nome MyDemos, seção sobre as cenas e o GSAP)
- Create: `docs/superpowers/plans/2026-10-27-mydemos-redesign-decisoes.md` (ledger de decisões, como no MVP)

- [ ] **Step 1:** `node .claude/skills/design-taste-frontend/scripts/lint.mjs src/app src/components` → sem FAIL.
- [ ] **Step 2:** build de produção (`npm run build && npx next start -p 3100`); inspetor da página (de `.taste-skill/v2-hero`) → 0 FAIL; `scenes.mjs` → 0 FAIL; inspetor `--app` em `/s/<token>` e nas telas logadas (pelo proxy com sessão de teste) → 0 FAIL. Cada WARN restante ganha uma frase de defesa no ledger.
- [ ] **Step 2b (peso):** somar o tamanho gzip dos chunks JS que a página `/` carrega a mais que `/entrar` (lista de `<script src>` de cada HTML servido) → abaixo de 80 KB; `grep -l ScrollTrigger` nos chunks carregados por `/biblioteca` e `/s/<token>` → nenhum.
- [ ] **Step 3:** até três rodadas de `references/critique.md` §4 (formato ROUND n), corrigindo os três problemas principais de cada rodada. Registrar as notas no ledger, com o teto de design por falta de fotografia dito de forma clara.
- [ ] **Step 4:** suíte completa: `npx eslint .`, `npx tsc --noEmit -p .`, `npm run test:unit`, `npm run test:int`, `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`, `npm run build` → tudo verde.
- [ ] **Step 5:** fotos de antes e depois (1512×982 e 390×844) para o usuário; commit; `git push -u origin feat/mydemos-redesign`; pegar o endereço de prévia na Vercel; guiar o usuário para adicionar a URL de prévia em Supabase → Authentication → URL Configuration → Redirect URLs (`https://demos-*-rodrigos-projects-4df8768e.vercel.app/**`).
- [ ] **Step 6:** depois da aprovação do usuário na prévia: juntar na `main` (avanço direto) e conferir o site oficial.
