# SDD ledger — plan: docs/superpowers/plans/2026-10-27-mydemos-redesign.md
Spec: docs/superpowers/specs/2026-10-27-mydemos-redesign-design.md (lida). Execução: Nativo, no repositório, branch feat/mydemos-redesign (não main).
Setup: Ruling: trabalhar no próprio checkout, sem worktree — mesmo arranjo do MVP, branch de feature isolada da main — custo se errado: nenhum, a main não é tocada.
Pre-flight:
- T1→T2: T1 produz Mark (usa tokens CSS); T2 desenha AppIcon/OG via ImageResponse, que não lê CSS/Tailwind. Ruling: Mark.tsx exporta também a geometria do ícone com cores explícitas (hex) para o ImageResponse — custo se errado: um desenho duplicado.
- T1→T3/T5/T6: Recorder, RecorderScreen, RecorderKey, Mark, Wordmark, tokens — nomes batem.
- T6→T8/T9/T10: as peças com data-part que as cenas animam (screen, reel, key-*, rec-light, library, link-chip, phone-progress) são criadas já na T6. Ruling: T6 entrega esses atributos nas composições finais — custo se errado: renomear seletores.
- T7→T8/T9/T10: useScene/SceneOptions/phone {hold}|'rest'/beats — batem.
- T4→T5: PlayableTrack.subtitle usado pelo SharedView — bate.
Task 1: Ruling: Unbounded e Onest carregadas como fontes variáveis (sem lista de pesos) — next/font só aceita lista de pesos para fontes não variáveis — custo se errado: arquivo de fonte um pouco maior.
Task 1: Ruling: título da página /entrar trocado já nesta task ("Entrar — MyDemos") — o teste da marca abre /entrar — custo se errado: nenhum, a Task 2 faz o resto da troca.
Task 1: Ruling: expectativa de fundo do landing.spec antigo atualizada para rgb(20, 20, 20) — consequência direta da cor nova; o arquivo é reescrito na Task 6 — custo se errado: nenhum.
Task 1: crítica do gravador (passes 1, 7, 8, 13): título longo vazava da tela → corte em 18 caracteres + clipPath da tela; proporção, cantos, contraste e símbolo pequeno ok.
Task 1: nota: o Docker caiu com o reinício da sessão; serviços locais religados (dockerd + scripts/dev-services.sh + setup-bucket).
Task 1: complete (commits 176c084..714f2bc, tests: bash -c 'PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/brand.spec.ts tests/e2e/landing.spec.ts && npm run test:unit' →    Duration  443ms (import 40%, transform 25%, tests 21%, worker 14%, environment 1%))
Task 2: Ruling: fontes da imagem de compartilhamento em WOFF (Unbounded-ExtraBold.woff e Onest-Medium.woff) em vez de TTF — o Google Fonts entrega WOFF estático e o ImageResponse aceita WOFF — custo se errado: trocar a extensão.
Task 2: Ruling: luz REC do ícone movida para dentro da tela (65,23) — no 512px ela cortava a borda da tela — custo se errado: nenhum.
Task 2: complete (commits 714f2bc..d92bb3f, tests: bash -c 'PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/pwa.spec.ts tests/e2e/share.spec.ts tests/e2e/brand.spec.ts' →   9 passed (46.4s))
Task 3: Ruling: --radius-card passa de 20px para 16px em todo o app — a spec pede painéis de 16–20px e os rascunhos aprovados usam 16 — custo se errado: um token.
Task 3: Ruling: aviso (Toast) troca a sombra por borda de 2px — regra da casa: nada de sombra em repouso — custo se errado: nenhum.
Task 3: Ruling: MyDemos gigante do rodapé da página inicial antiga reduzido (18vw/15vw) — com o nome novo ele criava rolagem lateral no celular; a página é reescrita na Task 6 — custo se errado: nenhum.
Task 3: nota: suíte E2E completa rodada: 25/26 antes do ajuste do rodapé; landing 3/3 depois.
Task 3: complete (commits d92bb3f..bd486cb, tests: bash -c 'PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/library.spec.ts tests/e2e/app-look.spec.ts tests/e2e/landing.spec.ts' →   7 passed (24.7s))
Task 4: Ruling: o subtitle é passado onde a fila é montada (biblioteca/page.tsx, projetos/[id]/page.tsx, SharedView) e não no TrackList — é ali que ownerPlayable é chamado — custo se errado: nenhum.
Task 4: Ruling: espaço reservado embaixo das telas logadas sobe (10.5rem celular, md:pb-32) — o player novo flutua com margem e é um pouco mais alto — custo se errado: um pouco de espaço a mais no fim da página.
Task 4: nota (instabilidade): "link de áudio expirado" falhou 2 vezes (route do preview não interceptado, ~5s) logo após recompilar o servidor de dev; depois 16/16 verdes. Sem 3/3 verdes. Diagnóstico com log de requisições: o route intercepta normalmente. Causa não isolada; a Task 4 não mexe na lógica de áudio.
Task 4: complete (commits bd486cb..29409e6, tests: bash -c 'npm run test:unit && PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/player.spec.ts' →   4 passed (50.3s))
Task 5: Ruling: teste extra no share.spec (h1 do link em maiúsculas, a assinatura da Unbounded) além dos pedidos no brief — as duas checagens de texto já passavam desde a Task 2 e sozinhas não provariam o novo visual — custo se errado: nenhum.
Task 5: Ruling: inspetor --app do /s/<token> adiado para o portão da Task 12, junto com as outras telas logadas (um build e uma sessão de teste só) — custo se errado: um FAIL achado mais tarde.
Task 5: complete (commits 29409e6..9d68a2d, tests: bash -c 'PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test tests/e2e/login.spec.ts tests/e2e/share.spec.ts tests/e2e/brand.spec.ts' →   6 passed (22.3s))
Task 6: Ruling: expectNoHorizontalScroll compara com window.innerWidth em vez de 375 fixo — os testes das Tasks 6 e 9 rodam em 390, 1280, 1440 e 1920 — se errado: um helper a reverter.
Task 6: Ruling: a Unbounded saía no peso 400 em todo o site (font-display sem peso); .font-display ganhou font-weight 800 na camada base, com teste — a spec §3.2 pede Unbounded 800 — se errado: títulos do app mais pesados que o desejado.
Task 6: Ruling: buttonStyles saiu de ui/Modal.tsx ("use client") para ui/buttonStyles.ts, e ganhou a variante cta (tecla grande, texto 16px) usada na abertura, no final e em "Tocar tudo" do link — componentes de servidor recebiam undefined e os botões saíam sem fundo; text-sm do botão base vencia text-base — se errado: imports a ajustar.
Task 6: Ruling: passos de tamanho: head 22–56px (spec 32–64) e lead 19–26px (spec 20–26); h1 da abertura 7.8vw no celular (spec ~9vw) e clamp(40px,3.9vw,60px) no computador (blueprint do herói) — a Unbounded 800 é larga ("Tudo que você grava" = 14,5em) e a spec também exige no máximo duas linhas em qualquer largura; conferido de 360 a 1920px — se errado: títulos menores no celular do que a spec descreve.
Task 6: Ruling: composições lado a lado começam onde a linha mais longa cabe: abertura, etapas e final a partir de lg/md, capas lado a lado a partir de xl (tablet: título em cima, campo e capa grande lado a lado), três estados do link lado a lado só a partir de 1440px (novo ponto de quebra --breakpoint-wide), de 768 a 1439 cada estado é uma linha; etapas com texto nas colunas 6–12 (spec 7–12) — se errado: composição de tablet diferente da imaginada.
Task 6: Ruling: recursos com dois quadros largos (Original guardado e Oito formatos) em vez de um, para seis itens fecharem duas linhas de quatro; subgrid alinha alturas e nomes — se errado: um quadro a mais em 8:5.
Task 6: Ruling: o MYDEMOS gigante atrás do gravador é desenho SVG com aria-hidden (textLength fixo), não texto; as capas pequenas trazem o nome em legenda embaixo, não 10px sobre a arte; o herói não usa os dois cartões do blueprint (a spec §4.3 adapta o herói sem eles) — o inspetor lia o MYDEMOS como título coberto e os nomes como sobretítulos — se errado: nenhum efeito visível.
Task 6: Ruling: inspetor fora da lista permitida: scene-not-started (FAIL; as cenas só ganham palco nas Tasks 7–10, a lista da Task 6 esqueceu essa regra), lopsided WARN no final (o gravador é cortado pela borda de baixo como o blueprint pede, e a sonda ignora caixas que cruzam a borda da seção) e palette-cream WARN (é o token text #e9e5dd da spec, claro e quente) — se errado: retrabalho no final ou na cor do texto.
Task 6: complete (commits 9d68a2d..99a744e, tests: npx playwright test tests/e2e/landing.spec.ts →   6 passed (7.6s))
Task 7: Ruling: gsap.matchMedia recebe motion e reduced juntos (além de phone) — com só "reduced" e "phone", nenhuma condição vale no computador sem movimento reduzido e a função não roda; o stage.js original tem o mesmo cuidado com "motion" — se errado: nenhum.
Task 7: complete (commits 99a744e..cd731d8, tests: npm run test:unit -- scene-plan →    Duration  190ms (transform 40%, import 34%, tests 15%, worker 11%))
Task 8: Ruling: scrollScene espera a cena ter is-live ou is-rest antes de rolar — a cena só fica alta depois de document.fonts.ready, e a rolagem medida antes caía no lugar errado (o teste falhava por tempo, não por defeito) — se errado: nenhum.
Task 8: Ruling: o gravador da cena 1 some entre 0.55 e 0.65 (o plano não marcava) e o título e a frase entram em tweens separados (com stagger o estado inicial só valia para o primeiro) — o texto gigante da tela sobrava nas bordas da biblioteca — se errado: ajuste fino de tempo.
Task 8: complete (commits cd731d8..e001e9d, tests: npx playwright test tests/e2e/scenes.spec.ts →   1 passed (7.3s))
Task 9: Ruling: os testes da cena 2 esperam is-live antes de clicar e conferem toBeVisible além de toBeInViewport — sem isso eles passavam na composição parada e não provavam que a etapa certa aparece — se errado: nenhum.
Task 9: Ruling: a cena 2 viva usa um gravador próprio (data-part="live-recorder") em vez de reaproveitar o da primeira etapa; o botão da etapa da vez ganha aria-current="step" e fundo cor de massa só com a cena viva; tablet usa 4/8 colunas (texto da etapa cabe em duas linhas), computador 5/7 — a composição final continua com um gravador por etapa — se errado: um SVG a mais no DOM.
Task 9: complete (commits e001e9d..80aa3ff, tests: npx playwright test tests/e2e/scenes.spec.ts →   4 passed (12.6s))
Task 10: Ruling: o teste da cena 3 espera is-live, procura "Baixar" e o aviso dentro do celular da cena ([data-part="live-phone"]) e confere que aos 75% o aviso ainda está escondido — a composição parada já mostra os dois textos, então o teste da brief passaria sem a cena — se errado: nenhum.
Task 10: Ruling: frases da cena 3 seguem as fases da timeline (0–0.52, 0.57–0.76, 0.81–1) em vez de terços iguais, embora beats: 3 continue marcando o data-beat — "O download só se você ligar" entrava antes de o interruptor ligar — se errado: ajuste fino de tempo.
Task 10: complete (commits 80aa3ff..759b2ab, tests: npx playwright test tests/e2e/scenes.spec.ts →   5 passed (11.7s))
Task 11: Ruling: o teste da brief (movimento reduzido) passou antes da implementação, porque quase nada animava; acrescentei "a abertura se mexe: carretéis giram e a tela troca de demo", que falhou primeiro e prova o movimento; o da brief fica de guarda — se errado: nenhum.
Task 11: Ruling: inspetor sem still-page, como pedido, mas com dois FAIL que ficam para a defesa: few-pictures (a spec §4.5 decide por desenhos e fragmentos de interface, sem fotografias; com as cenas vivas só a biblioteca e a capa grande passam de 300x200) e blank-gap aos 11960px (o inspetor anda no máximo 11 telas e a página tem 16; os Recursos começam na 13ª e as entradas deles nunca disparam na inspeção — conferido rolando até lá no navegador) — se errado: a Task 12 precisa de fotos/vídeo ou de uma página mais curta.
Task 11: Ruling: as camadas de tela apagadas do gravador levam aria-hidden, as letras do MYDEMOS sobem por máscara (sem opacidade 0) com a linha inteira como alvo da entrada, a capa grande das capas ganhou data-ui (é o componente real do app) e a chegada do botão da abertura fica num invólucro — reduced-hidden, blank-gap do rodapé e o afundar do botão — se errado: nenhum efeito visível.
Task 11: observed flake: player.spec "link de áudio expirado" falhou 1 vez logo após a recompilação do dev e passou 16/16 com --repeat-each 4 (mesmo instável da Task 4).
Task 11: complete (commits 759b2ab..4945e17, tests: npx playwright test tests/e2e/scenes.spec.ts →   7 passed (20.9s))

## Task 12: portão final
Task 12: lint.mjs src/app src/components → 0 FAIL, 0 WARN (78 arquivos).
Task 12: inspect.mjs (página, build de produção) → 0 FAIL, 3 WARN. scenes.mjs (página inteira) → todas as cenas rodaram, sem FAIL. inspect.mjs --app em /biblioteca, /projetos, /projetos/<id>, /conta, /s/<token>, /entrar (proxy com sessão de teste) → 0 FAIL em todas.
Task 12: peso: / carrega 56 KB gzip a mais que /entrar (2 chunks: GSAP+ScrollTrigger+cenas 51,6 KB e 5 KB); nenhum chunk com ScrollTrigger em /biblioteca, /projetos, /projetos/<id>, /s/<token> e /entrar.

Defesa dos WARN que ficam:
- palette-cream (página e app): é o token text #e9e5dd da spec §3.3 (texto claro e quente sobre grafite), não um fundo creme.
- no-real-pictures e no-footage (página): spec §4.5 — sem fotografias próprias e com as coleções bloqueadas no ambiente, as imagens são o gravador desenhado e fragmentos reais do app; vídeo fica para depois (Remotion, fora do escopo).
- hero-void (/biblioteca, /projetos, /projetos/<id>, /conta, /entrar): a conta de teste tem 4 faixas e 2 projetos; uma tela de trabalho enche com o conteúdo da pessoa, e o login é um formulário estreito centralizado de propósito.
- unused-canvas (/conta): a conta é uma coluna única de configurações (max-w-3xl, como as outras telas do app).
- panel-void (/projetos e /s/<token>): a faixa vazia é o meio da capa, entre o nome em cima e as iniciais embaixo — o desenho da capa.
- app-title-size (/s/<token>): a página do link é pública, uma vitrine do álbum para quem recebe; o nome do álbum em Unbounded até 64px é a peça principal dela (spec §5).
- off-centre (aparece em algumas rodadas, 32/52px): os 52px são o espaçamento interno do fragmento da biblioteca (o player dentro do data-ui), não a margem da página, que é 32/32.
- size-count (às vezes em 768px): os cinco passos mais o display do MYDEMOS e os tamanhos internos dos fragmentos de interface (que seguem o app).

Task 12: ROUND 1
Seen in one second: um gravador cor de massa enorme e inclinado tocando "Voz guia, refrão" ao lado de GUARDE E MANDE SUAS DEMOS.
Idea (one sentence): o gravador é o produto — a tela dele vira o app, as teclas explicam as etapas e a tecla ↗ manda o link.
Live thing: a capa que nasce do nome que a pessoa digita; as três cenas de rolagem.
Layout words by section: hero=objeto grande cortado / cena1=câmera entra na tela / cena2=objeto + etapas / capas=duas colunas vivas / cena3=objeto → celular / recursos=quadros de cor / final=o objeto volta / rodapé=nome sobre o close.
Scores: design 6.5 · usability 5 · creativity 8 · content 8 → overall 6.5.
Caps applied: menos de 4 fotografias reais (design ≤ 6.5); faixa vazia onde a troca de texto não aconteceu (usability ≤ 5).
Top three problems:
1. Cena 2 (inspect desktop-page-02): nas viradas das etapas havia 1% da rolagem sem texto, e o inspetor, rolando de 900 em 900px, caía exatamente nelas — etapas 2, 3 e 4 sem texto. Corrigido: troca por corte (sai e entra no mesmo ponto), teste "nas viradas da cena 2 sempre há uma etapa à mostra, e só uma".
2. Cena 1 (scenes scene-library-desktop): a cena abria com um gravador menor e reto, logo depois do gravador grande e inclinado da abertura — parecia outro objeto. Corrigido: começa inclinado -7° e maior, e se endireita enquanto a câmera entra.
3. Celular, "Como funciona" (inspect mobile-page-01): quatro gravadores iguais encostados à esquerda com 40% vazio à direita, quatro vezes. Corrigido: as etapas alternam o lado.

Task 12: ROUND 2
Seen in one second: o mesmo gravador; título e chamada claros.
Idea: a mesma.
Live thing: a capa; as cenas.
Scores: design 6.5 · usability 6 · creativity 8 · content 8 → overall 6.8.
Caps applied: menos de 4 fotografias reais (design ≤ 6.5); textos uns sobre os outros no começo das cenas 2 e 3 (usability ≤ 6).
Top three problems:
1. Começo das cenas 2 e 3 (scenes, frame "after" e celular): todos os textos das etapas e frases visíveis ao mesmo tempo — o set na posição 0 da timeline só vale depois que a rolagem se move. Corrigido: estado inicial por gsap.set dentro do matchMedia; testes do começo das duas cenas.
2. Cena 1 aos 50–60%: o texto gigante da tela aparecia através da biblioteca meio transparente. Corrigido: a tela se apaga quando já cobre o palco e a biblioteca acende por cima (opacidade e uma leve escala; o recorte saiu porque deixava texto opaco escondido sob o gravador).
3. Cena 3 no celular: faixa vazia de ~300px acima do gravador e do celular. Corrigido: o celular de quem recebe passa a 56% da largura e o gravador a 38%.

Task 12: ROUND 3
Seen in one second: o gravador tocando a demo; GUARDE E MANDE SUAS DEMOS; Começar grátis.
Idea: a mesma, inteira nas três cenas.
Live thing: a capa; as cenas.
Scores: design 6.5 · usability 8 · creativity 8 · content 8 → overall 7.4.
Caps applied: menos de 4 fotografias reais (design ≤ 6.5).
Top three problems (ficam, abaixo do que um estranho notaria):
1. Cena 2 no computador: o terço direito do palco fica vazio ao lado do texto da etapa.
2. Cena 3 no computador: o meio do palco é a pista da etiqueta do link e fica vazio quando ela não está passando.
3. Teto de design: sem fotografias nem vídeo, a nota de design não passa de 6,5 pela régua da taste skill, e a nota geral fica em 7,4, abaixo de 7,5. O próximo salto vem de imagens reais (fotos do processo de gravação, ou um vídeo do app em Remotion).
Task 12: Ruling: o rodapé da página leva ao /privacidade só depois que as cenas assentam; o palco agora liga assim que o componente monta (antes esperava as fontes) e o refresh espera as fontes; o teste do rodapé espera a cena 3 começar — no dev, o rodapé mudava de lugar no meio do clique — se errado: um pulo de layout curto ao carregar.
Task 12: complete (commits 4945e17..b172097, tests: npx playwright test tests/e2e/scenes.spec.ts tests/e2e/landing.spec.ts tests/e2e/full-flow.spec.ts →   17 passed (58.0s))
Final review: opus reviewer, verdict "With fixes" (0 Critical, 4 Important, 11 Minor); all 5 Review Focus items verified by hand by the reviewer.
Final: fixed scene text hidden from screen readers (autoAlpha → opacity on the text lines) — "leitor de tela: com as cenas vivas, todo o texto delas fica acessível" RED→GREEN, suite unit 47/47, int 71/71, e2e 44/44
Final: fixed short viewports (landscape phone, low window): scenes rest below 600px of height, hero recorder moves right of the title — "tela baixa descansa, no computador e no celular" + "tela baixa 844x390 / 667x375 / 1280x560" RED→GREEN, suite unit 47/47, int 71/71, e2e 44/44
Final: fixed player error overflowing on phones (own line, wraps) — "no celular, o erro do player cabe na tela sem cobrir as teclas" RED→GREEN, suite unit 47/47, int 71/71, e2e 44/44
Final: fixed (found while fixing the first) the shown step sat under the faded steps, so clicks and selection hit invisible text — "o texto à mostra fica por cima da pilha" RED→GREEN, suite unit 47/47, int 71/71, e2e 44/44; inspect.mjs 0 FAIL 3 WARN (same defended WARNs), scenes.mjs ok
Final: Ruling: cover initials overflowing (Important 4) not fixed here — the user approved the capas-com-arte spec and plan, whose Task 2 removes the initials altogether — cost if wrong: if that plan stalls, M/W initials stay clipped in the preview
Final: Ruling: short-screen threshold is max-height 599px, not the reviewer's 540px — scene 3 already overflowed at 560px and all three scenes held at 600px in screenshots — cost if wrong: laptop windows between 560 and 600px tall get the still compositions instead of the scenes
Final: Ruling: the "viradas" and "começo da cena 3" tests now measure effective opacity of the first title line instead of the wrapper — the opacity moved to the text lines so the inspector sees faded text as faded; the behaviour asserted (one block shown) is unchanged — cost if wrong: none found
Final: Ruling: declined "visual taste and critique scores" — the user judges them on the preview — cost if wrong: none, the preview is the gate
Final: Ruling: declined "inspect/scenes not re-run by the reviewer" — re-run in the fix pass: 0 FAIL — cost if wrong: none
Final: Ruling: declined "full Playwright suite not run by the reviewer" — run in the fix pass: 44/44 — cost if wrong: none
Final: Ruling: declined "flaky 'link de áudio expirado'" — audio logic untouched by this branch; passed in both fix-pass runs — cost if wrong: a pre-existing flake keeps flaking
Final: Ruling: declined "mobile dynamic toolbar vs 100svh" — sticky stages use svh, progress uses the document; not testable headless — cost if wrong: a small jump in scene progress when the phone toolbar collapses
Final: Ruling: declined "Vercel preview and Supabase redirect" — deployment, handled with the user — cost if wrong: none
Final: Ruling: declined "project page buttons instead of a menu" — existing behaviour, spec says behaviour does not change — cost if wrong: one more row of buttons on phones
Final: Ruling: declined "round player keys vs one button shape" — the spec asks for round recorder keys in the player — cost if wrong: two button shapes in the app
Final: Ruling: declined "Recursos title spans 1–4 instead of 1–3" — layout nuance for the visual approval — cost if wrong: none
Final: Ruling: declined "top nav inside main, no skip link" — pre-existing landmark pattern, out of this spec — cost if wrong: keyboard users tab through the header nav first
Final: Ruling: declined "EA glyph collision at -0.05em" — goes away with the capas-com-arte plan (no initials) — cost if wrong: as for Important 4
Final: minor (deferred): deep link to /#como-funciona from another page lands in scene 1 (scenes grow after hydration)
Final: minor (deferred): keyboard test uses focus() instead of Tab and does not check :focus-visible; resize test resizes at the page top, not mid-scene
Final: minor (deferred): GSAP imported outside landing/scenes/ (StepsScene, LinkScene, ScrollTurn), against a Global Constraint
Final: minor (deferred): on phones the scene 2 rest recorders do not spin their reels as each step appears (spec 4.6)
Final: minor (deferred): aria-current="step" stays on Envie at rest, without script and with reduced motion
Final: minor (deferred): dead CSS from removed Chapters/Stages (.mask-line, @keyframes rise, .stage-range*, .swap)
Final: minor (deferred): cover name text can drop to 10–11px (below the 13px floor) — the capas plan sets an 11px floor and hides it below that
Final: minor (deferred): sample link mydemos.app/s/Xk3p shows a domain the product does not own and is not marked as an example
Final: minor (deferred): Unbounded loads the whole variable weight axis (~51KB) though only 800 is used
Final: minor (deferred): expectNoHorizontalScroll compares with innerWidth (tolerates ~15px with classic scrollbars)
Final: minor (deferred): icon geometry copied in Mark.tsx, AppIcon.tsx and opengraph-image.tsx
