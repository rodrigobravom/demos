import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getT } from "@/lib/i18n/server";
import { getSharedItem } from "@/lib/share/server";
import { SharedView } from "./SharedView";

type Props = { params: Promise<{ token: string }> };

// Metadados e página leem o mesmo link uma vez só por requisição.
const loadShared = cache(getSharedItem);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const [item, { share }] = await Promise.all([loadShared(token), getT()]);
  return {
    title: item ? `${item.title} — MyDemos` : "MyDemos",
    description: share.metaDescription,
    robots: { index: false, follow: false },
    // Definir openGraph aqui substitui o da raiz, então a imagem padrão é repetida.
    openGraph: item
      ? {
          title: item.title,
          description: share.metaDescription,
          siteName: "MyDemos",
          images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
        }
      : undefined,
  };
}

export default async function SharedPage({ params }: Props) {
  const { token } = await params;
  const item = await loadShared(token);
  if (!item) notFound();

  return (
    <SharedView
      token={token}
      kind={item.kind}
      title={item.title}
      cover={item.cover}
      allowDownload={item.link.allowDownload}
      tracks={item.tracks.map((t) => ({ id: t.id, title: t.title, durationSeconds: t.durationSeconds }))}
    />
  );
}
