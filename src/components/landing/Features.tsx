import type { Dictionary } from "@/lib/i18n/dictionary";
import type { FeatureId } from "@/lib/i18n/pt/landing";
import { getT } from "@/lib/i18n/server";

type Specimens = Dictionary["landing"]["features"]["specimens"];

const PUTTY = "#d9d4cb";
const GROUND = "#141414";
const RAISED = "#262625";
const MUTED = "#a39e95";
const AMBER = "#f2b33d";

// Um objeto desenhado para cada recurso, no centro do seu quadro de cor. Posicionado por cima do quadro, para não
// pesar na altura da linha da grade (o quadro largo fica exatamente da altura dos vizinhos).
const svg = "absolute inset-0 m-auto h-[70%] w-auto max-w-[86%]";

function Seal() {
  return (
    <svg viewBox="0 0 200 250" className={svg} aria-hidden>
      <circle cx={100} cy={125} r={86} fill={PUTTY} />
      <circle
        cx={100}
        cy={125}
        r={72}
        fill="none"
        stroke={GROUND}
        strokeWidth={3}
        strokeDasharray="3 9"
        strokeLinecap="round"
      />
      <text x={100} y={136} textAnchor="middle" fontSize={50} fill={GROUND} className="font-display">
        128
      </text>
      <text x={100} y={168} textAnchor="middle" fontSize={19} fill={GROUND} className="font-sans">
        kbps
      </text>
    </svg>
  );
}

// Alturas fixas das barras da forma de onda (o mesmo desenho no servidor e no navegador).
const WAVE = [
  18, 34, 52, 40, 70, 58, 88, 64, 46, 76, 96, 72, 54, 84, 62, 38, 58, 80, 66, 44, 30, 52, 74, 60, 42, 28, 46, 34, 22,
  16,
];

function OriginalFile({ specimens }: { specimens: Specimens }) {
  return (
    <svg viewBox="0 0 400 250" className={svg} aria-hidden>
      <rect x={16} y={24} width={368} height={202} rx={16} fill={GROUND} />
      <text x={44} y={70} fontSize={20} fontWeight={500} fill="#e9e5dd" className="font-sans">
        {specimens.file}
      </text>
      <text x={356} y={70} textAnchor="end" fontSize={17} fill="#8f8a82" className="font-sans num">
        {specimens.size}
      </text>
      {WAVE.map((h, i) => (
        <rect key={i} x={44 + i * 10.4} y={152 - h / 2} width={6} height={h} rx={3} fill={PUTTY} />
      ))}
    </svg>
  );
}

function Meter({ specimens }: { specimens: Specimens }) {
  return (
    <svg viewBox="0 0 200 250" className={svg} aria-hidden>
      <text x={100} y={118} textAnchor="middle" fontSize={46} fill={PUTTY} className="font-display">
        2 GB
      </text>
      <rect x={24} y={146} width={152} height={14} rx={7} fill={GROUND} />
      <rect data-part="meter-fill" x={24} y={146} width={34} height={14} rx={7} fill={AMBER} />
      <text x={24} y={192} fontSize={16} fill={MUTED} className="font-sans num">
        {specimens.used}
      </text>
    </svg>
  );
}

function PhoneApp() {
  const cells = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  return (
    <svg viewBox="0 0 200 250" className={svg} aria-hidden>
      <rect x={46} y={14} width={108} height={222} rx={22} fill={PUTTY} />
      <rect x={54} y={22} width={92} height={206} rx={15} fill={GROUND} />
      {cells.map((c) => {
        const x = 64 + (c % 3) * 26;
        const y = 44 + Math.floor(c / 3) * 30;
        if (c === 4)
          return (
            <g key={c}>
              <rect x={x} y={y} width={20} height={20} rx={5} fill={PUTTY} />
              <rect x={x + 3} y={y + 3} width={14} height={6} rx={1.5} fill={GROUND} />
              <circle cx={x + 7} cy={y + 14} r={2.6} fill="none" stroke={GROUND} strokeWidth={1.4} />
              <circle cx={x + 13} cy={y + 14} r={2.6} fill="none" stroke={GROUND} strokeWidth={1.4} />
            </g>
          );
        return <rect key={c} x={x} y={y} width={20} height={20} rx={5} fill={RAISED} />;
      })}
    </svg>
  );
}

