# Demos — Design (MVP)

Data: 2026-10-25
Status: aguardando revisão

## 1. Objetivo

Web app público, mobile-first, onde cantores, músicos e produtores guardam suas demos de áudio num só lugar em vez de deixá-las soltas no WhatsApp. A pessoa sobe o arquivo, dá o nome que quiser, organiza por projeto/álbum, ouve de qualquer lugar (principalmente pelo celular) e gera um link para mostrar a demo a outras pessoas, com download opcional controlado pelo dono.

### O que foi decidido com o usuário

| Tema | Decisão |
|------|---------|
| Público | Produto público, aberto a qualquer pessoa |
| Cobrança | Grátis, com limite de espaço por conta (2 GB). Planos pagos ficam para depois |
| Qualidade | Guardar o original intacto e gerar sempre uma versão MP3 leve para tocar |
| Login | Google e link mágico por email |
| Plataforma | Site instalável (PWA) agora; app de loja depois, reutilizando a mesma API |
| Extras | Nenhum no MVP (sem versões, anotações ou colaboradores) |
| Arquitetura | Next.js na Vercel + Supabase (Auth e Postgres) + Cloudflare R2 (arquivos) |
| Compartilhar do WhatsApp | Sim, no Android, via Web Share Target |

### Critérios de sucesso

- Uma pessoa entra com Google pelo celular, sobe um WAV e ouve a versão leve em menos de 1 minuto após o fim do upload (para arquivos de até 50 MB).
- Ela organiza demos em projetos, gera um link e quem recebe ouve numa aba anônima sem criar conta.
- O download pelo link só funciona quando o dono permitiu, e isso é garantido no servidor.
- Nenhum usuário consegue ver, tocar, baixar, alterar ou apagar dados de outro usuário.
- Um upload só é aceito se o original couber no espaço restante da conta. A versão leve, gerada depois, entra na conta, mas não bloqueia nem apaga uma faixa já enviada.

## 2. Arquitetura

### Peças

- **Next.js (App Router, TypeScript, Tailwind) na Vercel**: telas e API. Toda a lógica de negócio fica em route handlers `/api/...` que respondem JSON. Server Actions não são usadas para mutações, porque o futuro app nativo precisa chamar as mesmas rotas.
- **Supabase**: Auth (Google OAuth e link mágico) e Postgres com Row Level Security.
- **Cloudflare R2**: um bucket privado. O app acessa via API compatível com S3 usando URLs pré-assinadas.
- **ffmpeg** (binário estático empacotado na função da Vercel): converte para MP3 e valida que o arquivo é áudio.
- **Envio de email**: SMTP próprio (ex.: Resend) configurado no Supabase Auth. O SMTP padrão do Supabase não envia para usuários públicos, então o link mágico depende disso.

### Autenticação da API

As rotas aceitam a sessão do Supabase por cookie (web) **ou** pelo header `Authorization: Bearer <access_token>` (futuro app nativo). As rotas do dono usam um cliente Supabase com o token do usuário, então a RLS se aplica. A service role key só é usada no servidor em três lugares: rotas públicas de compartilhamento, cron de limpeza e exclusão de conta.

### Chaves no R2

- Original: `originals/{userId}/{trackId}.{ext}`
- Versão leve: `previews/{userId}/{trackId}.mp3`

### Validade das URLs pré-assinadas

| Uso | Validade |
|-----|----------|
| Upload (PUT) | 15 min |
| Tocar (GET da versão leve) | 1 h |
| Download (GET do original, `Content-Disposition: attachment`) | 5 min |

## 3. Fluxo de upload e processamento

1. **Pedido**: `POST /api/uploads` com `{ filename, size, mimeType, projectId? }`.
   - Valida a extensão: `mp3, wav, m4a, aac, flac, aif, aiff, ogg, opus`. Valida também o tamanho (até 200 MB).
   - Uma função do Postgres (`create_upload`) trava a linha do perfil (`SELECT ... FOR UPDATE`), confere `espaço usado + size <= limite` e cria a faixa com status `uploading`, tudo numa transação. Isso evita que uploads em paralelo furem o limite.
   - Responde `{ trackId, uploadUrl }`. O título inicial é o nome do arquivo sem extensão.
