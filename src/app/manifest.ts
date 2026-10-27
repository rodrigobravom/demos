import type { MetadataRoute } from "next";
import { getDictionary } from "@/lib/i18n/dictionary";
import { htmlLang } from "@/lib/i18n/locale";
import { getLocale } from "@/lib/i18n/server";

const AUDIO_TYPES = ["audio/*", ".mp3", ".wav", ".m4a", ".aac", ".flac", ".aif", ".aiff", ".ogg", ".opus"];

// O navegador pede o manifesto sem cookies: a língua vem do país e do Accept-Language.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const locale = await getLocale();
  return {
    name: "MyDemos",
    short_name: "MyDemos",
    description: getDictionary(locale).common.meta.description,
    start_url: "/biblioteca",
    display: "standalone",
    background_color: "#141414",
    theme_color: "#141414",
    lang: htmlLang(locale),
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png" },
      { src: "/icons/512", sizes: "512x512", type: "image/png" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Android: o app aparece na lista "Compartilhar" (ex.: segurar um áudio no WhatsApp).
    share_target: {
      action: "/share-target",
      method: "POST",
      enctype: "multipart/form-data",
      params: { files: [{ name: "audio", accept: AUDIO_TYPES }] },
    },
  };
}
