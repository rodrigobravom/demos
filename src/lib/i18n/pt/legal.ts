// Privacidade e Termos: as mesmas seções nas duas línguas. A versão em português é a que vale.
export type LegalSection = { heading: string; text?: string; items?: string[] };
export type LegalDoc = { metaTitle: string; title: string; intro: string; sections: LegalSection[] };

export const legal: {
  home: string;
  // Só a tradução avisa que o português prevalece; em português fica vazio e a nota não aparece.
  ptPrevails: string;
  privacy: LegalDoc & { contact: { heading: string; lead: string } };
  terms: LegalDoc;
} = {
  home: "MyDemos, página inicial",
  ptPrevails: "",
  privacy: {
    metaTitle: "Privacidade — MyDemos",
    title: "Privacidade",
    intro: "Este texto explica, de forma simples, quais dados o MyDemos guarda e por quê.",
    sections: [
      {
        heading: "O que guardamos",
        items: [
          "Seu email e, se você entrar com Google, o seu nome.",
          "Os arquivos de áudio que você envia e os nomes, projetos e links que você cria.",
        ],
      },
      {
        heading: "Para que usamos",
        text: "Só para fazer o app funcionar: entrar na sua conta, guardar e tocar suas demos e abrir os links que você compartilha. Não vendemos seus dados nem usamos seus áudios para outra finalidade.",
      },
      {
        heading: "Onde ficam",
        text: "Conta e informações das faixas ficam no Supabase. Os arquivos de áudio ficam no Cloudflare R2. O site roda na Vercel.",
      },
      {
        heading: "Links compartilhados",
        text: "Qualquer pessoa com um link que você gerou pode ouvir aquela demo (e baixar, se você permitir). Você pode desativar o link quando quiser. As páginas de link não aparecem em buscadores.",
      },
      {
        heading: "Excluir seus dados",
        text: "Em Conta → “Excluir minha conta”, tudo é apagado para sempre: arquivos, projetos e links. Isso atende aos seus direitos pela LGPD.",
      },
    ],
    contact: { heading: "Contato", lead: "Dúvidas:" },
  },
  terms: {
    metaTitle: "Termos de uso — MyDemos",
    title: "Termos de uso",
    intro: "Ao usar o MyDemos, você concorda com estes termos.",
    sections: [
      {
        heading: "Seu conteúdo",
        text: "Você é responsável pelos áudios que envia e precisa ter o direito de guardá-los e compartilhá-los. As demos continuam sendo suas.",
      },
      {
        heading: "Espaço",
        text: "Cada conta tem um limite de espaço. Quando ele acaba, é preciso apagar demos para enviar novas.",
      },
      {
        heading: "Uso indevido",
        text: "Contas usadas para guardar conteúdo ilegal, que não seja áudio ou que viole direitos de outras pessoas podem ser suspensas.",
      },
      {
        heading: "Serviço",
        text: "O MyDemos é oferecido como está. Mantenha cópias dos seus arquivos importantes; não nos responsabilizamos por perdas.",
      },
    ],
  },
};