2. **Envio**: o navegador faz um PUT direto no R2 (XHR, com barra de progresso). O arquivo não passa pela Vercel.
3. **Conclusão**: `POST /api/tracks/:id/complete`.
   - Faz um `HEAD` no R2 e confere se o objeto existe. O tamanho real substitui o declarado. Se o real passar do limite da conta, apaga o objeto e marca `failed`.
   - Muda o status para `processing` e agenda o processamento com `after()` (roda depois da resposta, na mesma função, com `maxDuration = 300`).
4. **Processamento**:
   - O ffmpeg lê o original pela URL pré-assinada e gera um MP3 de 128 kbps, 44,1 kHz e estéreo (sempre, qualquer que seja o formato de origem). Também mede a duração.
   - Sobe o MP3 para `previews/` e grava `preview_key`, `preview_size_bytes`, `duration_seconds` e `status = ready`.
   - Se o ffmpeg não reconhecer o arquivo como áudio, apaga o original no R2 e grava `status = failed` com `failure_reason = 'invalid_audio'`.
   - Qualquer outro erro grava `status = failed` com `failure_reason = 'processing_error'`.
5. **Tentar de novo**: `POST /api/tracks/:id/retry`.
   - Se a faixa está `uploading` ou o original não existe, devolve uma nova `uploadUrl`.
   - Se está `failed` por `processing_error`, reprocessa.

## 4. Dados

### Tabelas

**profiles**
- `id` (uuid, = `auth.users.id`), `display_name`, `storage_limit_bytes` (bigint, padrão 2147483648 = 2 GB), `created_at`
- Criado por trigger quando um usuário é criado no Auth.

**projects**
- `id`, `user_id`, `name` (1–100 caracteres), `created_at`

**tracks**
- `id`, `user_id`, `project_id` (nullable, `ON DELETE SET NULL`), `title` (1–200 caracteres), `position` (int, ordem dentro do projeto)
- `status` (`uploading | processing | ready | failed`), `failure_reason` (nullable)
- `original_key`, `original_ext`, `original_mime`, `original_size_bytes`
- `preview_key` (nullable), `preview_size_bytes` (nullable), `duration_seconds` (nullable)
- `created_at`, `updated_at`

**share_links**
- `id`, `user_id`, `token` (unique, 22 caracteres, nanoid), `track_id` (nullable), `project_id` (nullable)
- `is_active` (padrão true), `allow_download` (padrão false), `created_at`
- CHECK: exatamente um entre `track_id` e `project_id` preenchido.
- UNIQUE parcial por `track_id` e por `project_id`: um link por item. Compartilhar de novo devolve o mesmo link.
- `ON DELETE CASCADE` a partir da faixa ou do projeto.

### Espaço usado

`storage_used(user_id)` = soma de `original_size_bytes + coalesce(preview_size_bytes, 0)` de todas as faixas do usuário, inclusive as em `uploading`, que contam pelo tamanho declarado. O valor é calculado na hora, sem contador armazenado. Há índice em `tracks(user_id)`.

### RLS

Habilitada em todas as tabelas. Em `profiles`, `projects`, `tracks` e `share_links`, o usuário só faz SELECT/INSERT/UPDATE/DELETE onde `user_id = auth.uid()` (ou `id = auth.uid()` em `profiles`). O usuário não pode alterar `storage_limit_bytes`, `status`, chaves nem tamanhos diretamente; esses campos só mudam pelas rotas do servidor ou por funções `SECURITY DEFINER`.

## 5. API (route handlers)

