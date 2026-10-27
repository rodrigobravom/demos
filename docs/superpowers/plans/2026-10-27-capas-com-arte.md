# MyDemos — capas com arte: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a capa de iniciais por uma arte de pôster de formas (caminho A) gerada do nome do projeto, com "Outra arte" salva por projeto e sorteável na página inicial.

**Architecture:** Um gerador puro em `src/lib/cover.ts` transforma nome + semente opcional em dados (paleta, composição, formas com caixa). `AlbumCover` (componente de servidor) desenha esses dados em SVG e põe o nome por cima em HTML, com reticências. A semente escolhida fica em `projects.cover_seed`, passa pela API de projetos e pelo link compartilhado.

**Tech Stack:** Next.js 16.4.3 (App Router), React 19, Tailwind 4 (container queries), Supabase (Postgres + RLS), Vitest, Playwright, taste skill.

**Spec:** `docs/superpowers/specs/2026-10-27-capas-com-arte-design.md` (imagem aprovada em `docs/superpowers/specs/assets/2026-10-27-capas/capas-caminhos.png`, linha A).

## Global Constraints

- Branch `feat/mydemos-redesign`; nada vai para a `main` sem aprovação do usuário na prévia da Vercel.
- **Ordem de entrega:** o push do branch com a coluna nova só acontece depois de o usuário confirmar que rodou a migração no Supabase de produção (a prévia usa o mesmo banco). Nenhuma chave no chat.
- Mesmo nome + mesma semente = mesma arte, no servidor e no navegador. Com semente guardada, composição e paleta vêm só da semente.
- Semente: inteiro de 0 a 2147483647; `null` = arte do nome (semente = hash FNV-1a do nome, o mesmo `hash` de hoje).
- 12 paletas (fundo, cor 1, cor 2, tinta do título), nenhuma cor com matiz entre 250 e 290, tinta com contraste ≥ 4,5:1 sobre o fundo, pelo menos 4 fundos claros e 4 escuros.
- 8 composições: `sol`, `aneis`, `metades`, `faixas`, `arcos`, `diagonal`, `pontos`, `ondas`.
- Nenhuma forma entra na faixa do título (`y < 64` no `viewBox` 320×320).
- Nome na capa: Onest 500, tinta da paleta, reticências; nunca abaixo de 11px (abaixo disso o nome não aparece).
- Capa ≤ 3 KB de HTML. `AlbumCover` sem `"use client"`.
- Textos em pt-BR. "Outra arte" é o nome do botão nas duas telas.
- Comandos de verificação: `npx eslint .` · `npx tsc --noEmit -p .` · `npm run test:unit` · `npm run test:int` · `rm -rf .next/dev && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e` · `npm run build`. Serviços locais via `./scripts/dev-services.sh`; migração local com `npx supabase migration up --local`.
- Inspetor da taste skill como no plano do redesign (`CHROME_PATH=<wrapper com --no-sandbox>`, a partir de `.taste-skill/v2-hero`).

## Review Focus

1. **Cliques seguidos em "Outra arte"** (três em menos de um segundo): a capa que fica salva é a última que apareceu, mesmo se as respostas do servidor chegarem fora de ordem. Teste na Task 5.
2. **Projeto antigo, sem semente** (todos os de hoje): mostra a arte do nome em todas as telas e a API devolve `coverSeed: null`. Testes nas Tasks 3 e 5.
3. **Nomes estranhos:** só espaços, emoji, acentos, 100 caracteres. A arte sai sem erro e o nome termina com reticências sem rolagem horizontal. Testes nas Tasks 1 e 6.
4. **Link de uma faixa cujo projeto foi apagado** (a faixa fica sem projeto): a página abre com a arte do título da faixa. Teste na Task 4.
5. **Miniatura de 40px nas linhas da biblioteca:** cada composição continua uma imagem reconhecível, não uma mancha. Conferência visual na Task 2.

---

### Task 1: O gerador da arte

**Files:**
- Modify: `src/lib/cover.ts` (substitui `coverInitials`/`coverArt` de hoje)
- Test: `tests/unit/cover.test.ts` (reescrito)

