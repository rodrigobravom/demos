"use client";

import { gsap } from "gsap";
import { useRef } from "react";
import { Recorder } from "../../brand/Recorder";
import { PhoneSharedFragment, ShareControls } from "../Fragments";
import { useT } from "../../i18n/LocaleProvider";
import type { SceneOptions } from "../scenes/stage";
import { useScene } from "../scenes/useScene";

// O que o dono deixa ligado em cada estado, e o que o celular de quem recebe mostra.
const STATES = [
  { download: false, active: true },
  { download: true, active: true },
  { download: true, active: false },
];

// A tecla ↗ no desenho de 600x900 do gravador: de onde a etiqueta do link sai.
const SHARE_KEY = { x: 470 / 600, y: 790 / 900 };

// Em que ponto da cena cada frase assume: a do download quando o interruptor liga, a última quando o link desliga.
// A troca é um corte (sem intervalo vazio entre uma frase e a outra).
const BEAT_CUTS = [0, 0.56, 0.8];

// O link sai da tecla ↗ como uma etiqueta e atravessa até o celular; o celular entra e a faixa toca; o dono liga
// "Permitir download" e o Baixar aparece; por fim desliga "Link ativo" e o celular mostra o link indisponível.
// As posições vêm do layout (offsets), então refazem certo ao mudar o tamanho da janela.
const SCENE: SceneOptions = {
  hold: 2,
  beats: 3,
  phone: { hold: 1 },
  build: (tl, { q }) => {
    const one = (sel: string) => q(sel)[0];
    const recorder = one('[data-part="live-recorder"]');
    const phone = one('[data-part="live-phone"]');
    const chip = one('[data-part="link-chip"]');
    const from = () => ({
      x: recorder.offsetLeft + recorder.offsetWidth * SHARE_KEY.x - chip.offsetWidth / 2,
      y: recorder.offsetTop + recorder.offsetHeight * SHARE_KEY.y - chip.offsetHeight / 2,
    });
    const to = () => ({
      x: phone.offsetLeft + phone.offsetWidth / 2 - chip.offsetWidth / 2,
      y: phone.offsetTop + phone.offsetHeight * 0.3 - chip.offsetHeight / 2,
    });
    tl.fromTo(
      chip,
      { x: () => from().x, y: () => from().y, scale: 0.6, autoAlpha: 0 },
      { scale: 1, autoAlpha: 1, duration: 0.05 },
      0,
    );
    tl.to(chip, { x: () => to().x, y: () => to().y, ease: "power1.inOut", duration: 0.25 }, 0.05);
    tl.to(chip, { scale: 0.4, autoAlpha: 0, duration: 0.06 }, 0.3);
    q('[data-part="live-side"] > *').forEach((el) =>
      tl.fromTo(el, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: "power2.out", duration: 0.1 }, 0.28),
    );
    tl.fromTo(
      q('[data-part="live-phone"] [data-part="phone-progress"]'),
      { scaleX: 0.15 },
      { scaleX: 1, duration: 0.22 },
      0.38,
    );

    const download = '[data-part="live-side"] [data-part="toggle-download"]';
    tl.to(q(`${download} [data-part="toggle-knob"]`), { x: 12, duration: 0.05 }, 0.6);
    tl.fromTo(q(`${download} [data-part="toggle-on"]`), { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.6);
    tl.fromTo(
      q('[data-part="live-phone"] [data-part="phone-download"]'),
      { autoAlpha: 0, scale: 0.8 },
      { autoAlpha: 1, scale: 1, duration: 0.06 },
      0.64,
    );

    const active = '[data-part="live-side"] [data-part="toggle-active"]';
    tl.to(q(`${active} [data-part="toggle-knob"]`), { x: -12, duration: 0.05 }, 0.82);
    tl.fromTo(q(`${active} [data-part="toggle-on"]`), { opacity: 1 }, { opacity: 0, duration: 0.05 }, 0.82);
    tl.fromTo(
      q('[data-part="live-phone"] [data-part="phone-off"]'),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.06 },
      0.86,
    );

    // Só a opacidade (não a visibility): o leitor de tela lê as três frases. Ela fica nas próprias linhas, como na
    // cena 2, para o texto de baixo contar como apagado, e não coberto.
    // A frase da vez fica no topo da pilha, como as etapas da cena 2.
    q('[data-part="beat-text"]').forEach((el, i) => {
      const at = BEAT_CUTS[i];
      const lines = el.querySelectorAll("h3 > span, p");
      if (i === 0) gsap.set(el, { zIndex: 1 });
      if (i > 0) {
        // O estado inicial vai direto no elemento (um set na posição 0 da timeline só vale depois que a
        // rolagem se move); o matchMedia do palco desfaz isso na limpeza.
        gsap.set(lines, { opacity: 0 });
        tl.set(lines, { opacity: 1 }, at);
        tl.set(el, { zIndex: 1 }, at);
        tl.fromTo(el, { y: 24 }, { y: 0, ease: "power2.out", duration: 0.04, immediateRender: false }, at);
      }
      if (i < BEAT_CUTS.length - 1) {
        tl.set(lines, { opacity: 0 }, BEAT_CUTS[i + 1]);
        tl.set(el, { zIndex: 0 }, BEAT_CUTS[i + 1]);
      }
    });
  },
};