| Método e rota | Função |
|---------------|--------|
| `POST /api/uploads` | Cria a faixa e devolve a URL de upload |
| `POST /api/tracks/:id/complete` | Confirma o upload e dispara o processamento |
| `POST /api/tracks/:id/retry` | Nova URL de upload ou reprocessamento |
| `GET /api/tracks?q=&projectId=` | Lista as faixas do usuário (busca por título) |
| `PATCH /api/tracks/:id` | Muda título e/ou projeto (ao mudar de projeto, a faixa vai para o fim da lista) |
| `DELETE /api/tracks/:id` | Apaga os objetos no R2 e a faixa |
| `GET /api/tracks/:id/play` | `{ url }` da versão leve. Se ela ainda não existe (`processing` ou `failed/processing_error`), devolve o original |
| `GET /api/tracks/:id/download` | 302 para o original (só o dono) |
| `GET /api/projects` / `POST /api/projects` | Lista e cria projetos |
| `PATCH /api/projects/:id` / `DELETE /api/projects/:id` | Renomeia e exclui (as faixas vão para "Sem projeto") |
| `POST /api/projects/:id/reorder` | `{ trackIds: [...] }` grava a nova ordem |
| `POST /api/share-links` | `{ trackId }` ou `{ projectId }`: cria o link ou devolve o existente |
| `PATCH /api/share-links/:id` | `{ isActive?, allowDownload? }` |
| `GET /api/s/:token/play/:trackId` | `{ url }` para tocar no link público |
| `GET /api/s/:token/download/:trackId` | 302 para o original ou 403 |
| `GET /api/me` | Perfil, espaço usado e limite |
| `DELETE /api/me` | Exclui a conta e todos os arquivos |
| `GET /api/cron/cleanup` | Limpeza diária (protegida por `CRON_SECRET`) |

As rotas públicas `/api/s/...` só respondem se o token existe, o link está ativo, a faixa pertence ao item compartilhado (a própria faixa ou uma faixa do projeto) e a faixa está `ready`. Para download, `allow_download` também precisa ser `true`. Qualquer falha devolve 403 para download e 404 para tocar.

O nome do arquivo baixado é `{título}.{original_ext}`, sem caracteres inválidos, com `filename*=UTF-8''...` para acentos.

## 6. Compartilhamento

- URL pública: `/s/{token}`, renderizada no servidor.
  - **Faixa**: título, duração e player.
  - **Projeto**: nome do projeto e lista das faixas `ready` em `position`, tocando em sequência.
  - Botão **Baixar** em cada faixa só quando `allow_download = true`.
- Link inativo ou inexistente: página "Este link não está mais disponível" com status 404.
- `<meta name="robots" content="noindex">` e header `X-Robots-Tag: noindex` nas páginas `/s/*`.
- Open Graph: `og:title` com o nome da faixa ou do projeto, `og:description` "Demo compartilhada no Demos" e uma imagem estática padrão, para a prévia aparecer no WhatsApp.
- Desativar um link bloqueia novas visitas na hora. URLs de tocar já emitidas valem até expirar (no máximo 1 h).

## 7. Telas

| Rota | Conteúdo |
|------|----------|
| `/` | Apresentação curta e botão "Entrar". Usuário logado é redirecionado para `/biblioteca` |
| `/entrar` | "Entrar com Google" e campo de email para o link mágico |
| `/biblioteca` | Todas as faixas (mais recentes primeiro), busca, botão "+ Enviar", barra de espaço usado |
| `/projetos` | Lista de projetos com número de faixas e botão "Novo projeto" |
| `/projetos/[id]` | Faixas na ordem, botões ↑ ↓, "Compartilhar projeto", renomear e excluir projeto |
| `/conta` | Espaço usado, sair, excluir conta (com confirmação digitando "EXCLUIR") |
| `/s/[token]` | Página pública |
| `/enviar` | Destino do Share Target: mostra os arquivos recebidos e envia para a biblioteca |
| `/privacidade`, `/termos` | Textos simples, exigidos pela LGPD e pela verificação do Google OAuth |

- **Menu ⋯ da faixa**: renomear, mover para projeto, compartilhar, baixar original, excluir (com confirmação).
- **Janela de compartilhar**: link, "Copiar link", `navigator.share` quando disponível e as chaves "Permitir download" e "Link ativo".
- **Navegação**: barra inferior no celular (Biblioteca, Projetos, Conta) e barra lateral a partir de 768px.
- **Player global**: fica no layout das telas logadas e continua tocando entre páginas. Mini player acima da barra inferior com play/pause, barra de progresso arrastável, anterior e próxima (dentro da lista que originou o play). Integra com a Media Session API para os controles na tela de bloqueio.
- **Visual**: tema escuro único, pt-BR, layout a partir de 375px, alvos de toque de no mínimo 44px.

