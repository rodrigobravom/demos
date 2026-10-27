"use client";

import { useRef } from "react";
import { Recorder } from "../../brand/Recorder";
import { LibraryFragment } from "../Fragments";
import { useT } from "../../i18n/LocaleProvider";
import type { SceneOptions } from "../scenes/stage";
import { useScene } from "../scenes/useScene";

// A tela do gravador no desenho de 600x900: x 56–544, y 64–314. O centro dela é a origem da ampliação.
const SCREEN = { cx: 300, cy: 189, w: 488, h: 250 };

// A câmera entra na tela do gravador: ele cresce até a tela cobrir o palco (as medidas vêm do layout, sem
// transformações, então refazem certo ao mudar o tamanho da janela); a biblioteca real abre por cima da tela
// preta e o título sobe quando ela para.
const SCENE: SceneOptions = {
  hold: 2,
  phone: { hold: 1 },
  build: (tl, { stage, q }) => {
    const [recorder] = q('[data-part="recorder"]');
    const k = () => recorder.offsetWidth / 600;
    const scale = () => Math.max(stage.offsetWidth / (SCREEN.w * k()), stage.offsetHeight / (SCREEN.h * k())) * 1.08;
    tl.fromTo(
      recorder,
      // Começa inclinado como o da abertura e se endireita enquanto a câmera entra na tela.
      { x: 0, y: 0, scale: 1, rotation: -7, transformOrigin: () => `${SCREEN.cx * k()}px ${SCREEN.cy * k()}px` },
      {
        x: () => stage.offsetWidth / 2 - (recorder.offsetLeft + SCREEN.cx * k()),
        y: () => stage.offsetHeight / 2 - (recorder.offsetTop + SCREEN.cy * k()),
        scale,
        rotation: 0,
        ease: "power1.in",
        duration: 0.6,
      },
      0,
    );
    // Quando a tela já quase cobre o palco, o que ela mostra se apaga (fica a tela preta) e a biblioteca acende
    // por cima, sem nada da tela aparecendo através dela.
    tl.to(q('[data-part="recorder"] [data-part="screen"] > g'), { opacity: 0, duration: 0.08 }, 0.36);
    // A biblioteca, o título e a frase entram só pela opacidade (não pela visibility): o leitor de tela lê a cena
    // inteira desde o começo.
    tl.fromTo(
      q('[data-part="library"]'),
      { opacity: 0, scale: 0.96 },
      { opacity: 1, scale: 1, ease: "power2.out", duration: 0.15 },
      0.45,
    );
    // O gravador some enquanto a biblioteca termina de abrir, para o texto gigante da tela não sobrar nas bordas.
    tl.to(recorder, { autoAlpha: 0, duration: 0.1 }, 0.55);
    // Um tween por peça (com stagger, o estado inicial só valia para a primeira).
    q('[data-part="title"], [data-part="sentence"]').forEach((el, i) =>
      tl.fromTo(el, { y: 48, opacity: 0 }, { y: 0, opacity: 1, ease: "power2.out", duration: 0.15 }, 0.7 + i * 0.03),
    );
  },
};

// Cena 1, "a tela vira o app". Composição final (sem script, movimento reduzido): o título e a biblioteca real.
export function LibraryScene() {
  const ref = useRef<HTMLElement>(null);
  const { library, hero, recorderLabel } = useT().landing;
  useScene(ref, SCENE);
  return (
    <section ref={ref} className="scene" data-scene="scene-library" aria-labelledby="biblioteca-titulo">
      <div className="scene-stage px-4 pt-28 md:px-8 md:pt-40">
        {/* Só aparece com a cena viva: o gravador que a câmera atravessa. */}
        <div data-part="zoom" aria-hidden className="pointer-events-none absolute inset-0 items-center justify-center">
          <div data-move data-part="recorder" className="w-[min(70vw,56svh)] md:w-[min(40vw,70svh)]">
            <Recorder screen={hero.screens[0]} label={recorderLabel} />
          </div>
        </div>
        {/* A frase fica ao lado do título quando cabe e desce para baixo dele quando não cabe. */}
        <div data-part="heading" className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <h2
            id="biblioteca-titulo"
            data-move
            data-part="title"
            className="font-display text-head tracking-[-0.03em] uppercase"
          >
            <span className="block">{library.title[0]}</span>
            <span className="block">{library.title[1]}</span>
          </h2>
          <p data-move data-part="sentence" className="max-w-[34ch] text-body text-muted">
            {library.sentence}
          </p>
        </div>
        <div data-move data-part="library" className="mt-10 md:mt-14">
          <LibraryFragment className="h-[min(640px,82svh)] md:h-[min(720px,78svh)]" />
        </div>
      </div>
    </section>
  );
}
