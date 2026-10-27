import type { Dictionary } from "../dictionary";

export const common: Dictionary["common"] = {
  meta: {
    title: "MyDemos",
    description:
      "Keep your demos, organize them into albums, listen on your phone and send a link to whoever needs to hear them.",
    image: "Keep your demos in albums and send a link to whoever needs to hear them.",
  },
  cover: "{name} cover",
  errors: { offline: "No connection", generic: "Something went wrong. Try again." },
  language: {
    label: "Language",
    description: "The site's language on this device.",
    pt: "PT",
    en: "EN",
    ptFull: "Português",
    enFull: "English",
  },
};
