# SDD ledger — plan: docs/superpowers/plans/2026-10-25-demos-mvp.md

Spec: docs/superpowers/specs/2026-10-25-demos-app-design.md
Setup: Ruling: trabalho no branch feat/mvp no próprio checkout, sem worktree — repo novo só com docs, container efêmero; o branch já protege main — custo se errado: nenhum (main intacto).
Setup: Ruling: .superpowers/ ignorado via .git/info/exclude (não via .gitignore) para não poluir o repo — custo se errado: nenhum.
Setup: Docker daemon iniciado manualmente (dockerd) neste container.

## Pre-flight (interfaces compartilhadas)
| Produz | Consome | O quê | Achado |
|---|---|---|---|
| T2 | T6,T8,T9,T10,T12 | validateUpload, titleFromFilename, contentDisposition, MESSAGES, canAccessSharedTrack, types | consistente |
| T3 | T6,T8,T13 | create_upload(p_title,p_ext,p_mime,p_size,p_project_id), storage_used(), updated_at trigger | consistente |
| T4 | T6,T7,T8,T9,T13 | storageKeys, presignPut/Get, headObject, putFile, deleteObjects, deletePrefix | consistente |
| T5 | T6–T13 | requireUser, json/apiError, adminClient, loginViaMagicLink | consistente |
| T6 | T7 | scheduleProcessing → processTrack (stub em T6) | consistente |
| T8/T9 | T10,T12 | rotas tracks/projects/share-links/s | consistente |
| T11 | T12 | PlayableTrack, usePlayer, PlayerProvider | consistente (página pública monta seu próprio Provider) |
| T10 | T12 | TrackMenu item Compartilhar oculto até T12 | consistente |

