import type { RecorderKey, RecorderScreen } from "@/components/brand/Recorder";

// Todos os textos da página inicial. Títulos em no máximo duas linhas: cada par é [linha 1, linha 2].
// Faixas, projetos, tempos e link são exemplos.

type Step = {
  name: string;
  clause: [string, string];
  detail: string;
  screen: RecorderScreen;
  lit: RecorderKey;
};

export type FeatureId = "light" | "original" | "space" | "phone" | "whatsapp" | "formats";

// Uma faixa da biblioteca desenhada; a última não tem projeto (o quadrado neutro no lugar da capa).
// seed: a semente da arte da capa do projeto, a mesma nas duas línguas (a do nome em português).
type SampleTrack = { title: string; project?: string; seed?: number; date: string; time: string };

const screens: RecorderScreen[] = [
  { top: "Primeiro EP", title: "Voz guia, refrão", progress: 0.42, left: "1:21", right: "3:12" },
  { top: "Primeiro EP", title: "Beat 92 BPM", progress: 0.18, left: "0:30", right: "2:48" },
  { top: "Verão 2026", title: "Ponte v3", progress: 0.66, left: "0:43", right: "1:05" },
];

const steps: Step[] = [
  {
    name: "Envie",
    clause: ["Primeiro, envie", "como saiu"],
    detail: "WAV, MP3, M4A, FLAC, AIFF ou o áudio do WhatsApp, até 200 MB. O original fica guardado como chegou.",
    screen: { top: "Enviando 64%", title: "Refrão novo.wav", progress: 0.64 },
    lit: "rec",
  },
  {
    name: "Junte",
    clause: ["Depois, junte", "num álbum"],
    detail: "Um projeto para cada álbum ou EP, com as faixas na ordem que você escolher. Renomeie quando quiser.",
    screen: { top: "Primeiro EP", title: "3 faixas, 7:05", progress: 1 },
    lit: "stop",
  },
  {
    name: "Ouça",
    clause: ["Então, ouça", "onde estiver"],
    detail: "Cada faixa ganha uma versão leve em MP3 para tocar rápido no celular, uma atrás da outra.",
    screen: { top: "Primeiro EP", title: "Voz guia, refrão", progress: 0.42, left: "1:21", right: "3:12" },
    lit: "play",
  },
  {
    name: "Mande",
    clause: ["Por fim, mande", "o link"],
    detail: "Um link para uma faixa ou para o álbum inteiro. Quem recebe ouve sem criar conta.",
    screen: { top: "Link copiado", title: "mydemos.app/s/Xk3p", progress: 1 },
    lit: "share",
  },
];

const features: { id: FeatureId; name: string; fact: string }[] = [
  { id: "light", name: "Versão leve", fact: "MP3 de 128 kbps para tocar rápido." },
  { id: "original", name: "Original guardado", fact: "O arquivo como chegou, até 200 MB." },
  { id: "space", name: "2 GB grátis", fact: "Original e versão leve contam no espaço." },
  { id: "phone", name: "No celular como app", fact: "Adicione à tela inicial." },
  { id: "whatsapp", name: "Direto do WhatsApp", fact: "No Android, compartilhe o áudio com o MyDemos." },
  { id: "formats", name: "Oito formatos", fact: "mp3, wav, m4a, aac, flac, aiff, ogg e opus." },
];

