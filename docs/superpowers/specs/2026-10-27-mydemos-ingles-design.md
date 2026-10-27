# MyDemos: o site também em inglês

Data: 2026-10-27 · Branch: `feat/mydemos-ingles` (a partir da `main` com o redesign e as capas) ·
Specs anteriores: `2026-10-27-mydemos-redesign-design.md`, `2026-10-27-capas-com-arte-design.md`

## 1. Objetivo

O usuário quer uma **versão exata do site em inglês**. A língua aparece sozinha pela localização de quem acessa
(IP), e a pessoa pode escolher a outra quando quiser. Hoje tudo é português.

**Pronto quando:**
- todo texto do site existe em português e em inglês: página inicial e cenas, login, telas do app, player, link
  compartilhado, páginas legais, mensagens de erro, títulos de aba, metadados e o manifesto do app;
- quem chega do Brasil (ou de outro país de língua portuguesa) vê português e quem chega de outro país vê inglês,
  sem clicar em nada;
- o seletor "PT / EN" troca a língua na hora, na mesma página, e a escolha vale nas próximas visitas;
- todos os testes passam nas duas línguas; `inspect.mjs` sem FAIL na página inicial e nas telas do app em inglês;
- o usuário aprova na prévia da Vercel antes da `main`.

## 2. Decisões do usuário (nesta conversa)

| Pergunta | Resposta |
| --- | --- |
| Endereços | **Mesmo endereço** nas duas línguas; a língua vem do IP ou da escolha guardada |
| Seletor | **Topo** da página inicial, do login e do link compartilhado; dentro do app, na tela **Conta** |
| Email de login | **Só em português**, como hoje (fora desta etapa) |

## 3. Como a língua é escolhida

A língua de cada pedido de página sai desta ordem, e a primeira que responder vale:

1. **Escolha guardada:** cookie `lang` com `pt` ou `en` (gravado só pelo seletor; dura 1 ano; `path=/`,
   `SameSite=Lax`).
2. **País do IP:** cabeçalho `x-vercel-ip-country`, que a Vercel manda em todo pedido. `BR`, `PT`, `AO`, `MZ`, `CV`,
   `GW`, `ST` e `TL` dão português; qualquer outro país dá inglês.
3. **Língua do navegador:** `Accept-Language`. A primeira língua da lista decide: se começar com `pt`, português;
   qualquer outra, inglês.
4. **Nada disso:** português (o padrão, e o que roda em desenvolvimento local).

- A língua vinda do IP **não** é gravada: quem viaja vê a língua do lugar até escolher uma no seletor.
- O link compartilhado abre na língua de quem **recebe** (as mesmas regras, no navegador dele).
- Os endereços não mudam (`/biblioteca`, `/projetos`, `/s/...` continuam iguais nas duas línguas). Quem usa em
  inglês vê endereços em português na barra: consequência aceita da escolha "mesmo endereço".
- `<html lang>` acompanha a língua: `pt-BR` ou `en`.

## 4. O seletor "PT / EN"

- Duas opções curtas, **PT** e **EN**, a da vez marcada (`aria-current`), cada uma com o nome completo para leitor de
  tela ("Português", "English").
- Onde: no topo da página inicial (junto de Entrar), no topo do login e no topo do link compartilhado. No app, na
  tela **Conta**, numa linha "Idioma / Language" com as duas opções.
- Ao escolher: grava o cookie e recarrega os dados da mesma página (a pessoa fica onde estava, sem voltar ao início
  e sem perder o que está tocando no player).
- Teclado: as duas opções são botões alcançáveis por Tab, com foco visível.

## 5. O que é traduzido

- **Tudo o que o site escreve:** textos das telas, botões, rótulos, avisos, estados vazios, mensagens de erro (inclusive
  as que vêm do servidor, ver item 6), títulos de aba, `description`, a imagem de compartilhamento (Open Graph) e o manifesto do app.
- **Números e datas:** formatados na língua da vez ("4 faixas" / "4 tracks", "412 MB de 2 GB" / "412 MB of 2 GB",
  "1 álbum" / "1 album"). Durações (`0:30`) não mudam.
- **Exemplos da página inicial:** nomes de exemplo em inglês (por exemplo "First EP", "Summer 2026"), com as mesmas
  artes de capa que a versão em português mostra (a mesma semente).
- **Páginas legais:** Privacidade e Termos em inglês, com o mesmo conteúdo. Uma nota no fim da versão em inglês diz
  que a versão em português prevalece em caso de dúvida.
- **Não muda:** o que as pessoas escrevem (nomes de faixas e projetos), o nome **MyDemos** e o email de login
  (português).

