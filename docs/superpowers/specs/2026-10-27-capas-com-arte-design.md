# MyDemos: capas com arte

Data: 2026-10-27 · Branch: `feat/mydemos-redesign` (entra na mesma prévia do redesign, antes da `main`) ·
Spec anterior: `2026-10-27-mydemos-redesign-design.md`

Imagem aprovada nesta conversa: `assets/2026-10-27-capas/capas-caminhos.png` (caminho **A. Formas**, primeira linha).

## 1. Objetivo

Hoje a capa de cada projeto é um fundo escuro de um tom tirado do nome, com as iniciais grandes por cima. O
usuário quer que cada álbum tenha **uma arte de verdade, como capa de disco**, para quem usa se sentir artista e
para quem visita querer experimentar. A arte continua nascendo do nome do projeto (nada de imagem para enviar
ou guardar), e a pessoa pode pedir outra até gostar.

**Pronto quando:**
- toda capa do site e do app é uma composição do caminho A (formas, paletas escolhidas a dedo, o nome pequeno
  no alto), igual no servidor e no navegador;
- "Outra arte" na página do projeto troca a arte, a escolha fica salva e aparece na grade de projetos, nas linhas
  da biblioteca, na página do projeto e no link compartilhado;
- na página inicial o visitante digita um nome, vê a arte nascer e pode pedir outra (sem salvar nada);
- todos os testes passam; `inspect.mjs` sem FAIL na página inicial e nas telas do app;
- o usuário aprova na prévia da Vercel.

## 2. Decisões do usuário (nesta conversa)

| Pergunta | Resposta |
| --- | --- |
| Ordem | Capas primeiro; a versão em inglês vem depois, com spec própria |
| Onde | No site e no app: todo projeto ganha a sua arte, a mesma que a página inicial mostra |
| Estilo | **A. Formas**: pôster de formas, como capas de selo de disco |
| Trocar | Sim: botão **Outra arte**, a escolha fica guardada |

## 3. A arte

### 3.1 Como nasce
- Entrada: o nome do projeto e uma **semente** opcional (número inteiro de 0 a 2147483647). Sem semente, a arte é
  a "do nome": a semente sai do hash do nome (FNV-1a, o mesmo de hoje). Com semente, a arte é aquela variação.
- A semente alimenta um sorteio determinístico (mulberry32). Dele saem a paleta, a composição e os parâmetros da
  composição. **Mesmo nome + mesma semente = mesma arte**, no servidor e no navegador.
- O resultado é um SVG desenhado na hora (`viewBox` 320×320), sem arquivo de imagem, sem script no navegador
  para desenhar.

### 3.2 Paletas
- **12 paletas** escolhidas a dedo, cada uma com fundo, cor 1, cor 2 e a tinta do título. Ponto de partida: as 12
  do rascunho aprovado; ajustes são livres desde que as regras abaixo valham.
- Regras: nenhuma cor na faixa de violeta/índigo (matiz 250–290, a mesma regra de hoje); a tinta do título tem
  contraste de pelo menos 4,5:1 com o fundo; as paletas cobrem fundos claros e escuros (pelo menos 4 de cada).

### 3.3 Composições
- **8 composições**: sol (círculo com faixas por cima e horizonte), anéis (círculos concêntricos, como disco),
  metades (dois semicírculos que se olham), faixas (barras horizontais de larguras sorteadas), arcos (grade 2×2
  de arcos), diagonal (faixas inclinadas), pontos (grade de círculos com alguns faltando ou maiores) e ondas
  (linhas onduladas paralelas).
- Cada composição varia posição, tamanho, quantidade e qual das duas cores vai em cada peça; dois nomes com a
  mesma composição saem diferentes.
- As formas ficam fora da faixa do título (o terço de cima à esquerda) ou passam por trás dele sem cobrir a
  leitura: a tinta do título sempre fica sobre o fundo da paleta, nunca sobre uma forma.
- Cada composição precisa ser bonita e legível em **40px** (linha da biblioteca), **160px** (grade de projetos
  no celular) e **560px** (página do projeto, link compartilhado, página inicial).

### 3.4 O nome na capa
- O nome do projeto aparece pequeno no alto à esquerda, em Onest 500, na tinta da paleta, cortado com reticências
  se não couber (nomes de até 40 caracteres na página inicial e até 100 no app).
- Onde a capa já tem o nome ao lado ou embaixo (linhas da biblioteca, capas pequenas da página inicial,
  miniatura da janela de criar projeto), a capa vai sem o nome, como hoje (`showName={false}`).
- As iniciais grandes saem. Isso resolve o achado da revisão sobre M e W cortados na capa.
- O texto da capa nunca fica abaixo de 11px; em capas onde ficaria menor, o nome não aparece (a capa é a
  imagem e o nome está ao lado). Exceção registrada à regra de 13px da spec do redesign: o nome na capa é parte
  da arte, e o mesmo nome está sempre escrito em tamanho normal ao lado ou embaixo.

### 3.5 Acessibilidade
- A capa continua `role="img"` com `aria-label="Capa de <nome>"`; o desenho por dentro é decorativo.

## 4. "Outra arte"

