"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type RefObject, useEffect } from "react";
import { createScene, type SceneOptions } from "./stage";

// Liga a cena assim que o componente monta (quanto antes as seções ganham a altura final, menos a página pula sob
// quem já está rolando) e refaz as medidas quando as fontes chegam, porque elas mudam as alturas que o
// ScrollTrigger mede. opts precisa ser estável (uma constante do módulo): uma identidade nova refaz a cena.
export function useScene(ref: RefObject<HTMLElement | null>, opts: SceneOptions): void {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let gone = false;
    const cleanup = createScene(root, opts);
    document.fonts.ready.then(() => {
      if (!gone) ScrollTrigger.refresh();
    });
    return () => {
      gone = true;
      cleanup();
    };
  }, [ref, opts]);
}
