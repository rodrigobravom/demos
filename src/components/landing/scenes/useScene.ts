"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type RefObject, useEffect } from "react";
import { createScene, type SceneOptions } from "./stage";

// Liga a cena quando as fontes chegam (elas decidem as alturas que o ScrollTrigger mede) e desliga ao desmontar.
// opts precisa ser estável (uma constante do módulo): uma identidade nova refaz a cena.
export function useScene(ref: RefObject<HTMLElement | null>, opts: SceneOptions): void {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup: (() => void) | null = null;
    let gone = false;
    document.fonts.ready.then(() => {
      if (gone) return;
      cleanup = createScene(root, opts);
      ScrollTrigger.refresh();
    });
    return () => {
      gone = true;
      cleanup?.();
    };
  }, [ref, opts]);
}