### 4.1 Dados
- Coluna nova `projects.cover_seed integer null` (migração nova em `supabase/migrations/`). `null` = a arte do
  nome. Valores aceitos: 0 a 2147483647.
- A coluna é nula por padrão: o código que está no ar hoje não a lê, então aplicar a migração antes não quebra
  nada. **Ordem de entrega:** o usuário roda a migração no Supabase de produção (SQL Editor, guiado, sem chave)
  **antes** de o branch com o código novo subir, porque a prévia usa o mesmo banco.

### 4.2 API
- `PATCH /api/projects/[id]` aceita `{ coverSeed: number | null }` além de `{ name }` (os dois juntos ou só um).
  Semente fora da faixa ou que não seja inteiro: 400 com mensagem em português. O RLS de hoje já impede mexer
  em projeto de outra pessoa.
- As respostas de projeto (`GET /api/projects`, `GET/PATCH /api/projects/[id]`, criar) passam a trazer
  `coverSeed`.
- As faixas que vêm com o nome do projeto (biblioteca) passam a trazer também a semente do projeto.
- Link compartilhado: o de projeto usa a arte do projeto (nome + semente). O de **uma faixa** usa a arte do
  projeto da faixa, se ela tiver projeto; senão, a arte do título da faixa.

### 4.3 Na tela
- Página do projeto: botão **Outra arte** (estilo secundário) junto da capa. Cada clique sorteia uma semente
  nova, mostra a arte na hora e salva. Se salvar falhar, a capa volta para a anterior e aparece o erro no lugar de
  sempre das mensagens do app.
- Renomear: com semente guardada, a arte fica (a semente vale para o nome novo); sem semente, a arte acompanha o
  nome. **Regra exata:** a arte é sempre `arte(nome atual, semente)`; com semente guardada, a composição e a
  paleta vêm só da semente, então renomear muda só o título escrito na capa.
- Janela de criar projeto: a miniatura mostra a arte do nome enquanto se digita (sem botão de trocar ali).

## 5. Página inicial

- Seção das capas: o campo de nome continua; ao lado dele, o botão **Outra arte** sorteia uma semente para o
  nome digitado (só na tela, nada é salvo); digitar de novo volta para a arte do nome.
- Frase da seção: "A arte nasce do nome do projeto. Escreva o nome do seu e veja. Não gostou? Peça outra."
  Título continua "Cada projeto / ganha uma capa".
- O fundo da seção acompanha a capa: o fundo da paleta misturado ao chão do site (`color-mix` em oklab, cerca de
  14% da cor da paleta sobre `--color-ground`), com a transição de cor que já existe.
- As três capas pequenas (Verão 2026, Ensaio aberto, Fita do quarto) e as capas dentro das cenas (biblioteca da
  cena 1, celular da cena 3) passam a mostrar a arte nova sem mudança própria.

## 6. Técnica

- `src/lib/cover.ts`: o gerador (paletas, composições, sorteio), funções puras e testadas, sem React.
- `src/components/AlbumCover.tsx`: desenha o SVG a partir do gerador; props `name`, `seed?`, `showName?`,
  `className?`. Continua componente de servidor (sem `"use client"`).
- Os `id` internos do SVG (se houver filtros ou recortes) são únicos por capa, para várias capas na mesma página
  não se misturarem.
- O peso de cada capa no HTML fica abaixo de 3 KB.

## 7. Verificação

- **Unitários:** mesma entrada, mesma arte; sementes diferentes dão artes diferentes na maioria dos casos (de 200
  sementes, pelo menos 70 das 96 combinações de composição e paleta aparecem); nenhuma cor de paleta na faixa
  violeta/índigo; contraste da tinta ≥ 4,5:1 em todas as paletas; as 8 composições aparecem num sorteio de 500
  nomes; validação da semente.
- **Integração:** `PATCH` com `coverSeed` salva e devolve; semente inválida dá 400; outra pessoa não consegue
  mudar; o link compartilhado de projeto e o de faixa trazem a semente certa.
- **Ponta a ponta:** na página inicial, "Outra arte" muda a capa e digitar volta para a arte do nome; na página
  do projeto, "Outra arte" muda a capa, continua depois de recarregar, aparece na grade de projetos e no link
  compartilhado; nome de 40 caracteres na capa termina com reticências e sem rolagem horizontal.
- **Visual:** foto de cada uma das 8 composições em 40, 160 e 560px; `inspect.mjs` na página inicial (build de
  produção) e `--app` nas telas do app.

## 8. Fora do escopo

- Enviar uma imagem própria como capa.
- Escolher a composição ou a paleta à mão (só "Outra arte").
- Imagem de compartilhamento (Open Graph) por link com a capa do álbum.
- A versão em inglês (spec própria, depois desta).

## 9. Riscos

- **A arte some no tamanho pequeno.** Mitigação: a verificação em 40px é obrigatória para cada composição;
  composição que não funcionar pequena ganha uma variante simplificada abaixo de 64px ou sai da lista.
- **Banco de produção sem a coluna quando o código sobe.** Mitigação: a ordem de entrega do item 4.1; o push do
  branch com o código só acontece depois de o usuário confirmar que rodou a migração.
- **Artes repetidas demais.** Mitigação: o teste de variedade do item 7 e a revisão das fotos.
