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
};

// Um capítulo por tela: o campo inteiro na cor mais escura da peça do centro, texto nos cantos.
function Chapter({ id, title, sentence, link, ground, children, extra }: ChapterProps) {
  return (
    <section
      aria-labelledby={id}
      data-reveal="grow"
      className="relative flex min-h-[100svh] flex-col px-4 py-6 transition-colors duration-500 md:px-8 md:py-8"
      style={{ background: ground }}
    >
      <h2 id={id} className="max-w-[18ch] text-2xl leading-tight font-medium md:text-[clamp(28px,2.4vw,36px)]">
        {title}
      </h2>
      <div className="flex flex-1 items-center justify-center py-8">{children}</div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,32ch)_1fr] md:items-end">
        <div className="flex flex-col gap-4">
          <p className="text-base leading-relaxed text-text md:text-[17px]">{sentence}</p>
          {extra}
        </div>
        <Link
          href={link.href}
          className="justify-self-start text-base font-medium underline underline-offset-4 md:justify-self-end"
        >
          {link.label}
        </Link>
      </div>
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
        ground={coverArt(shown).background}
        extra={
          <label className="flex flex-col gap-2 text-sm font-medium">
            Nome do álbum
            <input
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              className="min-h-11 w-full max-w-[32ch] rounded-full border border-text/40 bg-transparent px-4 text-base text-text outline-none focus:border-text"
            />
          </label>
        }
      >
        <AlbumCover name={shown} className="w-[min(78vw,62svh)]" />
      </Chapter>

      <Chapter
        id="capitulo-link"
        title="O link é seu"
        sentence="Quem recebe ouve na hora, sem criar conta. O botão de baixar só aparece se você ligar, e você desliga o link quando quiser."
        link={{ href: "/entrar", label: "Compartilhar minha demo" }}
        ground={SECOND}
      >
        <div className="w-[min(88vw,420px)] md:scale-125">
          <ShareFragment download />
        </div>
      </Chapter>

      <Chapter
        id="capitulo-app"
        title="Fica no celular como um app"
        sentence="Adicione o Demos à tela inicial. No Android, segure um áudio no WhatsApp, toque em Compartilhar e escolha o Demos."
        link={{ href: "/entrar", label: "Abrir o Demos" }}
        ground={THIRD}
      >
        <div className="w-[min(88vw,340px)] md:scale-125">
          <ReceivedFragment />
        </div>
      </Chapter>
    </>
  );
}
