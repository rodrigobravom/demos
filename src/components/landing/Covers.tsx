"use client";

import { useState } from "react";
import { coverArt, randomCoverSeed } from "@/lib/cover";
import { buttonStyles } from "../ui/buttonStyles";
import { AlbumCover } from "../AlbumCover";
import { useT } from "../i18n/LocaleProvider";

// A coisa viva da página: o visitante escreve o nome do álbum e a capa nasce, com a seção inteira
// num tom escuro tirado do fundo dela. Embaixo do campo, as capas de outros três projetos.
export function Covers() {
  const { covers, ui } = useT().landing;
  const [name, setName] = useState<string>(covers.initial);
  // "Outra arte" sorteia uma semente só na tela (nada é salvo); digitar volta para a arte do nome.
  // O exemplo começa com a semente do dicionário, para ter a mesma arte nas duas línguas.
  const [seed, setSeed] = useState<number | null>(covers.initialSeed);
  const shown = name.trim() || covers.initial;
  // Campo vazio: volta ao nome de exemplo, com a arte dele.
  const shownSeed = name.trim() ? seed : (seed ?? covers.initialSeed);

  return (
    <section
      aria-labelledby="capas-titulo"
      className="overflow-hidden px-4 py-24 transition-colors duration-500 md:px-8 md:py-32"
      style={{ background: `color-mix(in oklab, ${coverArt(shown, shownSeed).palette.ground} 14%, var(--color-ground))` }}
    >
      {/* Computador largo: texto, campo e capas pequenas à esquerda, a capa grande à direita ocupando as duas linhas.
          Tablet: o título em cima; embaixo, o campo e as capas pequenas ao lado da capa grande. */}
      <div className="grid gap-x-8 gap-y-10 md:grid-cols-12 xl:items-center">
        <div className="md:col-span-12 xl:col-span-7 xl:row-start-1 xl:self-end">
          <h2 id="capas-titulo" data-reveal className="font-display text-head tracking-[-0.03em] uppercase">
            <span className="block">{covers.title[0]}</span>
            <span className="block">{covers.title[1]}</span>
          </h2>
          <p className="mt-6 max-w-[36ch] text-body">{covers.sentence}</p>
        </div>
        <div className="flex flex-col items-start md:col-span-5 md:self-end xl:col-span-7 xl:row-start-2 xl:self-start">
          <div className="flex w-full max-w-[34rem] gap-2">
            <input
              aria-label={ui.albumName}
              value={name}
              maxLength={40}
              onChange={(e) => {
                setName(e.target.value);
                setSeed(null);
              }}
              className="min-h-12 min-w-0 flex-1 rounded-[var(--radius-control)] border-2 border-text/35 bg-transparent px-4 text-base text-text outline-none focus:border-text"
            />
            <button
              type="button"
              className={`${buttonStyles.secondary} shrink-0`}
              onClick={() => setSeed(randomCoverSeed())}
            >
              {covers.another}
            </button>
          </div>
          {/* A grade da tela Projetos do app, com outros três projetos: um fragmento de interface. */}
          <ul
            data-ui
            aria-label={ui.otherProjects}
            className="mt-12 grid w-full max-w-[36rem] grid-cols-3 gap-x-[14px]"
          >
            {covers.others.map((other, i) => (
              <li
                key={other.name}
                data-reveal="grow"
                style={{ "--delay": `${150 + i * 140}ms` } as React.CSSProperties}
              >
                <AlbumCover name={other.name} seed={other.seed} showName={false} />
                <span className="mt-2 flex flex-col">
                  <span className="truncate text-sm font-medium">{other.name}</span>
                  <span className="num text-xs text-faint">{other.tracks}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-end md:col-span-7 xl:col-span-5 xl:col-start-8 xl:row-span-2 xl:row-start-1">
          {/* A capa é a peça real do app (a mesma da tela do projeto): um fragmento de interface. */}
          <div data-ui className="w-full xl:max-w-[min(100%,76svh)]">
            <AlbumCover name={shown} seed={shownSeed} className="w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