**Interfaces:**
- Produces:
  - `type Palette = { ground: string; one: string; two: string; ink: string }` (cores em `#rrggbb`)
  - `type Composition = "sol" | "aneis" | "metades" | "faixas" | "arcos" | "diagonal" | "pontos" | "ondas"`
  - `type Shape = ({ el: "circle"; cx: number; cy: number; r: number } | { el: "rect"; x: number; y: number; width: number; height: number } | { el: "path"; d: string }) & { fill?: string; stroke?: string; strokeWidth?: number; box: [number, number, number, number] }` (`box` = x0, y0, x1, y1 da forma já desenhada, no `viewBox` 320)
  - `type CoverArt = { palette: Palette; composition: Composition; shapes: Shape[] }`
  - `const PALETTES: readonly Palette[]` (12) · `const COMPOSITIONS: readonly Composition[]` (8) · `const TITLE_BAND = 64`
  - `nameSeed(name: string): number` · `coverArt(name: string, seed?: number | null): CoverArt` · `isCoverSeed(value: unknown): value is number` · `randomCoverSeed(): number`

- [ ] **Step 1: Escrever os testes**

```ts
test("mesma entrada, mesma arte", () => expect(coverArt("Primeiro EP")).toEqual(coverArt("Primeiro EP")));
test("sem semente é a arte do nome", () => expect(coverArt("Primeiro EP", null)).toEqual(coverArt("Outro", nameSeed("Primeiro EP"))));
test("com semente, o nome não muda a arte", () => expect(coverArt("A", 5)).toEqual(coverArt("B", 5)));
test("variedade: 200 sementes cobrem pelo menos 70 das 96 combinações", () => {
  const seen = new Set(Array.from({ length: 200 }, (_, s) => { const a = coverArt("x", s * 7919); return `${a.composition}:${PALETTES.indexOf(a.palette)}`; }));
  expect(seen.size).toBeGreaterThanOrEqual(70);
});
test("as 8 composições aparecem em 500 nomes", () =>
  expect(new Set(Array.from({ length: 500 }, (_, i) => coverArt(`projeto ${i}`).composition)).size).toBe(8));
test("nenhuma cor de paleta é violeta/índigo", () => /* matiz HSL de cada cor (saturação > 10%) fora de 250–290 */);
test("tinta com contraste ≥ 4,5:1 sobre o fundo", () => /* razão WCAG para cada paleta */);
test("pelo menos 4 fundos claros e 4 escuros", () => /* luminância relativa > 0,4 e < 0,1 */);
test("nenhuma forma entra na faixa do título", () => {
  for (let s = 0; s < 400; s++) for (const shape of coverArt("x", s).shapes) expect(shape.box[1]).toBeGreaterThanOrEqual(TITLE_BAND);
});
test("nomes estranhos não quebram", () => { for (const n of ["   ", "🎸🔥", "Ação Ñ", "a".repeat(100)]) expect(coverArt(n).shapes.length).toBeGreaterThan(0); });
test("isCoverSeed", () => {
  expect([0, 2147483647, 123].every(isCoverSeed)).toBe(true);
  expect([-1, 2147483648, 1.5, "5", null, NaN].some(isCoverSeed)).toBe(false);
});
test("randomCoverSeed fica na faixa", () => { for (let i = 0; i < 50; i++) expect(isCoverSeed(randomCoverSeed())).toBe(true); });
```

- [ ] **Step 2: Rodar e ver falhar** — `npm run test:unit -- cover` → FAIL (`nameSeed`/`isCoverSeed` não existem).
- [ ] **Step 3: Implementar em `src/lib/cover.ts`.** Sorteio mulberry32 alimentado por `seed ?? nameSeed(name)`; paleta e composição saem do sorteio; números arredondados a 1 casa (HTML estável e pequeno). Ponto de partida das paletas e das composições `sol`, `aneis`, `metades`, `faixas`, `arcos`, `diagonal`: `PALETTES` e `formas()` do rascunho aprovado, `docs/superpowers/specs/assets/2026-10-27-capas/rascunho-formas.mjs` (as regras desta Task mandam onde o rascunho as quebra, por exemplo a faixa do título). `pontos`: grade de círculos com alguns faltando ou maiores; `ondas`: linhas onduladas paralelas com `stroke`. Formas podem sair pelas bordas de baixo e dos lados, nunca pela faixa de cima. `randomCoverSeed` usa `crypto.getRandomValues` e `& 0x7fffffff`.
- [ ] **Step 4: Rodar e ver passar** — `npm run test:unit -- cover` → PASS.
- [ ] **Step 5: Commit** — `feat(capas): gerador da arte de formas`.

