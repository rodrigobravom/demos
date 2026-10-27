"use client";

import { useEffect, useState } from "react";
import { Recorder, type RecorderScreen } from "../brand/Recorder";

// O gravador da abertura: a tela troca de demo devagar (troca cruzada de 1,6s a cada 5,5s, a assinatura
// "slow crossfade" da direção), os carretéis giram e a luz REC pisca. Pausa com a aba oculta; com movimento
// reduzido fica na primeira demo.
export function HeroRecorder({ screens, label }: { screens: readonly RecorderScreen[]; label: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: number | undefined;
    const start = () => {
      timer = window.setInterval(() => setActive((i) => (i + 1) % screens.length), 5500);
    };
    const onVisibility = () => {
      window.clearInterval(timer);
      if (!document.hidden) start();
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [screens.length]);

  return <Recorder screen={screens[0]} screens={[...screens]} active={active} spin blink label={label} />;
}
