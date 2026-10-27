import type { Dictionary } from "../dictionary";

export const legal: Dictionary["legal"] = {
  home: "MyDemos, home page",
  ptPrevails: "If the two versions differ, the Portuguese version prevails.",
  privacy: {
    metaTitle: "Privacy — MyDemos",
    title: "Privacy",
    intro: "This page explains, in plain words, what data MyDemos keeps and why.",
    sections: [
      {
        heading: "What we store",
        items: [
          "Your email and, if you sign in with Google, your name.",
          "The audio files you upload and the names, projects and links you create.",
        ],
      },
      {
        heading: "What we use it for",
        text: "Only to make the app work: signing you in, storing and playing your demos and opening the links you share. We don't sell your data or use your audio for anything else.",
      },
      {
        heading: "Where it lives",
        text: "Your account and track details are stored on Supabase. Audio files are stored on Cloudflare R2. The site runs on Vercel.",
      },
      {
        heading: "Shared links",
        text: "Anyone with a link you created can listen to that demo (and download it, if you allow it). You can turn the link off whenever you want. Link pages don't show up in search engines.",
      },
      {
        heading: "Deleting your data",
        text: "In Account → “Delete my account”, everything is deleted for good: files, projects and links. This meets your rights under Brazil's data protection law (LGPD).",
      },
    ],
    contact: { heading: "Contact", lead: "Questions:" },
  },
  terms: {
    metaTitle: "Terms of use — MyDemos",
    title: "Terms of use",
    intro: "By using MyDemos, you agree to these terms.",
    sections: [
      {
        heading: "Your content",
        text: "You're responsible for the audio you upload and must have the right to store and share it. Your demos remain yours.",
      },
      {
        heading: "Storage",
        text: "Each account has a storage limit. When it runs out, you need to delete demos to upload new ones.",
      },
      {
        heading: "Misuse",
        text: "Accounts used to store illegal content, content that isn't audio or content that violates other people's rights may be suspended.",
      },
      {
        heading: "The service",
        text: "MyDemos is provided as is. Keep copies of your important files; we're not responsible for any loss.",
      },
    ],
  },
};