### Task 2: A capa desenha a arte

**Files:**
- Modify: `src/components/AlbumCover.tsx`, `src/components/landing/Covers.tsx` (fundo da seção), `src/components/landing/copy.ts` (frase)
- Test: `tests/unit/album-cover.test.ts` (novo), `tests/e2e/landing.spec.ts`

**Interfaces:**
- Consumes: `coverArt`, `TITLE_BAND`, `Palette` (Task 1)
- Produces: `AlbumCover({ name, seed?, showName?, className? }: { name: string; seed?: number | null; showName?: boolean; className?: string })`

- [ ] **Step 1: Escrever os testes**

```ts
// tests/unit/album-cover.test.ts (renderToStaticMarkup + createElement, sem JSX no .ts)
test("capa tem papel de imagem com o nome", () => expect(html("Verão 2026")).toContain('role="img" aria-label="Capa de Verão 2026"'));
test("a capa pesa até 3 KB", () => { for (let i = 0; i < 200; i++) expect(html(`projeto ${i}`).length).toBeLessThanOrEqual(3072); });
test("sem showName não escreve o nome", () => expect(html("Fila", { showName: false })).not.toContain(">Fila<"));
```

```ts
// tests/e2e/landing.spec.ts
test("nome de 40 caracteres na capa termina com reticências", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nome do álbum").fill("Noite de domingo no estúdio do vizinho!");  // 40
  const label = page.getByRole("img", { name: /^Capa de Noite/ }).locator("[data-part=cover-name]");
  await expect(label).toHaveCSS("text-overflow", "ellipsis");
  expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expectNoHorizontalScroll(page);
});
```

- [ ] **Step 2: Rodar e ver falhar** — `npx playwright test landing -g reticências` → FAIL (`data-part=cover-name` não existe). Os três unitários já passam com a capa de hoje: eles fixam o contrato (papel, peso, nome escondido) que a capa nova precisa manter.
- [ ] **Step 3: Implementar.** `AlbumCover`: `<div role="img" aria-label=… className="@container relative aspect-square overflow-hidden rounded-[var(--radius-art)]" style={{ background: palette.ground }}>` com um `<svg viewBox="0 0 320 320" aria-hidden className="absolute inset-0 size-full">` que desenha `shapes` e, se `showName`, `<span data-part="cover-name" className="absolute top-[6cqi] left-[7cqi] right-[7cqi] truncate text-[max(11px,5.6cqi)] font-medium @max-[196px]:hidden" style={{ color: palette.ink }}>`. `Covers.tsx`: fundo da seção `color-mix(in oklab, ${palette.ground} 14%, var(--color-ground))`. Frase de `covers.sentence`: "A arte nasce do nome do projeto. Escreva o nome do seu e veja. Não gostou? Peça outra."
- [ ] **Step 4: Rodar e ver passar** — unit e o teste novo do e2e → PASS; o resto de `landing.spec.ts` e `brand.spec.ts` → PASS.
- [ ] **Step 5: Conferência visual.** Script no scratchpad que desenha, numa página do servidor local, as 8 composições × 3 paletas em 40, 160 e 560px; ler a folha. Composição que vira mancha em 40px: simplificar (menos peças, peças maiores) até ler. Repetir até as 8 passarem; uma linha no ledger por composição ajustada.
- [ ] **Step 6: Commit** — `feat(capas): a capa desenha a arte de formas`.

### Task 3: Banco e API da semente

**Files:**
- Create: `supabase/migrations/20261027000001_cover_seed.sql`
- Modify: `src/lib/projects.ts`, `src/lib/types.ts` (`ProjectDTO`), `src/app/api/projects/[id]/route.ts`
- Test: `tests/integration/library.test.ts`

**Interfaces:**
- Consumes: `isCoverSeed` (Task 1)
- Produces: `ProjectDTO.coverSeed: number | null`; `PATCH /api/projects/[id]` aceita `{ name?: string; coverSeed?: number | null }`; erro `400 invalid_cover_seed` "A arte escolhida é inválida."

- [ ] **Step 1: Escrever os testes** (no `describe` de projetos de `library.test.ts`)

