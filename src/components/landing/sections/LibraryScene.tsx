import { LibraryFragment } from "../Fragments";
import { LANDING } from "../copy";

const { library } = LANDING;

// Cena 1, "a tela vira o app". Composição final: o título e a biblioteca real ocupando a tela.
// O movimento (a câmera entrando na tela do gravador) chega com o palco das cenas.
export function LibraryScene() {
  return (
    <section className="scene" data-scene="scene-library" aria-labelledby="biblioteca-titulo">
      <div className="scene-stage px-4 pt-28 md:px-8 md:pt-40">
        {/* A frase fica ao lado do título quando cabe e desce para baixo dele quando não cabe. */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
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
