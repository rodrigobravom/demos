// O palco das cenas de rolagem, portado do stage.js da taste skill: a seção fica (hold + 1) telas alta, o palco
// gruda na tela durante o hold e uma timeline do GSAP é arrastada pela rolagem. A rolagem é a do navegador
// (nada captura a roda do mouse). Movimento reduzido, celular em "rest" e falha de script mostram a composição final.

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { beatAt, type PhonePlan, scenePlan } from "./plan";

gsap.registerPlugin(ScrollTrigger);

export type SceneContext = { root: HTMLElement; stage: HTMLElement; phone: boolean; q: (sel: string) => HTMLElement[] };

export type SceneOptions = {
  hold: number;
  phone?: PhonePlan;
  beats?: number;
  // As posições da timeline são frações do hold: ela é completada até durar exatamente 1.
  build: (tl: gsap.core.Timeline, ctx: SceneContext) => void;
  buildPhone?: SceneOptions["build"];
};

// Liga a cena em root (<section class="scene"> com um <div class="scene-stage">) e devolve a limpeza.
// No root ficam is-live ou is-rest, --hold, --p (0 a 1) e data-beat, para o CSS e o React seguirem a cena.
export function createScene(root: HTMLElement, opts: SceneOptions): () => void {
  const stage = root.querySelector<HTMLElement>(":scope > .scene-stage") ?? (root.firstElementChild as HTMLElement);
  const q = (sel: string) => [...root.querySelectorAll<HTMLElement>(sel)];
  const mm = gsap.matchMedia();
  // motion e reduced se excluem: uma das duas sempre vale, então a função roda em qualquer tela.
  mm.add(
    {
      motion: "(prefers-reduced-motion: no-preference)",
      reduced: "(prefers-reduced-motion: reduce)",
      phone: "(max-width: 767px)",
      // Abaixo de 600px de altura os palcos não cabem (medido nas três cenas em 560 e 600).
      short: "(max-height: 599px)",
    },
    (c) => {
      const { reduced = false, phone = false, short = false } = c.conditions ?? {};
      const plan = scenePlan({ phone, reduced, short }, opts);
      if (plan.mode === "rest") {
        root.classList.remove("is-live");
        root.classList.add("is-rest");
        return () => root.classList.remove("is-rest");
      }
      root.classList.remove("is-rest");
      root.classList.add("is-live");
      root.style.setProperty("--hold", String(plan.hold));
      if (opts.beats) root.dataset.beat = "0";
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            root.style.setProperty("--p", self.progress.toFixed(4));
            if (opts.beats) root.dataset.beat = String(beatAt(self.progress, opts.beats));
          },
        },
      });
      const build = phone && opts.buildPhone ? opts.buildPhone : opts.build;
      build(tl, { root, stage, phone, q });
      if (tl.duration() < 1) tl.to({}, { duration: 1 - tl.duration() }, tl.duration());
      return () => {
        root.classList.remove("is-live");
        root.style.removeProperty("--hold");
        root.style.removeProperty("--p");
        delete root.dataset.beat;
      };
    },
  );
  return () => mm.revert();
}