// Cena 3, "o link viaja". Composição final (sem script, movimento reduzido): os três estados lado a lado, cada um
// com os interruptores do dono em cima e o celular de quem recebe embaixo.
export function LinkScene() {
  const ref = useRef<HTMLElement>(null);
  const { link, recorderLabel } = useT().landing;
  useScene(ref, SCENE);
  return (
    <section ref={ref} className="scene" data-scene="scene-link" aria-labelledby="link-titulo">
      <div className="scene-stage px-4 pt-28 md:px-8 md:pt-40">
        <div data-part="top" className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
          <h2 id="link-titulo" className="font-display text-head tracking-[-0.03em] uppercase">
            {link.title}
          </h2>
          {/* Só com a cena viva: as três frases na mesma célula, uma de cada vez. */}
          <div data-part="beats" className="w-full md:w-[min(34rem,55%)]">
            {link.beats.map(([first, second], i) => (
              <div key={first} data-move data-part="beat-text">
                <h3 className="font-display text-lead tracking-[-0.03em] uppercase">
                  <span className="block">{first}</span>
                  <span className="block">{second}</span>
                </h3>
                <p className="mt-3 max-w-[40ch] text-body text-muted">{link.details[i]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Só com a cena viva: o gravador com o link copiado, a etiqueta que viaja e o celular de quem recebe. */}
        <div data-part="live" aria-hidden>
          <div data-part="live-recorder">
            <Recorder screen={{ ...link.screen, progress: 1 }} lit="share" label={recorderLabel} />
          </div>
          <div data-part="live-side">
            <ShareControls download={false} active />
            <div data-part="live-phone">
              <PhoneSharedFragment live />
            </div>
          </div>
          <span
            data-move
            data-part="link-chip"
            className="absolute top-0 left-0 rounded-[var(--radius-control)] bg-accent px-3 py-2 text-sm font-medium whitespace-nowrap text-ground"
          >
            {link.screen.title}
          </span>
        </div>

        {/* Lado a lado só a partir de 1440px (wide), onde a linha mais longa ("desligue quando quiser") cabe na coluna;
            de 768px a 1439px, cada estado é uma linha com o celular à esquerda e o texto à direita; no celular, empilhados. */}
        <ol
          data-part="rest"
          className="mt-12 flex flex-col gap-16 md:mt-16 lg:gap-24 wide:grid wide:grid-cols-3 wide:gap-6"
        >
          {link.beats.map(([first, second], i) => (
            <li
              key={first}
              data-part="link-state"
              className="flex flex-col md:grid md:grid-cols-12 md:items-center md:gap-x-8 wide:flex wide:items-stretch"
            >
              <div className="w-[72vw] max-w-[300px] md:col-span-5 md:w-full md:justify-self-center">
                <div data-part="controls">
                  <ShareControls download={STATES[i].download} active={STATES[i].active} />
                </div>
                <div data-part="phone" className="mt-4">
                  <PhoneSharedFragment download={STATES[i].download} off={!STATES[i].active} />
                </div>
              </div>
              <div className="md:col-span-7 md:col-start-6 wide:w-full">
                <h3 className="mt-8 font-display text-lead tracking-[-0.03em] uppercase md:mt-0 wide:mt-8">
                  <span className="block">{first}</span>
                  <span className="block">{second}</span>
                </h3>
                <p className="mt-3 max-w-[34ch] text-body text-muted">{link.details[i]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
