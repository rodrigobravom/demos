# MyDemos: redesign completo (marca, página inicial com cenas e telas do app)

Data: 2026-10-27 · Branch: `feat/mydemos-redesign` · Spec anterior do produto: `2026-10-25-demos-app-design.md`

Imagens aprovadas nesta conversa: `assets/2026-10-27-mydemos/` (a primeira tela de hoje está em `antes-1512.png`).

## 1. Objetivo

O usuário acha o site com fontes e design amadores e básicos, e a primeira tela no computador ruim: título
partido em dois cantos com um vazio preto no meio, frase e botão pequenos flutuando, Inter como única voz,
nenhum objeto do mundo da música e pouco movimento. O redesign dá ao produto uma identidade de **objeto de
design** (no espírito de equipamentos de som bem desenhados), um nome próprio e uma página inicial com
cenas de rolagem, sem mudar o que o app faz.

**Pronto quando:**
- a primeira tela no computador (1440, 1512, 1728 e 1920 de largura) é uma composição cheia, com um objeto
  dominante, um título que diz o que é o produto e o botão principal;
- o site inteiro (página inicial, app, link compartilhado, login, páginas legais) usa a mesma linguagem;
- `inspect.mjs` termina sem FAIL na página inicial (build de produção) e nas telas do app (modo `--app`);
  `scenes.mjs` termina sem FAIL; cada WARN que sobrar tem defesa de uma frase;
- todos os testes (unitários, integração, ponta a ponta) passam;
- o usuário aprova o endereço de prévia da Vercel antes de ir para a `main`.

## 2. Decisões do usuário (nesta conversa)

| Pergunta | Resposta |
| --- | --- |
| Sensação | Objeto de design: minimalista, poucos elementos muito bonitos, com personalidade |
| Fundo | Escuro em tudo (página inicial e app) |
| Alcance | Tudo, mesma linguagem: página inicial com cenas, app, link compartilhado e login |
| Nome | **MyDemos** (busca rápida não achou app com esse nome; conferir domínio e @ antes de registrar) |
| Caminho | **A. O gravador** (direção `hero-object` da taste skill, "o objeto, grande") |
| Fonte | **Unbounded** (títulos) + **Onest** (texto) |
| Cenas | Três cenas de rolagem e movimento discreto entre elas |
| Entrega | Endereço de prévia da Vercel antes do site oficial |

## 3. Marca e base visual

### 3.1 Nome e logo
- No texto: **MyDemos**. No logo: **MYDEMOS** em Unbounded 800, maiúsculas, tracking -0.03em.
- O **gravador** é o símbolo. Versão completa (página inicial) e versão ícone: quadrado de cantos 22/88
  cor de massa, tela grafite com a barra âmbar, dois carretéis em contorno grafite e o ponto REC vermelho
  (o ponto some no tamanho de 32px e menor). Substitui a fita cassete atual em todo lugar (topo das telas,
  ícones do PWA, favicon, imagem de compartilhamento).

### 3.2 Tipografia
- **Unbounded 800**, maiúsculas, tracking -0.03em, entrelinha 1.0–1.04: logo, títulos de seção, título de
  tela do app, nome do projeto, iniciais das capas, números grandes.
- **Onest 400/500**: todo o resto. Texto corrido 17–19px (passo `body`), entrelinha 1.5.
- Cinco passos de tamanho no site inteiro (tokens): `small` 13–14px · `body` 17–19px · `lead` 20–26px ·
  `head` 32–64px · `display` (o MYDEMOS gigante da abertura e do rodapé, por vw). No app, título de tela
  entre 22 e 28px (regra de telas de app: 18–32px).
- Nada abaixo de 13px. Metadados separados por espaço, nunca por "·".
- Carregadas com `next/font/google` (embutidas no build, sem requisição externa no navegador).

### 3.3 Cores (tokens em `globals.css`)
| Token | Valor | Uso |
| --- | --- | --- |
| `ground` | `#141414` | fundo de tudo (grafite, não preto puro) |
| `surface` | `#1d1d1c` | painéis, listas |
| `raised` | `#262625` | botões secundários, campos, linhas internas |
| `text` | `#e9e5dd` | texto principal (cor de massa clara) |
| `muted` | `#a39e95` | texto secundário (contraste ≥ 4.5:1 sobre `ground` e `surface`) |
| `putty` | `#d9d4cb` | corpo do gravador, botão principal, player |
| `accent` (âmbar) | `#f2b33d` | só dados: o que toca, progresso, espaço usado, botão ativo no gravador |
| `rec` | `#e5484d` | só a luz REC do gravador |
| `negative` | `#f07a8e` | excluir e erros (já ajustado para 4.5:1) |

