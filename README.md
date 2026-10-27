# MyDemos

Biblioteca de demos para cantores, músicos e produtores. Você sobe o arquivo de áudio, dá o nome que quiser, organiza
por projeto/álbum, ouve pelo celular e manda um link para quem quiser ouvir. O download por link é opcional e
controlado por você.

- **Site instalável**: no celular, abra o site e use "Adicionar à tela inicial".
- **Android**: depois de instalado, o MyDemos aparece no "Compartilhar" (ex.: segure um áudio no WhatsApp → Compartilhar → MyDemos).
- **Tema escuro**, interface em português.

> Sem download, quem recebe o link não tem botão para baixar o arquivo. Como o áudio toca no navegador, alguém com
> conhecimento técnico ainda consegue gravar o que está tocando — isso vale para qualquer site de streaming.

## Como funciona (resumo técnico)

| Peça | Para quê |
|------|----------|
| Next.js na Vercel | Telas e API (`/api/...`, que também servirá ao futuro app de loja) |
| Supabase | Login (Google e link por email) e banco de dados, com cada usuário vendo só os próprios dados |
| Cloudflare R2 | Arquivos de áudio (original + MP3 leve). Não cobra transferência, então tocar não gera custo extra |
| ffmpeg | Gera o MP3 de 128 kbps para tocar e recusa arquivos que não são áudio |
| GSAP + ScrollTrigger | As três cenas de rolagem da página inicial (só nela; as telas do app não carregam) |

Cada conta tem 2 GB (original + versão leve). Arquivos de até 200 MB. Formatos: mp3, wav, m4a, aac, flac, aiff, ogg, opus.

---

## Colocar no ar (passo a passo)

Você vai criar contas grátis em 5 serviços. Guarde num bloco de notas cada valor marcado como **→ anote**.
Nenhuma dessas chaves vai no código: elas entram só nas configurações da Vercel.

### 1. GitHub
1. Crie um repositório (pode ser privado) e envie este código para ele.