## Tasks
Task 1: Ruling: next.config sem cacheComponents/partialPrefetching (padrão do create-next-app 16.4) — o app usa API JSON + páginas dinâmicas clássicas; Cache Components exigiria Suspense em toda leitura de cookie — custo se errado: perder prefetch instantâneo, irrelevante no MVP.
Task 1: Ruling: sem next/font/google (fonte do sistema) — evita dependência de rede no build — custo se errado: só estética.
Task 1: Ruling: sem postcss.config.mjs — o scaffold 16.4 usa @tailwindcss/turbopack (loader) no lugar do PostCSS — custo se errado: nenhum (build verde).
Task 1: Ruling: Playwright usa PW_CHROMIUM_PATH=/opt/pw-browsers/chromium quando definido — a revisão pré-instalada (1243) difere da esperada por 1.64.1 (1248); proibido reinstalar navegador — custo se errado: nenhum fora deste ambiente.
Task 1: Ruling: vitest.config.mts (ESM) em vez de .ts — elimina aviso do loader nativo do Vite — custo se errado: nenhum.
Task 1: complete (commits c6f373d..227a340, tests: bash -c 'npm run test:unit && npx playwright test landing && npm run lint' → > eslint)
Task 2: complete (commits 227a340..16dc752, tests: npm run test:unit →    Duration  310ms (import 45%, transform 20%, tests 18%, worker 16%, environment 1%))
Task 3: Ruling: RustFS (rustfs/rustfs, container demos-s3) no lugar do MinIO — imagem minio/minio não existe mais no Docker Hub e quay.io é bloqueado; RustFS é compatível com S3 — custo se errado: diferenças de S3 só aparecem em teste; o R2 real é validado no deploy.
Task 3: Ruling: criação do bucket de teste vai para a Task 4 (global-setup), junto da instalação do @aws-sdk — custo se errado: nenhum.
Task 3: Ruling: variáveis carregadas por setupFiles (tests/helpers/env.ts) em cada worker, além do globalSetup — env do globalSetup não chega aos workers — custo se errado: nenhum.
Task 3: Ruling: dev-services.sh gera .env.local além de .env.test — `next dev` (E2E) não lê .env.test — custo se errado: nenhum (ambos gitignored, só serviços locais).
Task 3: Ruling: teste extra "B não coloca a própria faixa no projeto de A" + WITH CHECK de projeto na policy de UPDATE de tracks — sem isso a faixa de B apareceria no link público do projeto de A (spec §1: ninguém altera dados de outro) — custo se errado: nenhum.
Task 3: Ruling: CHECK de original_ext na tabela — create_upload é chamável direto via PostgREST; evita chaves com extensões arbitrárias — custo se errado: nenhum.
Task 3: complete (commits 16dc752..6bca0f1, tests: npm run test:int -- db →    Duration  1.95s (tests 94%, import 3%, transform 1%))
Task 4: Ruling: sem `import "server-only"` — o pacote não está instalado (fora da lista de dependências) e quebraria o Vitest; o módulo só é importado por código de servidor e as chaves não têm prefixo NEXT_PUBLIC_ — custo se errado: um import acidental em componente cliente não falharia no build.
Task 4: Ruling: requestChecksumCalculation/responseChecksumValidation = WHEN_REQUIRED — os checksums automáticos do SDK v3 recente entram na URL pré-assinada e o PUT do navegador não os envia (incompatibilidade conhecida com R2) — custo se errado: nenhum.
Task 4: complete (commits 6bca0f1..d7dc5d1, tests: npm run test:int -- r2 →    Duration  705ms (tests 60%, import 26%, transform 12%, setup 2%, worker 1%))
Task 4: nota: correção de tipo no teste (commit pós-ledger) — tsc --noEmit verde.
Task 5: Ruling: requireUser lê os cookies do header Cookie da própria Request (parseCookieHeader) em vez de next/headers — torna as rotas testáveis chamando o handler direto e funciona igual em produção; a renovação de sessão fica no proxy (matcher inclui /api exceto /api/s e /api/cron) — custo se errado: sessão expirada numa chamada /api sem passar pelo proxy daria 401 até o próximo request.
Task 5: Ruling: additional_redirect_urls com glob "http://localhost:3000/auth/callback**" — o callback leva ?next= e o match exato falharia — custo se errado: nenhum (produção configura no painel, README cobre).
Task 5: Ruling: /entrar mostra erro se ?erro=1 (callback falhou) e o callback só aceita next relativo (evita redirecionamento aberto) — custo se errado: nenhum.
Task 5: Ruling: página /biblioteca provisória (só o título) para o E2E de login; substituída na Task 10 — custo se errado: nenhum.
Task 5: complete (commits 6bf3806..b808376, tests: bash -c 'npm run test:int -- auth && npx playwright test login' →   2 passed (7.4s))
Task 6: Ruling: POST /api/uploads e /retry devolvem também `contentType` — a URL pré-assinada fixa o Content-Type e o navegador precisa enviar exatamente o mesmo no PUT (Task 10 consome) — custo se errado: nenhum.
Task 6: Ruling: novo módulo src/lib/tracks/store.ts (getOwnTrack, uploadContentType), usado por todas as rotas /api/tracks/:id — evita repetir a leitura com RLS — custo se errado: nenhum.
Task 6: Ruling: complete com status ≠ uploading responde 409 invalid_state; retry em ready/processing responde 409 not_retryable — a spec não define, o plano só cobre invalid_audio — custo se errado: nenhum.
Task 6: complete (commits b808376..f6bf8d2, tests: npm run test:int -- uploads →    Duration  2.94s (tests 92%, import 6%, transform 2%))
Task 7: Ruling: transcodeToMp3 devolve durationSeconds `number | null` (plano dizia number) — ffmpeg pode não informar a duração; a coluna aceita null e o DTO já é nullable — custo se errado: faixa sem duração exibida.
Task 7: Ruling: classifyFfmpegFailure também reconhece "moov atom not found" (m4a corrompido) como invalid_audio — custo se errado: arquivo corrompido apagado em vez de "tentar de novo".
Task 7: Ruling: fixtures gerados (não versionados); global-setup do Vitest roda make-fixtures.sh — custo se errado: nenhum.
Task 7: build verificado: .nft.json da rota complete inclui ffmpeg-static/ffmpeg.
Task 7: complete (commits f6bf8d2..56f481a, tests: bash -c 'npm run test:unit -- transcode && npm run test:int -- process' →    Duration  2.43s (tests 87%, import 9%, transform 3%))
Task 8: Ruling: novo módulo src/lib/projects.ts (toProjectDTO, getOwnProject, parseProjectName, PROJECT_COLUMNS com tracks(count)) — compartilhado pelas rotas de projeto e pelo PATCH de faixa — custo se errado: nenhum.
Task 8: Ruling: download do dono responde 409 not_available quando o original não existe (uploading ou invalid_audio); play responde 409 not_playable; busca escapa % _ \ no ilike — a spec não define esses casos — custo se errado: nenhum.
Task 8: Ruling: teste extra "renomear mantém acentos e emoji" e "tocar faixa pronta usa a versão leve" (Review Focus 2 no caminho da API) — custo se errado: nenhum.
Task 8: complete (commits 56f481a..8c1c449, tests: npm run test:int -- library →    Duration  4.37s (tests 94%, import 4%, transform 2%))
Task 9: Ruling: getSharedItem recusa token fora do formato (22 chars url-safe) sem consultar o banco; link de faixa cuja faixa não está pronta devolve item com tracks [] (a página mostra o título sem player) — custo se errado: nenhum.
Task 9: Ruling: toShareLinkDTO/ShareLinkRow ficam em src/lib/share/server.ts junto de getSharedItem — custo se errado: nenhum.
Task 9: complete (commits 8c1c449..fcd72b2, tests: npm run test:int -- share →    Duration  2.94s (tests 91%, import 6%, transform 2%))
Task 10: Ruling: useUploader não recebe onChange; dispara o evento LIBRARY_CHANGED, que useTracks e StorageBar escutam — o plano criava dependência circular (useTracks precisa do estado do uploader e vice-versa) — custo se errado: nenhum.
Task 10: Ruling: polling só enquanto há faixa em "processing" ou envio deste aparelho; faixa "uploading" sem progresso local aparece como "Envio interrompido" (sem polling) — o plano pedia polling também em "uploading", o que faria polling por 24 h em envios abandonados — custo se errado: nenhum.
Task 10: Ruling: scripts/setup-bucket.mjs cria o bucket local e aplica CORS (PUT/GET/HEAD para NEXT_PUBLIC_SITE_URL); dev-services.sh o chama — sem CORS o PUT do navegador falha — custo se errado: nenhum; README cobre o CORS do R2.
Task 10: Ruling: menu da faixa é uma folha (Modal) em vez de popover; o botão "Excluir projeto" fica na página do projeto; o projeto aceita "+ Enviar" direto nele — custo se errado: só UX.
Task 10: Ruling: componentes extras src/components/ui/{Modal,Toast}.tsx, src/components/nav/navItems.tsx, src/components/tracks/useTracks.ts, src/lib/client/api.ts — custo se errado: nenhum.
Task 10: complete (commits fcd72b2..2931e4f, tests: npx playwright test library →   2 passed (15.7s))
Task 11: Ruling: teste E2E do player usa fixture long.wav (30 s) em vez de tone (3 s) — com 3 s a faixa acabaria antes da navegação e o teste daria falso negativo — custo se errado: nenhum.
Task 11: Ruling: Player expõe também `error` e MiniPlayer aceita `withNav` (página pública sem barra inferior); src/components/player/playable.ts (ownerPlayable) — custo se errado: nenhum.
Task 11: Ruling: falhas de carregamento do áudio só são tratadas no evento "error" (uma nova URL por faixa); a rejeição do play() só mostra erro se for NotAllowedError — corrigiu mensagem de erro presa após a renovação (teste E2E pegou) — custo se errado: nenhum.
Task 11: helpers E2E extraídos para tests/helpers/e2e-actions.ts (library.spec passou a importar).
Task 11: complete (commits 2931e4f..607ad50, tests: bash -c 'npm run test:unit -- queue && npx playwright test player library' →   4 passed (28.2s))
Task 12: Ruling: chaves da janela de compartilhar atualizam na hora (otimista) e voltam se o PATCH falhar — controladas pelo estado do servidor, pareciam não responder ao toque (teste E2E pegou) — custo se errado: nenhum.
Task 12: Ruling: metadataBase no layout raiz + openGraph.images explícito em /s/[token] — o openGraph da página substitui o da raiz e a prévia ficava sem imagem (verificado na captura; asserção og:image adicionada ao E2E, RED→GREEN) — custo se errado: nenhum.
Task 12: Ruling: página pública em componente cliente SharedView (com PlayerProvider próprio) + not-found.tsx do segmento; getSharedItem deduplicado com React cache() entre metadata e página — custo se errado: nenhum.
Task 12: complete (commits 607ad50..8705d4d, tests: npx playwright test share →   2 passed (20.4s))
Task 13: Ruling: E2E extra tests/e2e/account.spec.ts (excluir conta com EXCLUIR; sair) — o plano só tinha integração, mas a tela /conta é nova — custo se errado: nenhum.
Task 13: Ruling: seedTrack aceita createdAt/updatedAt na inserção — o trigger reescreve updated_at em UPDATE — custo se errado: nenhum.
Task 13: Ruling: cron sem CRON_SECRET configurado responde 401 sempre (não roda aberto) — custo se errado: limpeza não roda até configurar o segredo (README cobre).
Task 13: complete (commits 8705d4d..b130277, tests: bash -c 'npm run test:int -- account cleanup && npx playwright test account' →   2 passed (8.0s))
Task 14: Ruling: ícone compartilhado em src/components/AppIcon.tsx + src/app/apple-icon.tsx (180 px) e appleWebApp no layout — o iPhone usa apple-touch-icon ao adicionar à tela inicial — custo se errado: nenhum.
Task 14: Ruling: leitura do IndexedDB em src/lib/client/shared-files.ts; o service worker limpa os arquivos anteriores a cada novo compartilhamento — custo se errado: compartilhar duas vezes sem enviar descarta o primeiro lote.
Task 14: Ruling: teste extra "sem login, /enviar pede para entrar e retoma" (spec §7 PWA) — custo se errado: nenhum.
Task 14: complete (commits b130277..c5f2fe7, tests: npx playwright test pwa →   4 passed (16.6s))
Task 15: Ruling: componentes LegalFooter/LegalPage compartilhados; teste de páginas legais no full-flow.spec (RED→GREEN); o teste do fluxo completo já passou na primeira execução porque cobre funcionalidades das Tasks 10–12 — custo se errado: nenhum.
Task 15: Ruling: README em passos para não técnicos (Supabase, Google, Resend, R2 + CORS, Vercel) e aviso honesto sobre gravação do áudio sem download — custo se errado: caminhos de menu dos painéis podem mudar de nome.
Task 15: verificação final: lint + tsc + build + unit 30/30 + integração 62/62 + E2E 17/17.
Task 15: complete (commits c5f2fe7..461fc7e, tests: npx playwright test full-flow →   2 passed (17.7s))
Final: revisor (modelo fable) caiu duas vezes com API 500 no meio da revisão; novo revisor despachado no modelo opus.