A paleta sorteada pela direção era clara ("massa e preto"); foi invertida por decisão do usuário (escuro em
tudo), mantendo as proporções: um campo, uma tinta, um objeto cor de massa e um único destaque.

### 3.4 Formas
- Um só formato de botão no site: retângulo com cantos de 12px. Principal: fundo `putty`, texto `ground`.
  Secundário: fundo `raised`. Perigo: fundo `raised`, texto `negative`. Ao apertar, o botão afunda
  (translateY 1px + escala 0.98), como tecla de aparelho.
- Cantos: 12px em botões e campos, 16–20px em painéis, 4px nas capas.
- Capas geradas pelo nome do projeto continuam (`src/lib/cover.ts`), com as iniciais em Unbounded.

## 4. Página inicial

### 4.1 Argumento (uma afirmação por seção, com a prova)
1. **Abertura:** o MyDemos guarda e manda demos. Prova: o gravador tocando uma demo de verdade.
2. **Cena 1:** tudo o que você grava fica num lugar só. Prova: a biblioteca real com seis demos.
3. **Cena 2:** é simples: envie, junte, ouça, mande. Prova: o gravador fazendo cada etapa.
4. **Capas:** cada projeto tem cara própria. Prova: o visitante digita o nome e vê a capa nascer.
5. **Cena 3:** o link é seu. Prova: o link chega ao celular de quem ouve, sem conta; o download só aparece
   se você ligar; desligado, o link para de funcionar.
6. **Recursos:** o que vem junto. Prova: fatos reais (200 MB, 128 kbps, 2 GB, formatos, celular, WhatsApp).
7. **Final:** comece agora, grátis. Prova: 2 GB grátis e entrada com Google ou email.

### 4.2 Textos principais (cada título em no máximo duas linhas em qualquer largura)
- Topo: logo MYDEMOS, "Entrar", botão "Começar grátis".
- **h1:** "Guarde e mande / suas demos". Frase logo abaixo: "Suba o áudio do jeito que saiu, organize em
  álbuns, ouça no celular e mande um link para quem precisa ouvir." Botão: "Começar grátis".
- Cena 1: "Tudo que você grava / num lugar só". Frase: "A biblioteca guarda o original e uma versão leve
  de cada demo."
- Cena 2 (id `como-funciona`): "Primeiro, envie / como saiu" · "Depois, junte / num álbum" ·
  "Então, ouça / onde estiver" · "Por fim, mande / o link", com as frases de detalhe atuais
  (formatos e 200 MB; um projeto por álbum na ordem escolhida; versão leve em MP3; quem recebe ouve sem
  criar conta).
- Capas: "Cada projeto / ganha uma capa". Frase: "A capa nasce do nome do projeto, nas cores dele.
  Escreva o nome do seu e veja." Campo com `aria-label="Nome do álbum"`.
- Cena 3: "Quem recebe / ouve na hora" → "O download / só se você ligar" → "E o link é seu: / desligue
  quando quiser".
- Recursos: "O que vem / junto". Seis itens: Original guardado (o arquivo como chegou, até 200 MB) ·
  Versão leve (MP3 de 128 kbps para tocar rápido) · 2 GB grátis (original e versão leve contam no espaço) ·
  No celular como app (adicione à tela inicial) · Direto do WhatsApp (no Android, compartilhe o áudio com
  o MyDemos) · Oito formatos (mp3, wav, m4a, aac, flac, aiff, ogg, opus).
- Final: "Comece pela / primeira demo". Frase: "Entre com o Google ou com seu email. Grátis, com 2 GB para
  suas demos." Botão: "Começar grátis".
- Rodapé: Como funciona, Privacidade, Termos; "Feito para quem grava demo no quarto, no estúdio ou no
  celular."; MYDEMOS gigante; "© 2026 MyDemos".

Conteúdo de exemplo (faixas, projetos, tempos, link) fica marcado como exemplo; nada de depoimentos, números
de usuários ou logos de clientes.

### 4.3 Composição, seção por seção
- **Abertura (blueprint "view with two cards in the corner", adaptado ao objeto desenhado):** o gravador
  ocupa 55–75% da tela, inclinado cerca de -7°, cortado pela borda de baixo e/ou da direita. O MYDEMOS
  gigante corre atrás dele, perto da base, e o gravador cobre parte das letras. h1 à esquerda, a meia
  altura, em Unbounded no passo `head`, frase a 32–48px abaixo, botão. A tela do gravador troca de demo
  devagar (troca cruzada de 1.6s a cada 5–6s: a assinatura "slow crossfade" da direção). Os carretéis giram
  devagar; a luz REC pisca. Celular: o gravador na metade de cima, cortado à direita; título a ~9vw em duas
  linhas; frase e botão embaixo.
