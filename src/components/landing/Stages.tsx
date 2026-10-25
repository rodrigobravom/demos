"use client";

import { useState } from "react";
import { AlbumFragment, PlayerFragment, ShareFragment, UploadFragment } from "./Fragments";

const STAGES = [
  { name: "Enviar", clause: ["Primeiro, envie", "o áudio como saiu."], fragment: <UploadFragment /> },
  { name: "Organizar", clause: ["Depois, junte", "tudo num álbum."], fragment: <AlbumFragment /> },
  { name: "Ouvir", clause: ["Então, ouça", "onde estiver."], fragment: <PlayerFragment /> },
  { name: "Compartilhar", clause: ["Por fim, mande", "o link."], fragment: <ShareFragment /> },
];

// Como funciona: uma régua de quatro paradas troca a frase e o pedaço do app ao mesmo tempo.
export function Stages() {
  const [stage, setStage] = useState(0);
  const current = STAGES[stage];
  const passed = (stage / (STAGES.length - 1)) * 100;

  return (
    <section id="como-funciona" aria-labelledby="stage-title" className="grid md:min-h-[88svh] md:grid-cols-2 md:grid-rows-[1fr_auto]">
      <div className="order-1 flex min-h-[46svh] items-center justify-center bg-surface px-4 py-10 md:order-none md:col-start-2 md:row-start-1 md:min-h-0">
        <div key={stage} className="swap flex w-full justify-center">
          {current.fragment}
        </div>
      </div>

      <div className="order-3 bg-ground px-4 pt-8 pb-10 md:order-none md:col-start-1 md:row-start-1 md:px-8 md:pt-16">
        <h2 id="stage-title" key={stage} className="swap text-[clamp(36px,4.6vw,76px)] leading-[1] font-medium tracking-[-0.03em]">
          {current.clause[0]}
          <br />
          {current.clause[1]}
        </h2>
      </div>

      <div className="order-2 bg-ground px-4 pt-6 md:order-none md:col-span-2 md:row-start-2 md:px-8 md:pt-0 md:pb-10">
        <div className="relative h-8">
          <div className="absolute inset-x-0 top-3 h-2 bg-raised">
            <div className="h-full bg-text" style={{ width: `${passed}%` }} />
          </div>
          <input
            type="range"
            min={0}
            max={STAGES.length - 1}
            step={1}
            value={stage}
            onChange={(e) => setStage(Number(e.target.value))}
            aria-label="Etapa"
            aria-valuetext={current.name}
            className="stage-range"
          />
        </div>
        <ol className="mt-4 grid grid-cols-2 gap-y-2 text-[15px] md:grid-cols-4 md:text-base">
          {STAGES.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => setStage(i)}
                className={`min-h-11 text-left ${i === stage ? "text-text" : "text-faint hover:text-muted"}`}
                aria-current={i === stage ? "step" : undefined}
              >
                {s.name}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