export const landing = {
  hero: {
    title: ["Guarde e mande", "suas demos"] as [string, string],
    sentence:
      "Suba o áudio do jeito que saiu, organize em álbuns, ouça no celular e mande um link para quem precisa ouvir.",
    action: "Começar grátis",
    login: "Entrar",
    screens,
  },
  library: {
    title: ["Tudo que você grava", "num lugar só"] as [string, string],
    sentence: "A biblioteca guarda o original e uma versão leve de cada demo.",
  },
  steps: { title: "Como funciona", items: steps },
  covers: {
    title: ["Cada projeto", "ganha uma capa"] as [string, string],
    sentence: "A arte nasce do nome do projeto. Escreva o nome do seu e veja. Não gostou? Peça outra.",
    initial: "Primeiro EP",
    // A arte das capas de exemplo é a do nome em português, nas duas línguas: a semente vai junto do nome.
    initialSeed: 58903657,
    another: "Outra arte",
    // Como na tela Projetos do app: capa, nome e quantas faixas. Cada um com uma arte escolhida em "Outra arte"
    // (a semente), para a vitrine mostrar composições diferentes da capa grande e entre si: sol, arcos e anéis.
    others: [
      { name: "Verão 2026", tracks: "4 faixas", seed: 27 },
      { name: "Ensaio aberto", tracks: "2 faixas", seed: 142 },
      { name: "Fita do quarto", tracks: "7 faixas", seed: 44 },
    ],
  },
  link: {
    title: "O link é seu",
    beats: [
      ["Quem recebe", "ouve na hora"],
      ["O download", "só se você ligar"],
      ["E o link é seu:", "desligue quando quiser"],
    ] as [string, string][],
    details: [
      "Abre no celular de quem recebe, sem criar conta e sem instalar nada.",
      "O botão de baixar só aparece quando você liga a opção.",
      "Desligado, o link para de funcionar na mesma hora.",
    ],
    // A tela do gravador da cena e a etiqueta que viaja até o celular.
    screen: { top: "Link copiado", title: "mydemos.app/s/Xk3p" },
  },
  features: {
    title: ["O que vem", "junto"] as [string, string],
    sentence: "O essencial para guardar, ouvir e mostrar suas demos, sem nada no caminho.",
    // Na ordem da grade: os dois quadros largos ficam em segundo na primeira linha e no fim da segunda.
    items: features,
    // Os textos desenhados dentro dos objetos de cada recurso.
    specimens: { file: "Refrão novo.wav", size: "48,2 MB", used: "412 MB usados" },
  },
  closing: {
    title: ["Comece pela", "primeira demo"] as [string, string],
    sentence: "Entre com o Google ou com seu email. Grátis, com 2 GB para suas demos.",
    action: "Começar grátis",
    screen: { top: "Primeiro EP", title: "Voz guia, refrão" },
  },
  footer: {
    links: [
      { href: "#como-funciona", label: "Como funciona" },
      { href: "/privacidade", label: "Privacidade" },
      { href: "/termos", label: "Termos" },
    ],
    line: "Feito para quem grava demo no quarto, no estúdio ou no celular.",
    legal: "© 2026 MyDemos",
  },
  // Pedaços da interface do app desenhados na página inicial, com conteúdo de exemplo.
  fragments: {
    nav: ["Biblioteca", "Projetos", "Conta"],
    library: "Biblioteca",
    demos: "6 demos",
    upload: "+ Enviar",
    search: "Buscar demos",
    storage: "412 MB de 2 GB",
    tracks: [
      { title: "Voz guia, refrão", project: "Primeiro EP", seed: 58903657, date: "25 de out.", time: "3:12" } as SampleTrack,
      { title: "Beat 92 BPM", project: "Primeiro EP", seed: 58903657, date: "24 de out.", time: "2:48" },
      { title: "Ponte v3", project: "Primeiro EP", seed: 58903657, date: "22 de out.", time: "1:05" },
      { title: "Refrão novo", project: "Verão 2026", seed: 1012963206, date: "19 de out.", time: "2:57" },
      { title: "Áudio do ensaio", project: "Ensaio aberto", seed: 629716487, date: "12 de out.", time: "0:48" },
      { title: "Violão e voz, take 2", date: "3 de out.", time: "4:31" },
    ],
    player: { project: "Primeiro EP", title: "Voz guia, refrão" },
    allowDownload: "Permitir download",
    linkActive: "Link ativo",
    shared: {
      album: "Primeiro EP",
      seed: 58903657,
      summary: "3 faixas, 7:05 no total",
      playAll: "Tocar tudo",
      download: "Baixar",
      tracks: [
        { title: "Voz guia, refrão", time: "3:12" },
        { title: "Beat 92 BPM", time: "2:48" },
        { title: "Ponte v3", time: "1:05" },
      ],
      unavailable: "Este link não está mais disponível",
    },
  },
  // Rótulos que só o leitor de tela lê, e o nome do gravador desenhado.
  ui: {
    home: "MyDemos, página inicial",
    topNav: "Topo",
    howItWorks: "Como funciona",
    footerNav: "Rodapé",
    stepsGroup: "Etapas",
    stepRecorder: "Gravador na etapa {step}",
    albumName: "Nome do álbum",
    otherProjects: "Outros projetos",
  },
  recorderLabel: "Gravador MyDemos",
};