- **Cena 1, "a tela vira o app" (2 telas de rolagem):** o palco fica parado; a câmera entra na tela do
  gravador (escala do gravador + recorte da tela) até a tela ocupar a viewport e virar a biblioteca real
  (fragmento da interface do app com seis demos, busca e medidor de espaço). O título entra quando a
  biblioteca está parada. Composição final (sem script, movimento reduzido, celular): título + biblioteca.
- **Cena 2, "o gravador explica" (3–4 telas):** gravador parado à esquerda (colunas 1–5), texto à direita
  (colunas 7–12). Quatro batidas; em cada uma acende o botão da etapa (REC, ▶, ■ do álbum, ↗), a tela do
  gravador mostra a etapa (enviando 64%, "Primeiro EP 3 faixas", tocando, link copiado) e os carretéis
  giram na proporção da rolagem. A régua de etapas atual sai; os nomes das etapas ("Envie", "Junte",
  "Ouça", "Mande") continuam botões, como atalho que rola até a batida. Composição final: as quatro etapas
  empilhadas, cada uma com sua tela do gravador.
- **Capas (seção calma, "a coisa viva"):** campo de cor no tom escuro da capa digitada; capa grande; o
  campo de nome; as capas de outros três projetos entram uma a uma ao aparecer.
- **Cena 3, "o link viaja" (2 telas):** o link sai do botão ↗ do gravador como uma etiqueta, atravessa e
  chega a um celular desenhado que mostra a página pública (capa, "Tocar tudo", faixas); a barra de
  progresso anda com a rolagem; depois o interruptor "Permitir download" liga e o botão "Baixar" aparece;
  por fim "Link ativo" desliga e a página mostra "Este link não está mais disponível". Composição final: os
  três estados lado a lado.
- **Recursos (blueprint "specimens on colour tiles"):** título nas colunas 1–3; seis quadros de cor nas
  colunas 4–12 (um deles duplo), cada um com um objeto desenhado do recurso (o arquivo com forma de onda, o
  selo 128 kbps, o medidor 2 GB, o celular com o ícone, o balão de conversa genérico sem marca, as
  etiquetas dos formatos); nome e fato abaixo de cada quadro. Entradas em sequência; o medidor enche.
- **Final (blueprint "the object returns"):** o gravador volta de outro ângulo (girando de lado conforme a
  rolagem), cortado pela borda esquerda e de baixo, nas colunas 1–8; texto pequeno nas colunas 10–12.
- **Rodapé (blueprint "name across the last photograph", sem fotografia):** o "último retrato" é um close
  desenhado do gravador (grade do alto-falante e luz REC) em tela cheia; links no topo, MYDEMOS ocupando a
  largura embaixo, letras subindo uma a uma.

### 4.4 Telas grandes
A composição é proporcional (vw e vh) e testada em 1440, 1512, 1728 e 1920. Margens externas iguais (32–40px)
em toda a página; nenhuma faixa vazia maior que meia tela; seções separadas por 120–240px no computador.

### 4.5 Imagens
Sem fotografias próprias e com as coleções de imagens bloqueadas no ambiente de build, as imagens da página
são o gravador desenhado (SVG, um único componente) e fragmentos reais da interface do app (contam como
imagens para software). Vídeo do app fica para depois (Remotion, fora deste escopo). O aviso do inspetor
sobre fotografias e vídeo é esperado e será defendido no relatório.

### 4.6 Movimento
- Cenas montadas no "palco" da taste skill (`assets/scenes/stage.js` e `stage.css`, portados para o
  projeto) com GSAP + ScrollTrigger (versão fixa do npm), carregados só na página inicial. Rolagem nativa,
  sem capturar a roda do mouse; só transform, opacity e clip-path.
- Movimento discreto: entradas por partes em cada seção, carretéis, luz REC, troca de demo na tela,
  botões que afundam, medidor que enche, letras do rodapé.
- `prefers-reduced-motion` e falha de script mostram as composições finais. No celular: as cenas 1 e 3
  rodam com metade da duração; a cena 2 vira as quatro etapas empilhadas (composição final), com os
  carretéis girando quando cada etapa aparece.

## 5. Telas do app, link compartilhado e login

Sem mudança de comportamento, dados ou API: só aparência e textos.

- **Estrutura:** computador com barra lateral (gravador pequeno + MYDEMOS, Biblioteca, Projetos, Conta);
  celular com topo (símbolo + MYDEMOS) e barra inferior de três destinos.
- **Player com cara de gravador:** faixa cor de massa com cantos de 18px; dentro, a "tela" grafite com o
  projeto, a faixa e a barra âmbar de progresso (com o controle de posição); botões redondos grafite como
  teclas, o de tocar/pausar em âmbar quando toca. Mesmo comportamento de hoje (anterior, tocar/pausar,
  próxima, pular faixas indisponíveis).
