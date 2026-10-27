import type { MetadataRoute } from "next";

const AUDIO_TYPES = ["audio/*", ".mp3", ".wav", ".m4a", ".aac", ".flac", ".aif", ".aiff", ".ogg", ".opus"];

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MyDemos",
    short_name: "MyDemos",
    description: "Guarde suas demos, organize em álbuns, ouça no celular e mande um link para quem precisa ouvir.",
    start_url: "/biblioteca",
    display: "standalone",
    background_color: "#141414",
    theme_color: "#141414",
    lang: "pt-BR",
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