function VoiceNote() {
  return (
    <svg viewBox="0 0 200 250" className={svg} aria-hidden>
      <path
        d="M40 72 h132 a20 20 0 0 1 20 20 v52 a20 20 0 0 1 -20 20 H58 l-26 18 v-26 a20 20 0 0 1 -12 -18 v-46 a20 20 0 0 1 20 -20 z"
        fill={GROUND}
      />
      <circle cx={58} cy={118} r={20} fill={PUTTY} />
      <path d="M52 107 L68 118 L52 129 Z" fill={GROUND} />
      {[10, 18, 26, 14, 22, 30, 16, 24, 12, 20, 8].map((h, i) => (
        <rect key={i} x={88 + i * 8} y={112 - h / 2} width={4} height={h} rx={2} fill={MUTED} />
      ))}
      <text x={176} y={152} textAnchor="end" fontSize={14} fill={MUTED} className="font-sans num">
        0:48
      </text>
    </svg>
  );
}

const FORMATS = ["mp3", "wav", "m4a", "aac", "flac", "aiff", "ogg", "opus"];

function FormatTags() {
  return (
    <svg viewBox="0 0 400 250" className={svg} aria-hidden>
      {FORMATS.map((f, i) => {
        const x = 26 + (i % 4) * 90;
        const y = i < 4 ? 66 : 138;
        return (
          <g key={f} transform={`rotate(${i % 2 ? 3 : -3} ${x + 39} ${y + 22})`}>
            <rect x={x} y={y} width={78} height={44} rx={10} fill={PUTTY} />
            <text
              x={x + 39}
              y={y + 29}
              textAnchor="middle"
              fontSize={19}
              fontWeight={500}
              fill={GROUND}
              className="font-sans"
            >
              {f}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const ART: Record<FeatureId, (props: { specimens: Specimens }) => React.ReactElement> = {
  light: Seal,
  original: OriginalFile,
  space: Meter,
  phone: PhoneApp,
  whatsapp: VoiceNote,
  formats: FormatTags,
};

const WIDE = new Set(["original", "formats"]);
// Os quadros alternam três campos da paleta: painel, massa e painel interno.
const FIELDS = ["bg-surface", "bg-putty", "bg-raised"];

// Recursos (blueprint "specimens on colour tiles"): título à esquerda, seis quadros com um objeto cada,
// nome e fato embaixo de cada quadro, fora dele.
export async function Features() {
  const { features } = (await getT()).landing;
  return (
    <section aria-labelledby="recursos-titulo" className="px-4 py-28 md:px-8 md:py-40">
      <div className="grid gap-10 xl:grid-cols-12 xl:gap-x-[10px]">
        <div className="xl:col-span-4">
          <h2 id="recursos-titulo" data-reveal="lift" className="font-display text-head tracking-[-0.03em] uppercase">
            <span className="block">{features.title[0]}</span>
            <span className="block">{features.title[1]}</span>
          </h2>
          <p className="mt-5 max-w-[30ch] text-body text-muted">{features.sentence}</p>
        </div>
        {/* Cada item ocupa duas linhas da grade (quadro e texto) por subgrid: o quadro largo fica da altura dos
            vizinhos e os nomes alinham na mesma linha. No celular o largo ocupa a linha sozinho, em 8:5. */}
        <ul className="grid grid-flow-dense grid-cols-2 gap-x-2 md:grid-cols-4 md:gap-x-[10px] xl:col-span-8">
          {features.items.map((f, i) => {
            const Art = ART[f.id];
            const wide = WIDE.has(f.id);
            return (
              <li
                key={f.id}
                data-reveal="lift"
                style={{ "--delay": `${i * 90}ms` } as React.CSSProperties}
                className={`row-span-2 grid grid-rows-subgrid ${wide ? "col-span-2" : ""}`}
              >
                <div
                  className={`relative overflow-hidden rounded-[var(--radius-card)] ${FIELDS[i % 3]} ${wide ? "aspect-[8/5] md:aspect-auto" : "aspect-[4/5]"}`}
                >
                  <Art specimens={features.specimens} />
                </div>
                <div className="pt-4 pb-8 md:pb-10">
                  <p className="text-body font-medium md:text-lead">{f.name}</p>
                  <p className="mt-1.5 text-body text-muted">{f.fact}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