- **Biblioteca:** título em Unbounded, contagem, busca, medidor âmbar; cada linha com a capa pequena do
  projeto (ou um quadrado neutro sem projeto), título, projeto e data separados por espaço, duração e menu.
- **Projetos:** grade de capas com nome e contagem. **Projeto:** capa grande, nome em Unbounded, resumo,
  "Compartilhar" (principal), "+ Enviar", menu com Renomear e Excluir; faixas numeradas (é uma sequência
  real) com as setas de ordem.
- **Conta, Enviar (recebidos), avisos, menus, diálogo de compartilhar:** mesma base (painéis `surface`,
  botões retangulares, títulos em Unbounded).
- **Link compartilhado (`/s/[token]`):** capa grande, nome em Unbounded, resumo "compartilhado pelo MyDemos",
  "Tocar tudo" (só com mais de uma faixa), "Baixar" (só se o dono permitir), faixas numeradas, rodapé
  "Conhecer o MyDemos". Página de link indisponível no mesmo estilo.
- **Entrar:** gravador como símbolo, "Entrar no / MyDemos", Google em destaque, link por email abaixo.
- **Páginas legais:** título em Unbounded, texto em Onest a 17–18px.
- **PWA e compartilhamento:** `name`/`short_name` "MyDemos", ícones novos (gravador), `theme_color`
  `#141414`, imagem de compartilhamento (Open Graph) com o gravador e o MYDEMOS.

## 6. Técnica

- Next.js 16 do projeto: antes de mexer em fontes, metadados ou imagens, ler os guias em
  `node_modules/next/dist/docs/` (instrução do `AGENTS.md`).
- Um componente do gravador (`src/components/brand/Recorder.tsx`) com variações por props (o que a tela
  mostra, botão aceso, giro dos carretéis), e um `RecorderIcon` simplificado; os ícones PNG do PWA e a
  imagem Open Graph saem do mesmo desenho.
- Tokens novos em `src/app/globals.css`; os nomes de token atuais são mantidos quando o papel é o mesmo,
  para não espalhar mudanças.
- Cenas em `src/components/landing/scenes/` (componentes cliente), com o palco portado e GSAP importado só
  ali. A página inicial continua renderizada no servidor; o HTML inicial já é a composição final.
- Troca de "Demos" por "MyDemos" em todos os textos visíveis, metadados, manifest, imagem Open Graph,
  README e testes. Endereço, banco e variáveis de ambiente não mudam.
- Peso: o JavaScript extra da página inicial (GSAP + cenas) fica abaixo de ~80 KB comprimido; as telas do
  app não carregam GSAP.

## 7. Verificação

- `lint.mjs` da taste skill nos arquivos da página inicial e do app.
- `inspect.mjs` no build de produção: página inicial (modo página), `/s/[token]` e telas logadas (modo
  `--app`, pelo proxy local com sessão de teste). `scenes.mjs` na página inicial.
- Até três rodadas de crítica (`references/critique.md`) com as notas registradas; a nota de design tem
  teto por falta de fotografias reais, e isso vai dito no relatório.
- Testes: unitários, integração e ponta a ponta verdes; os testes da página inicial são atualizados para o
  novo h1, o campo "Nome do álbum" (mantido), as etapas da cena 2 (os nomes continuam botões) e o nome
  MyDemos. Teste novo: com `prefers-reduced-motion`, as três composições finais aparecem inteiras.
- Fotos de antes e depois em 1512 de largura e no celular.

## 8. Entrega

- Trabalho na branch `feat/mydemos-redesign`. A Vercel gera um endereço de prévia a cada envio.
- Para o login funcionar na prévia, adicionar no Supabase (Redirect URLs) o padrão do endereço de prévia;
  o usuário é guiado nisso. A página inicial não precisa de login.
- Só depois da aprovação do usuário na prévia a branch vai para a `main` (site oficial).

## 9. Fora do escopo

Troca de domínio ou do nome do projeto na Vercel; vídeo do app (Remotion); email próprio (Resend); tema
claro; qualquer mudança de funcionamento do app.

## 10. Riscos

- **O gravador é o centro de tudo.** Se o desenho ficar fraco, o site inteiro fica fraco. Mitigação: ele é a
  primeira coisa construída e passa por uma rodada de crítica própria antes das cenas.
- **Cenas pesadas no celular.** Mitigação: plano próprio por cena, medição de quadros com `scenes.mjs` e
  composição final quando o aparelho pede menos movimento.
- **Unbounded é larga.** Títulos longos quebram em três linhas; todos os títulos são conferidos pelo
  inspetor em 1440, 768 e 390.
