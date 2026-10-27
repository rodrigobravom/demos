"use client";

import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { Recorder } from "../../brand/Recorder";
import { buttonStyles } from "../../ui/buttonStyles";
import { fill } from "@/lib/i18n/fill";
import { useT } from "../../i18n/LocaleProvider";
import type { SceneOptions } from "../scenes/stage";
import { useScene } from "../scenes/useScene";

// Uma batida por etapa: são quatro nas duas línguas (o teste do dicionário garante a mesma forma).
const BEATS = 4;

// Uma batida por etapa. A timeline cruza os textos nas viradas e gira os carretéis do gravador da cena 720°;
// a tela e a tecla acesa trocam pelo React, que lê o data-beat do palco.
const SCENE: SceneOptions = {
  hold: 4,
  beats: BEATS,
  phone: "rest",
  build: (tl, { q }) => {
    const texts = q('[data-part="step-text"]');
    // Na virada é um corte: a etapa que sai some no mesmo instante em que a próxima aparece (que então sobe 24px).
    // Nunca há um ponto da rolagem sem texto, nem dois textos um por cima do outro. Some só a opacidade (não a
    // visibility): o leitor de tela continua lendo as quatro etapas. A opacidade fica nas próprias linhas (não no
    // invólucro), para o inspetor também ver que o texto de baixo está apagado, e não coberto.
    // As etapas ficam empilhadas na mesma célula: a da vez sobe para o topo da pilha, para clicar ou selecionar o
    // texto à mostra pegar ele, e não o texto apagado de outra etapa.
    texts.forEach((el, i) => {
      const at = i / BEATS;
      const lines = el.querySelectorAll("h3 > span, p");
      const step = el.closest("li");
      if (i === 0) gsap.set(step, { zIndex: 1 });
      if (i > 0) {
        // O estado inicial vai direto no elemento (um set na posição 0 da timeline só vale depois que a
        // rolagem se move); o matchMedia do palco desfaz isso na limpeza.
        gsap.set(lines, { opacity: 0 });
        tl.set(lines, { opacity: 1 }, at);
        tl.set(step, { zIndex: 1 }, at);
        tl.fromTo(el, { y: 24 }, { y: 0, ease: "power2.out", duration: 0.04, immediateRender: false }, at);
      }
      if (i < texts.length - 1) {
        tl.set(lines, { opacity: 0 }, (i + 1) / BEATS);
        tl.set(step, { zIndex: 0 }, (i + 1) / BEATS);
      }
    });
    tl.to(
      q('[data-part="live-recorder"] [data-part="reel"]'),
      { rotation: 720, transformOrigin: "50% 50%", duration: 1 },
      0,
    );
  },
};

// Cena 2, "o gravador explica". Viva (computador): o gravador parado à esquerda, a etapa da vez à direita.
// Composição final (celular, movimento reduzido, sem script): as quatro etapas empilhadas, cada uma com o seu
// gravador. Os nomes das etapas são atalhos: rolam até o meio da batida (ou até a etapa, na composição final).
export function StepsScene() {
  const ref = useRef<HTMLElement>(null);
  const { steps, ui, recorderLabel } = useT().landing;
  const [beat, setBeat] = useState(0);
  useScene(ref, SCENE);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const read = () => setBeat(Number(root.dataset.beat ?? 0));
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-beat"] });
    return () => observer.disconnect();
  }, []);

  const go = (i: number) => {
    const root = ref.current;
    if (!root) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (root.classList.contains("is-live")) {
      const top = root.offsetTop + (root.offsetHeight - window.innerHeight) * ((i + 0.5) / BEATS);
      window.scrollTo({ top, behavior });
    } else {
      document.getElementById(`etapa-${i}`)?.scrollIntoView({ behavior, block: "center" });
    }
  };

  const active = steps.items[beat] ?? steps.items[0];

  return (
    <section
      ref={ref}
      id="como-funciona"
      className="scene"
      data-scene="scene-steps"
      aria-labelledby="como-funciona-titulo"
    >
      <div className="scene-stage px-4 pt-28 md:px-8 md:pt-40">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="como-funciona-titulo" className="font-display text-head tracking-[-0.03em] uppercase">
            {steps.title}
          </h2>
          <div role="group" aria-label={ui.stepsGroup} className="flex flex-wrap gap-2">
            {steps.items.map((s, i) => (
              <button
                key={s.name}
                type="button"
                data-part="step-button"
                aria-current={i === beat ? "step" : undefined}
                onClick={() => go(i)}
                className={`${buttonStyles.secondary} text-base aria-[current=step]:in-[.is-live]:bg-putty aria-[current=step]:in-[.is-live]:text-ground`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div data-part="live" className="mt-14 md:mt-20">
          {/* Só com a cena viva: o gravador que mostra a etapa da vez. */}
          <div data-part="live-recorder" aria-hidden>
            <Recorder screen={active.screen} lit={active.lit} label={recorderLabel} />
          </div>
          <ol className="flex flex-col gap-20 md:gap-32">
            {steps.items.map((s, i) => (
              <li
                key={s.name}
                id={`etapa-${i}`}
                data-part="step"
                className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-8"
              >
                <div
                  data-part="recorder"
                  className={`w-[58vw] max-w-[300px] lg:col-span-5 lg:w-auto lg:max-w-[420px] lg:justify-self-center ${i % 2 ? "justify-self-end" : ""}`}
                >
                  <Recorder screen={s.screen} lit={s.lit} label={fill(ui.stepRecorder, { step: s.name })} />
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
      </div>
    </section>
  );
}