### PWA e Share Target (Android)

- `manifest.webmanifest` com nome, ícones, `display: standalone` e `share_target` (`POST`, `multipart/form-data`, aceitando `audio/*`).
- Um service worker intercepta o POST do share target, guarda os arquivos no IndexedDB e redireciona para `/enviar`. A página `/enviar` lê os arquivos e segue o fluxo normal de upload direto para o R2. O arquivo não passa pela Vercel, que limita o corpo da requisição a 4,5 MB.
- Se a pessoa não estiver logada, `/enviar` pede login e retoma depois, com os arquivos ainda no IndexedDB.
- Fora isso, o service worker não faz cache offline.

## 8. Limpeza (cron diário)

- Faixas em `uploading` há mais de 24 h: apaga o objeto no R2 (se existir) e a linha.
- Faixas em `processing` há mais de 15 min: muda para `failed` com `processing_error`.

## 9. Exclusão de conta

`DELETE /api/me` apaga todos os objetos com prefixo `originals/{userId}/` e `previews/{userId}/` no R2 e depois apaga o usuário no Auth. As tabelas apagam em cascata.

## 10. Erros (o que a pessoa vê)

| Situação | Comportamento |
|----------|---------------|
| Formato não aceito ou acima de 200 MB | Recusado antes do envio (checado no app e no servidor) |
| Espaço acabou | Recusado antes do envio: "Seu espaço acabou (2 GB). Apague algumas demos para liberar espaço." |
| Upload interrompido | Faixa mostra "Envio interrompido" com "Tentar de novo" |
| Conversão falhou | Faixa mostra "Falhou" com "Tentar de novo" |
| Arquivo não é áudio | Faixa mostra "Este arquivo não é um áudio válido" e só oferece excluir |
| URL de tocar expirou | O player pede uma nova URL e retoma da mesma posição |
| Sem internet | Aviso "Sem conexão" |
| Link público inválido ou desativado | Página "Este link não está mais disponível" |

## 11. Testes

Os testes são escritos antes do código (TDD).

- **Unitários (Vitest)**: validação de formato e tamanho, regra `canDownload`, geração de token, montagem do `Content-Disposition` com acentos e cálculo de espaço.
- **Banco**: testes contra um Supabase local (CLI) provando que:
  - o usuário A não lê, altera nem apaga dados do usuário B;
  - `create_upload` recusa quando o limite seria ultrapassado, inclusive com duas chamadas simultâneas;
  - o usuário não altera `storage_limit_bytes`, `status` nem os tamanhos.
- **Processamento**: um WAV pequeno de fixture vira MP3 com a duração correta. Um PDF renomeado para `.wav` termina em `failed/invalid_audio` com o original apagado.
- **Rotas públicas**: link inativo dá 404/403. Download com `allow_download = false` dá 403. Uma faixa de outro projeto acessada pelo token de um projeto dá 403.
- **E2E (Playwright, viewport 375px)**: entrar → enviar → tocar → compartilhar → abrir em contexto anônimo → download bloqueado → liberar → download funciona → desativar → página indisponível.

## 12. Fora do escopo do MVP

Planos pagos e cobrança, versões de faixa, anotações (letra, BPM, tom), colaboradores, comentários, curtidas, perfis públicos, waveform, edição de áudio, download em ZIP de projeto, notificações, modo offline, tema claro, app nativo, painel administrativo, rate limiting.

## 13. Contas e configuração externas (feitas pelo dono do projeto)

- **Supabase**: projeto, provedor Google ativado, SMTP próprio.
- **Google Cloud**: OAuth client (tela de consentimento com links para `/privacidade` e `/termos`).
- **Resend** (ou outro SMTP): envio do link mágico.
- **Cloudflare**: bucket R2 privado, token de API e regra de CORS permitindo PUT e GET do domínio do app.
- **Vercel**: projeto, variáveis de ambiente e cron.
- **GitHub**: repositório do código.

Variáveis de ambiente (só nomes; nenhum valor fica no código): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL`.