```ts
test("projeto novo vem sem semente", async () => { /* POST → project.coverSeed === null; GET lista → coverSeed null */ });
test("salvar a semente da arte", async () => { /* PATCH { coverSeed: 42 } → 200, project.coverSeed 42; GET [id] → 42; PATCH { coverSeed: null } → null */ });
test("semente inválida dá 400 invalid_cover_seed", async () => { for (const coverSeed of [-1, 1.5, "7", 2147483648]) /* 400, code invalid_cover_seed */ });
test("renomear mantém a semente", async () => { /* PATCH coverSeed 9, depois PATCH { name: "Novo" } → coverSeed 9 */ });
test("outra pessoa não muda a semente", async () => { /* PATCH com outro usuário → 404; semente do dono continua */ });
```

- [ ] **Step 2: Rodar e ver falhar** — `npm run test:int -- library` → FAIL (`coverSeed` undefined).
- [ ] **Step 3: Implementar.** Migração: `alter table public.projects add column cover_seed integer check (cover_seed >= 0);`. Aplicar local (`npx supabase migration up --local`). `PROJECT_COLUMNS` ganha `cover_seed`; `toProjectDTO` devolve `coverSeed: row.cover_seed ?? null`. PATCH: monta o `update` só com as chaves presentes; corpo sem `name` e sem `coverSeed` continua dando `invalid_name`; `name` presente e inválido dá `invalid_name`; `coverSeed` presente e nem `null` nem `isCoverSeed` dá `invalid_cover_seed`.
- [ ] **Step 4: Rodar e ver passar** — `npm run test:int` → PASS (suíte inteira de integração).
- [ ] **Step 5: Commit** — `feat(capas): semente da arte no projeto`.

### Task 4: Link compartilhado com a arte do álbum

**Files:**
- Modify: `src/lib/share/server.ts`, `src/app/s/[token]/page.tsx`, `src/app/s/[token]/SharedView.tsx`
- Test: `tests/integration/share.test.ts`

**Interfaces:**
- Consumes: `cover_seed` (Task 3), `AlbumCover` com `seed` (Task 2)
- Produces: `SharedItem.cover: { name: string; seed: number | null }`; `SharedView` recebe `cover` e desenha `<AlbumCover name={cover.name} seed={cover.seed} …>`

- [ ] **Step 1: Escrever os testes**

```ts
test("link de projeto traz a arte do projeto", async () => { /* projeto com cover_seed 77 → getSharedItem(token).cover = { name: projeto.name, seed: 77 } */ });
test("link de faixa usa a arte do projeto da faixa", async () => { /* faixa no projeto com seed 5 → cover { name: nome do projeto, seed: 5 } */ });
test("faixa sem projeto usa a arte do título", async () => { /* faixa solta (ou cujo projeto foi apagado) → cover { name: título, seed: null } */ });
```

- [ ] **Step 2: Rodar e ver falhar** — `npm run test:int -- share` → FAIL (`cover` undefined).
- [ ] **Step 3: Implementar.** Na faixa, ler também `project_id`; com projeto, buscar `name, cover_seed`. No projeto, ler `name, cover_seed`. `page.tsx` passa `cover` adiante.
- [ ] **Step 4: Rodar e ver passar** — `npm run test:int` → PASS.
- [ ] **Step 5: Commit** — `feat(capas): link compartilhado mostra a arte do álbum`.

### Task 5: "Outra arte" no app

**Files:**
- Modify: `src/app/(app)/projetos/[id]/page.tsx`, `src/app/(app)/projetos/page.tsx`, `src/components/tracks/TrackList.tsx`, `src/components/tracks/TrackRow.tsx`
- Test: `tests/e2e/library.spec.ts`

**Interfaces:**
- Consumes: `randomCoverSeed` (Task 1), `AlbumCover` `seed` (Task 2), `ProjectDTO.coverSeed` e o PATCH (Task 3), link compartilhado (Task 4)
- Produces: `TrackRow` prop nova `projectCoverSeed?: number | null`

- [ ] **Step 1: Escrever os testes**

