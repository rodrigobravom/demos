"use client";

import { Recorder } from "../../brand/Recorder";
import { buttonStyles } from "../../ui/buttonStyles";
import { LANDING } from "../copy";

const { steps } = LANDING;

// Cena 2, "o gravador explica". Composição final: as quatro etapas empilhadas, cada uma com o gravador
// mostrando a etapa (tecla acesa e tela). Os nomes das etapas são atalhos que rolam até cada uma.
export function StepsScene() {
  const go = (i: number) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`etapa-${i}`)?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section id="como-funciona" className="scene" data-scene="scene-steps" aria-labelledby="como-funciona-titulo">
      <div className="scene-stage px-4 pt-28 md:px-8 md:pt-40">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="como-funciona-titulo" className="font-display text-head tracking-[-0.03em] uppercase">
            {steps.title}
          </h2>
          <div role="group" aria-label="Etapas" className="flex flex-wrap gap-2">
            {steps.items.map((s, i) => (
              <button
                key={s.name}
                type="button"
                data-part="step-button"
                onClick={() => go(i)}
                className={`${buttonStyles.secondary} text-base`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <ol className="mt-14 flex flex-col gap-20 md:mt-20 md:gap-32">
          {steps.items.map((s, i) => (
            <li
              key={s.name}
              id={`etapa-${i}`}
              data-part="step"
              className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-8"
            >
              <div
                data-move
                data-part="recorder"
                className="w-[58vw] max-w-[300px] lg:col-span-5 lg:w-auto lg:max-w-[420px] lg:justify-self-center"
              >
                <Recorder screen={s.screen} lit={s.lit} label={`Gravador na etapa ${s.name}`} />
              </div>
              <div data-move data-part="step-text" className="lg:col-span-7 lg:col-start-6">
                <h3 className="font-display text-head tracking-[-0.03em] uppercase">
                  <span className="block">{s.clause[0]}</span>
                  <span className="block">{s.clause[1]}</span>
                </h3>
                <p className="mt-5 max-w-[40ch] text-body text-muted md:mt-7">{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
