import type { RecorderKey, RecorderScreen } from "../brand/Recorder";

// Todos os textos da página inicial (spec §4.2). Títulos em no máximo duas linhas: cada par é [linha 1, linha 2].
// Faixas, projetos, tempos e link são exemplos.

type Step = {
  name: "Envie" | "Junte" | "Ouça" | "Mande";
  clause: [string, string];
  detail: string;
  screen: RecorderScreen;
  lit: RecorderKey;
};

export const LANDING = {
  hero: {
    title: ["Guarde e mande", "suas demos"],
    sentence:
      "Suba o áudio do jeito que saiu, organize em álbuns, ouça no celular e mande um link para quem precisa ouvir.",
    action: "Começar grátis",
    login: "Entrar",
    screens: [
      {
        top: "Primeiro EP",
        title: "Voz guia, refrão",
        progress: 0.42,
        left: "1:21",
        right: "3:12",
      },
      {
        top: "Primeiro EP",
        title: "Beat 92 BPM",
        progress: 0.18,
        left: "0:30",
        right: "2:48",
      },
      {
        top: "Verão 2026",
        title: "Ponte v3",
        progress: 0.66,
        left: "0:43",
        right: "1:05",
      },
    ],
  },
  library: {
    title: ["Tudo que você grava", "num lugar só"],
    sentence: "A biblioteca guarda o original e uma versão leve de cada demo.",
  },
  steps: {
    title: "Como funciona",
    items: [
      {
        name: "Envie",
        clause: ["Primeiro, envie", "como saiu"],
        detail: "WAV, MP3, M4A, FLAC, AIFF ou o áudio do WhatsApp, até 200 MB. O original fica guardado como chegou.",
        screen: {
          top: "Enviando 64%",
          title: "Refrão novo.wav",
          progress: 0.64,
        },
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
        screen: {
          top: "Primeiro EP",
          title: "Voz guia, refrão",
          progress: 0.42,
          left: "1:21",
          right: "3:12",
        },
        lit: "play",
      },
      {
        name: "Mande",
        clause: ["Por fim, mande", "o link"],
        detail: "Um link para uma faixa ou para o álbum inteiro. Quem recebe ouve sem criar conta.",
        screen: {
          top: "Link copiado",
          title: "mydemos.app/s/Xk3p",
          progress: 1,
        },
        lit: "share",
      },
    ] satisfies Step[],
  },
  covers: {
    title: ["Cada projeto", "ganha uma capa"],
    sentence: "A arte nasce do nome do projeto. Escreva o nome do seu e veja. Não gostou? Peça outra.",
    initial: "Primeiro EP",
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
  },
  features: {
    title: ["O que vem", "junto"],
    sentence: "O essencial para guardar, ouvir e mostrar suas demos, sem nada no caminho.",
    // Na ordem da grade: os dois quadros largos ficam em segundo na primeira linha e no fim da segunda.
    items: [
      {
        id: "light",
        name: "Versão leve",
        fact: "MP3 de 128 kbps para tocar rápido.",
      },
      {
        id: "original",
        name: "Original guardado",
        fact: "O arquivo como chegou, até 200 MB.",
      },
      {
        id: "space",
        name: "2 GB grátis",
        fact: "Original e versão leve contam no espaço.",
      },
      {
        id: "phone",
        name: "No celular como app",
        fact: "Adicione à tela inicial.",
      },
      {
        id: "whatsapp",
        name: "Direto do WhatsApp",
        fact: "No Android, compartilhe o áudio com o MyDemos.",
      },
      {
        id: "formats",
        name: "Oito formatos",
        fact: "mp3, wav, m4a, aac, flac, aiff, ogg e opus.",
      },
    ],
  },
  closing: {
    title: ["Comece pela", "primeira demo"],
    sentence: "Entre com o Google ou com seu email. Grátis, com 2 GB para suas demos.",
    action: "Começar grátis",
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
} as const;
