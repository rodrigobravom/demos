"use client";

import Link from "next/link";
import { useState } from "react";
import { coverArt } from "@/lib/cover";
import { AlbumCover } from "../AlbumCover";
import { ReceivedFragment, ShareFragment } from "./Fragments";

type ChapterProps = {
  id: string;
  title: string;
  sentence: string;
  link: { href: string; label: string };
  ground: string;
  children: React.ReactNode;
  extra?: React.ReactNode;
  // poster: a peça no centro da tela, texto nos cantos. left/right: o texto ao lado da peça.
  layout?: "poster" | "left" | "right";
};

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

// Cada capítulo num campo inteiro no tom escuro da peça que ele mostra.
// As partes entram uma depois da outra: título, peça, frase, link.
function Chapter({ id, title, sentence, link, ground, children, extra, layout = "poster" }: ChapterProps) {
  const heading = (
    <h2 id={id} data-reveal className="max-w-[18ch] text-[28px] leading-tight font-medium md:text-4xl">
      {title}
    </h2>
  );
  const words = (
    <div data-reveal style={delay(200)} className="flex flex-col gap-4">
      <p className="max-w-[40ch] text-lg leading-relaxed text-text">{sentence}</p>
      {extra}
    </div>
  );
  const action = (
    <Link
      href={link.href}
      data-reveal
      style={delay(280)}
      className="flex min-h-11 items-center justify-self-start text-base font-medium underline underline-offset-4 md:justify-self-end"
    >
      {link.label}
    </Link>
  );
  const piece = (className: string) => (
    <div data-reveal="grow" style={delay(120)} className={`flex items-center justify-center ${className}`}>
      {children}
    </div>
  );

  if (layout === "poster") {
    return (
      <section
        aria-labelledby={id}
        className="relative flex min-h-[100svh] flex-col px-4 pt-16 pb-8 transition-colors duration-500 md:px-8 md:pt-20 md:pb-10"
        style={{ background: ground }}
      >
        {heading}
        {piece("flex-1 py-10")}
        <div className="grid gap-4 md:grid-cols-[minmax(0,36ch)_1fr] md:items-end">
          {words}
          {action}
        </div>
      </section>
    );
  }

  const textSide = layout === "left" ? "lg:col-start-1" : "lg:col-start-9";
  const pieceSide = layout === "left" ? "lg:col-start-6" : "lg:col-start-1";
  return (
    <section
      aria-labelledby={id}
      className="relative grid gap-12 px-4 py-24 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-8 lg:py-28"
      style={{ background: ground }}
    >
      <div className={`flex flex-col items-start gap-6 lg:col-span-4 lg:row-start-1 ${textSide}`}>
        {heading}
        {words}
        {action}
      </div>
      {piece(`lg:col-span-7 lg:row-start-1 lg:py-24 ${pieceSide}`)}
    </section>
  );
}

const SECOND = coverArt("Verão 2026").background;
const THIRD = coverArt("Ensaio aberto").background;

export function Chapters() {
  const [name, setName] = useState("Primeiro EP");
  const shown = name.trim() || "Primeiro EP";

  return (
    <>
      <Chapter
        id="capitulo-capa"
        title="Cada projeto ganha uma capa"
        sentence="A capa nasce do nome do projeto, nas cores dele. Escreva o nome do seu e veja."
        link={{ href: "/entrar", label: "Criar meu projeto" }}
        ground={`hsl(${coverArt(shown).hue} 30% 9%)`}
        extra={
          <input
            aria-label="Nome do álbum"
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            className="min-h-12 w-full max-w-[32ch] rounded-full border border-text/40 bg-transparent px-5 text-base text-text outline-none focus:border-text"
          />
        }
      >
        <AlbumCover name={shown} className="w-[min(78vw,58svh)]" />
      </Chapter>

      <Chapter
        id="capitulo-link"
        title="O link é seu"
        sentence="Quem recebe ouve na hora, sem criar conta. O botão de baixar só aparece se você ligar, e você desliga o link quando quiser."
        link={{ href: "/entrar", label: "Compartilhar minha demo" }}
        ground={SECOND}
        layout="left"
      >
        <div className="w-[min(88vw,420px)] lg:scale-[1.4]">
          <ShareFragment download />
        </div>
      </Chapter>

      <Chapter
        id="capitulo-app"
        title="Fica no celular como um app"
        sentence="Adicione o MyDemos à tela inicial. No Android, segure um áudio no WhatsApp, toque em Compartilhar e escolha o MyDemos."
        link={{ href: "/entrar", label: "Abrir o MyDemos" }}
        ground={THIRD}
        layout="right"
      >
        <div className="w-[min(88vw,340px)] lg:scale-[1.5]">
          <ReceivedFragment />
        </div>
      </Chapter>
    </>
  );
}
