import { PhoneSharedFragment, ShareControls } from "../Fragments";
import { LANDING } from "../copy";

const { link } = LANDING;

// O que o dono deixa ligado em cada estado, e o que o celular de quem recebe mostra.
const STATES = [
  { download: false, active: true },
  { download: true, active: true },
  { download: true, active: false },
];

// Cena 3, "o link viaja". Composição final: os três estados lado a lado, cada um com os interruptores
// do dono em cima e o celular de quem recebe embaixo.
export function LinkScene() {
  return (
    <section className="scene" data-scene="scene-link" aria-labelledby="link-titulo">
      <div className="scene-stage px-4 pt-28 md:px-8 md:pt-40">
        <h2 id="link-titulo" className="font-display text-head tracking-[-0.03em] uppercase">
          {link.title}
        </h2>
        {/* Lado a lado só a partir de 1440px (wide), onde a linha mais longa ("desligue quando quiser") cabe na coluna;
            de 768px a 1439px, cada estado é uma linha com o celular à esquerda e o texto à direita; no celular, empilhados. */}
        <ol className="mt-12 flex flex-col gap-16 md:mt-16 lg:gap-24 wide:grid wide:grid-cols-3 wide:gap-6">
          {link.beats.map(([first, second], i) => (
            <li
              key={first}
              data-part="link-state"
              className="flex flex-col md:grid md:grid-cols-12 md:items-center md:gap-x-8 wide:flex wide:items-stretch"
            >
              <div className="w-[72vw] max-w-[300px] md:col-span-5 md:w-full md:justify-self-center">
                <div data-move data-part="controls">
                  <ShareControls download={STATES[i].download} active={STATES[i].active} />
                </div>
                <div data-move data-part="phone" className="mt-4">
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