### 5.1 Como escrever o inglês
- Inglês natural, não traduzido palavra por palavra; o mesmo tom (verbos simples, frases curtas, sem exagero) e a
  mesma regra de títulos: **no máximo duas linhas** em 360, 390, 768, 1440 e 1920 de largura.
- Uma ação tem o mesmo nome em todo o fluxo, nas duas línguas. Glossário:

| Português | Inglês |
| --- | --- |
| Biblioteca | Library |
| Projetos / Projeto | Projects / Project |
| Conta | Account |
| Faixa / faixas | Track / tracks |
| Enviar (áudio) | Upload |
| Compartilhar | Share |
| Link compartilhado | Shared link |
| Entrar | Sign in |
| Sair | Sign out |
| Começar grátis | Start free |
| Outra arte | New artwork |
| Tocar / Tocar tudo | Play / Play all |
| Baixar | Download |
| Permitir download | Allow download |
| Link ativo | Link active |
| Renomear / Excluir | Rename / Delete |
| Idioma | Language |

## 6. Técnica

- **Dicionários:** um por língua (`pt` e `en`), com exatamente a mesma forma. O tipo do dicionário em inglês é o do
  português: falta de chave é erro de compilação. Ficam juntos os textos que hoje estão em
  `src/components/landing/copy.ts`, `src/lib/messages.ts` e os escritos direto nas telas.
- **Servidor:** uma função lê a língua do pedido (regras do item 3) a partir de `cookies()` e `headers()`. As páginas
  que dependem da língua passam a ser dinâmicas (renderizadas a cada pedido); nenhuma resposta com texto pode ficar
  guardada em cache servindo uma língua para quem pediu a outra.
- **Cliente:** o layout raiz entrega a língua da vez aos componentes de cliente (um provedor de contexto); eles
  escolhem o dicionário por ela.
- **Sem biblioteca nova** de tradução e sem reorganizar as rotas em `app/[lang]`.
- **Erros do servidor:** as rotas continuam devolvendo `{ error: { code, message } }`, com `message` já na língua de
  quem pediu (as mesmas regras do item 3, lidas do pedido). Traduzir só pelo código não basta: o mesmo código
  (`internal_error`) tem mensagens diferentes conforme a ação ("Não foi possível criar o projeto", "...salvar").
  Os avisos que nascem no navegador (sem conexão, erro desconhecido) vêm do dicionário da tela.

## 7. Verificação

- **Unitários:** as duas línguas têm as mesmas chaves e nenhum texto vazio; a escolha da língua segue o item 3 em
  todos os casos (cookie vence IP; cada país da lista dá `pt`; país de fora dá `en`; sem país vale o navegador; sem
  nada dá `pt`; cookie com valor inválido é ignorado); formatação de números e contagens nas duas línguas.
- **Ponta a ponta:**
  - visita com `x-vercel-ip-country: BR` vê português e com `US` vê inglês, na página inicial e no link
    compartilhado; `PT` vê português;
  - o seletor troca a língua na mesma página, a troca continua depois de recarregar e vence o IP;
  - o seletor na tela Conta troca a língua do app e o player continua tocando;
  - um erro do servidor aparece na língua da tela;
  - sem JavaScript, a página inicial em inglês mostra todas as seções;
  - os títulos em inglês cabem em duas linhas nas larguras do item 5.1; nada passa da largura da tela;
  - a suíte de hoje continua passando (em português, o padrão do ambiente de teste).
- **Visual:** fotos da página inicial, do login, da biblioteca e do link compartilhado em inglês (1440 e 390);
  `inspect.mjs` na página inicial em inglês e `--app` nas telas do app em inglês.

## 8. Fora do escopo

- Email de login em inglês.
- Endereços traduzidos (`/library`) ou com `/en`.
- Outras línguas além de português e inglês (a estrutura de dicionários permite acrescentar depois).
- Marcação `hreflang` para buscadores.

## 9. Riscos

- **O Google guarda a versão em inglês**, porque visita o site de servidores nos Estados Unidos. Aceito na escolha
  "mesmo endereço".
- **Prévias de link no Facebook e no LinkedIn em inglês** (os servidores deles ficam fora do Brasil). No WhatsApp a
  prévia é montada no celular de quem manda.
- **Textos em inglês mais longos ou mais curtos quebram composições** pensadas para o português (títulos das cenas,
  botões). Mitigação: os testes de duas linhas e de largura nas duas línguas, e as fotos.
- **Páginas legais traduzidas por mim:** vale revisão de alguém da área jurídica; a nota do item 5 cobre o intervalo.
- **Cache servindo a língua errada.** Mitigação: páginas dinâmicas e o teste BR/US no build de produção.