### 2. Supabase (login e banco)
1. Crie uma conta em [supabase.com](https://supabase.com) e um **novo projeto**. Guarde a senha do banco.
2. Em **Project Settings → API**:
   - **Project URL** → anote como `NEXT_PUBLIC_SUPABASE_URL`
   - chave **anon / public** → anote como `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - chave **service_role** (secreta!) → anote como `SUPABASE_SERVICE_ROLE_KEY`
3. No seu computador, dentro da pasta do projeto, aplique o banco:
   ```bash
   npm install
   npx supabase login
   npx supabase link --project-ref SEU_PROJECT_REF   # o "ref" aparece na URL do painel do projeto
   npx supabase db push
   ```
   Sem terminal? No painel, em **SQL Editor**, rode **os três** arquivos de `supabase/migrations/`, um de cada vez
   e na ordem (`...0001_schema.sql`, `...0002_finalize_upload_and_delete.sql`, depois `...20261027000001_cover_seed.sql`).
   Sem o segundo, o envio chega a 100% e não é confirmado; sem o terceiro, a lista de projetos não carrega e
   "Outra arte" não salva.
4. Em **Authentication → URL Configuration**:
   - **Site URL**: o endereço do site (ex.: `https://demos.vercel.app`)
   - **Redirect URLs**: adicione `https://SEU-DOMINIO/auth/callback**`

### 3. Google (botão "Entrar com Google")
1. Em [console.cloud.google.com](https://console.cloud.google.com), crie um projeto.
2. Configure a **tela de consentimento OAuth** (tipo externo). Use os links `https://SEU-DOMINIO/privacidade` e
   `https://SEU-DOMINIO/termos`.
3. Em **Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web**:
   - **URI de redirecionamento autorizado**: `https://SEU_PROJECT_REF.supabase.co/auth/v1/callback`
4. Copie o **Client ID** e o **Client Secret** para o Supabase em **Authentication → Providers → Google** e ative.

### 4. Email do link de acesso (Resend)
O Supabase só envia emails para usuários de verdade com um SMTP próprio.
1. Crie uma conta em [resend.com](https://resend.com) e verifique o seu domínio.
2. Crie uma **API key**.
3. No Supabase, em **Authentication → SMTP Settings**, ative o SMTP personalizado:
   host `smtp.resend.com`, porta `465`, usuário `resend`, senha = a API key, remetente = um email do seu domínio.

### 5. Cloudflare R2 (arquivos)
1. Em [dash.cloudflare.com](https://dash.cloudflare.com), abra **R2** e crie um bucket (ex.: `demos`). Deixe **privado**.
   - nome do bucket → anote como `R2_BUCKET`
   - **Account ID** (aparece na página do R2) → anote como `R2_ACCOUNT_ID`
2. Em **R2 → Manage API tokens**, crie um token com permissão **Object Read & Write** só para esse bucket:
   - **Access Key ID** → anote como `R2_ACCESS_KEY_ID`
   - **Secret Access Key** → anote como `R2_SECRET_ACCESS_KEY`
3. No bucket, em **Settings → CORS Policy**, cole (troque o domínio):
   ```json
   [
     {
       "AllowedOrigins": ["https://SEU-DOMINIO"],
       "AllowedMethods": ["PUT", "GET", "HEAD"],
       "AllowedHeaders": ["content-type", "range"],
       "ExposeHeaders": ["content-length", "content-range", "etag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

### 6. Vercel (o site)
1. Em [vercel.com](https://vercel.com), **Add New → Project** e importe o repositório do GitHub.
2. Em **Environment Variables**, crie as variáveis de `.env.example` com os valores anotados, mais:
   - `NEXT_PUBLIC_SITE_URL` = o endereço do site (ex.: `https://demos.vercel.app`)
   - `CRON_SECRET` = uma senha longa qualquer (a limpeza diária usa)
   - `NEXT_PUBLIC_CONTACT_EMAIL` = email de contato que aparece na página de privacidade
3. Clique em **Deploy**. A limpeza diária (`vercel.json`) é configurada sozinha.
4. Se usar um domínio próprio, atualize `NEXT_PUBLIC_SITE_URL`, o Site URL do Supabase e o CORS do R2.

---

## Rodar no seu computador

Precisa de Node 22 e Docker.

```bash
npm install
./scripts/dev-services.sh   # sobe Supabase local + RustFS (S3 local no lugar do R2) e cria .env.local
npm run dev                 # http://localhost:3000
```

O email do link de acesso local aparece em http://127.0.0.1:54324 (caixa de testes do Supabase).

## Testes

```bash
npm run test:unit   # regras puras
npm run test:int    # API, banco e armazenamento (precisa do dev-services.sh rodando)
npm run test:e2e    # navegador, em tela de celular (precisa do dev-services.sh rodando)
```

Se o Playwright não achar o navegador, aponte um Chromium instalado com `PW_CHROMIUM_PATH=/caminho/do/chromium`.

## Página inicial: as cenas

A página inicial conta o produto com o gravador MyDemos desenhado (`src/components/brand/Recorder.tsx`) em três
cenas de rolagem: a tela do gravador vira a biblioteca, o gravador explica as quatro etapas e o link sai da tecla ↗
até o celular de quem recebe. Cada cena é uma seção `.scene` com um palco (`.scene-stage`) que gruda na tela
enquanto uma timeline do GSAP é arrastada pela rolagem (`src/components/landing/scenes/`, portado do palco da
taste skill). A rolagem é a do navegador. Sem JavaScript, com "reduzir movimento" ligado ou no celular (na cena das
etapas), cada cena mostra a composição final, parada. Os textos ficam em `src/components/landing/copy.ts`.

## Estrutura

```
src/app/            telas e rotas da API
src/lib/            regras, banco, armazenamento, conversão de áudio
src/components/     player, listas, upload, compartilhar, gravador e página inicial (landing/)
supabase/migrations banco de dados e regras de acesso (RLS)
public/sw.js        recebe áudios do "Compartilhar" do Android
docs/superpowers/   design e plano de implementação
```