## Revisão final (revisor opus) — Ready to merge: With fixes. Critical: nenhum.
Final: re-grade: Important #1 (upload URL reutilizável/sem limite real → burla de cota e 200 MB) mantido Important.
Final: re-grade: Important #2 (player toca áudio errado / fila para em faixa não tocável) mantido Important.
Final: re-grade: Important #3 (/enviar descarta arquivos em falha) mantido Important.
Final: re-grade: Minor #4 → Important — DELETE direto em tracks via PostgREST deixa arquivos fora da cota (mesma classe de abuso do #1); corrida DELETE×processTrack deixa MP3 órfão (Review Focus 3).
Final: re-grade: Minor #7 → Important — playlist HLS/concat disfarçada de .m4a faz o ffmpeg buscar URLs arbitrárias (SSRF cego) e o stderr logado expõe URL assinada; correção pequena.
Final: minor (deferred): #5 faixa presa em "Processando…" até o cron diário; retry recusa processing antigo; polling de 3 s sem backoff.
Final: minor (deferred): #6 uploadContentType assina qualquer type/subtype (original servido como text/html no domínio do R2).
Final: minor (deferred): #8 link mágico (PKCE) falha se aberto em outro navegador (Gmail in-app no iOS, PWA no iOS) — sugerir código por email.
Final: minor (deferred): #9 "Tentar de novo" pede o arquivo mesmo quando ele já chegou ao armazenamento.
Final: minor (deferred): #10 "Baixar original" oferecido quando o original não existe (falha de cota no complete).
Final: minor (deferred): #11 renovação de URL só uma vez por faixa (flag retried não reseta).
Final: minor (deferred): #12 biblioteca aberta offline fica em branco sem "Sem conexão".
Final: minor (deferred): #13 listas limitadas a 1000 linhas (max_rows) sem paginação.
Final: minor (deferred): #14 ids não-UUID geram 500 em vez de 400/404.
Final: minor (deferred): #15 duas idas ao Supabase Auth por requisição (proxy + requireUser); README sem nota de região Vercel×Supabase.
Final: minor (deferred): #16 lacunas de teste: MIME vazio pelo caminho /api/uploads; full-flow "download bloqueado" usa id "x".
Final: minor (deferred): #17 rustfs:latest sem versão fixa; bg-black/60 fora dos tokens; cleanup ignora erro do delete; StorageBar não atualiza após conversão.
Final: Ruling: rate limiting fica fora — spec §12 exclui explicitamente — custo se errado: abuso de volume até adicionar.
Final: Ruling: faixas com falha continuam contando na cota até serem apagadas — fórmula da spec §4 conta todas as linhas; a pessoa vê a faixa e pode excluir — custo se errado: alguns MB presos.
Final: Ruling: excluir conta sem novo login — spec define a confirmação digitando EXCLUIR — custo se errado: sessão roubada poderia apagar a conta.
Final: Ruling: Renomear/Mover continuam disponíveis em faixa invalid_audio — inofensivo; a spec pedia "só excluir" — custo se errado: só UX.
Final: Ruling: nomes de download > 255 bytes ou reservados do Windows (CON, NUL) — navegadores truncam/sanitizam; casos do Review Focus 2 passam — custo se errado: nome estranho raro.
Final: Ruling: foco preso em modal / polimento de leitor de tela — além da regra de 44 px da spec — custo se errado: acessibilidade parcial.
Final: Ruling: CSP e outros headers de segurança — fora da spec; app não renderiza HTML de usuário — custo se errado: defesa em profundidade menor.
Final: Ruling: posições duplicadas após movimentos simultâneos — se corrigem no próximo reorder — custo se errado: ordem trocada momentânea.
Final: Ruling: segundo compartilhamento substitui lote não enviado no IndexedDB — já decidido na Task 14 — custo se errado: perder primeiro lote não enviado.
Final: Ruling: service worker instalado também para visitantes de /s/* — inofensivo (só trata POST /share-target) — custo se errado: nenhum.
Final: Ruling: quem recebe o link pode gravar o áudio — README avisa — custo se errado: nenhum além do aviso.
Final: Ruling: MP3 curto marcado pronto após leitura HTTP cortada — especulativo; parcialmente mitigado pela correção do ffmpeg — custo se errado: prévia incompleta (original intacto).
Final: fixed Important #1 (burla de cota/200 MB por URL de upload reutilizável) — envio vai para uploads/{u}/{t}.ext; complete confere tamanho (≤200 MB), finalize_upload (nova função com a trava do perfil) confere cota com tamanho real, e CopyObject com If-Match copia exatamente o arquivo conferido para originals/; cron apaga uploads/ com +24 h — testes "arquivo real acima de 200 MB…", "reenviar pela mesma URL…não troca o original", "finalize_upload recusa…", "apaga envios temporários…" RED→GREEN, suíte de integração 69/69.
Final: fixed Important #4 (re-graded) — DELETE direto em tracks revogado (migration 0002); rota DELETE apaga a linha primeiro (admin) e depois original + preview + staging pelas chaves conhecidas — testes "A não apaga faixa direto pelo banco", "excluir durante a conversão também apaga o MP3" RED→GREEN, suíte 69/69.
Final: Ruling: mudanças de banco em nova migration 20261025000002 (não editar a 0001, que o usuário já pode ter aplicado no Supabase) — custo se errado: nenhum.
Final: fixed Important #7 (re-graded), parte do log — stderr do ffmpeg passa por redactUrls antes do console.error — teste "URLs assinadas somem do log" RED→GREEN, unit 30/30 transcode 5/5, process 6/6.
Final: Ruling: parte SSRF do #7 não se reproduz — teste com servidor local mostra 0 requisições: o ffmpeg 7.0.2 só detecta HLS com extensão .m3u8/mime HLS e o concat usa safe=1; o teste fica como guarda de regressão, sem format_whitelist (não havia RED) — custo se errado: se a versão do ffmpeg mudar, o teste acusa.
Final: fixed Important #2 (player) — fila montada só com faixas tocáveis (playableQueue); player para e limpa o áudio antes de buscar a próxima URL, ignora carregamentos atrasados (loadSeq) e, na reprodução automática, pula a faixa que não carrega — testes "a fila só leva faixas que podem tocar", "a fila pula faixas que não podem tocar", "no link público, faixa excluída… é pulada" RED→GREEN; player E2E 4/4, unit 31/31.
Final: fixed Important #3 (/enviar descarta arquivos) — useUploader.upload devolve resultado por arquivo (opção notify:false); /enviar só limpa e sai quando tudo foi enviado, guarda os que falharam no IndexedDB (replaceSharedFiles), mostra o motivo e "Tentar de novo", e mostra o progresso — teste "se um arquivo recebido falha, /enviar mantém esse arquivo e mostra o motivo" RED→GREEN.
Final: suíte completa após o ciclo de correções: lint + tsc + build + unit 32/32 + integração 70/70 + E2E 20/20.