```ts
const art = (page: Page, name: string) => page.getByRole("img", { name: `Capa de ${name}` }).first().locator("svg").evaluate((el) => el.outerHTML);

test("Outra arte troca a capa, fica salva e aparece no link", async ({ page, browser }) => {
  // login, cria "Fila", abre o projeto
  const before = await art(page, "Fila");
  await page.getByRole("button", { name: "Outra arte" }).click();
  await expect.poll(() => art(page, "Fila")).not.toBe(before);
  const chosen = await art(page, "Fila");
  await page.reload();
  await expect.poll(() => art(page, "Fila")).toBe(chosen);
  // /projetos: a capa da grade é a mesma; link compartilhado aberto por outra pessoa: a mesma
});

test("cliques seguidos: fica a última arte que apareceu", async ({ page }) => {
  // atrasa o primeiro PATCH em 1,5s com page.route para a resposta chegar depois das outras
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Outra arte" }).click();
  const last = await art(page, "Fila");
  // espera todas as respostas; recarrega
  await expect.poll(() => art(page, "Fila")).toBe(last);
});

test("projeto antigo sem semente mostra a arte do nome", async ({ page }) => {
  // projeto criado sem tocar em Outra arte: a capa da página do projeto é igual à da janela de criar com o mesmo nome
});
```

- [ ] **Step 2: Rodar e ver falhar** — `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test library` → FAIL (botão não existe).
- [ ] **Step 3: Implementar.** Página do projeto: a capa e, embaixo dela, o botão "Outra arte" (`buttonStyles.secondary`). Estado `shown` com a semente na tela; cada clique faz `shown = randomCoverSeed()` e a capa muda na hora. Salvar é um pedido por vez: se não há PATCH em andamento, manda `{ coverSeed: shown }`; quando ele responde, se `shown` mudou nesse meio-tempo, manda o novo valor; quando não mudou, `reload()`. Assim o último salvo é sempre a última arte que apareceu. Erro: volta `shown` para a semente salva e `toast(errorMessage(error))`. Grade de projetos: `seed={p.coverSeed}`. Biblioteca: `TrackList` passa `projectCoverSeed` do mapa de projetos; `TrackRow` repassa para a `AlbumCover` pequena.
- [ ] **Step 4: Rodar e ver passar** — os três testes → PASS; `npx playwright test` completo → PASS.
- [ ] **Step 5: Commit** — `feat(capas): Outra arte no projeto`.

### Task 6: "Outra arte" na página inicial e portão final

**Files:**
- Modify: `src/components/landing/Covers.tsx`, `src/components/landing/copy.ts` (`covers.another: "Outra arte"`)
- Test: `tests/e2e/landing.spec.ts`

**Interfaces:**
- Consumes: `randomCoverSeed`, `AlbumCover` `seed`

- [ ] **Step 1: Escrever o teste**

```ts
test("na página inicial, Outra arte troca a capa e digitar volta para a arte do nome", async ({ page }) => {
  await page.goto("/");
  const big = page.getByRole("img", { name: "Capa de Primeiro EP" }).last().locator("svg");
  const original = await big.evaluate((el) => el.outerHTML);
  await page.getByRole("button", { name: "Outra arte" }).click();
  await expect.poll(() => big.evaluate((el) => el.outerHTML)).not.toBe(original);
  await page.getByLabel("Nome do álbum").fill("Primeiro EP ");
  await page.getByLabel("Nome do álbum").fill("Primeiro EP");
  await expect.poll(() => big.evaluate((el) => el.outerHTML)).toBe(original);
});
```

- [ ] **Step 2: Rodar e ver falhar** — FAIL (botão não existe).
- [ ] **Step 3: Implementar.** `Covers`: `seed` em estado (`null` no começo); digitar põe `null`; "Outra arte" (`buttonStyles.secondary`, ao lado do campo, sem quebrar a linha em 390) põe `randomCoverSeed()`. A capa grande e o fundo da seção usam `coverArt(shown, seed)`.
- [ ] **Step 4: Rodar e ver passar** — o teste → PASS.
- [ ] **Step 5: Portão final.** `npx eslint .` · `npx tsc --noEmit -p .` · unit · integração · e2e completo · `npm run build`; build de produção na porta 3100; `inspect.mjs` na página inicial e `--app` em `/projetos`, `/projetos/<id>` e `/s/<token>` → 0 FAIL, cada WARN com defesa no ledger. Fotos de antes e depois da seção das capas e da página do projeto (1440 e 390) para o usuário.
- [ ] **Step 6: Commit** — `feat(capas): Outra arte na página inicial`.
- [ ] **Step 7: Entrega (parada obrigatória).** Guiar o usuário a rodar no Supabase de produção (SQL Editor) o conteúdo de `20261027000001_cover_seed.sql`; só depois de ele confirmar, `git push -u origin feat/mydemos-redesign` e mandar o link de prévia.
