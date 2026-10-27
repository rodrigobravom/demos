// O gravador MyDemos: o objeto de design que é a marca e o protagonista da página inicial.
// Desenho plano em SVG (600x900): corpo cor de massa, tela grafite, janela da fita com dois carretéis,
// grade do alto-falante, botão giratório e quatro teclas. As cenas animam as peças marcadas com data-part.

import { useId } from "react";

export type RecorderScreen = { top: string; title: string; progress: number; left?: string; right?: string };
export type RecorderKey = "rec" | "play" | "stop" | "share";

type RecorderProps = {
  screen: RecorderScreen;
  // Várias telas em camadas, com troca cruzada pela opacidade; active diz qual está acesa.
  screens?: RecorderScreen[];
  active?: number;
  lit?: RecorderKey | null;
  spin?: boolean;
  // A luz REC pisca devagar.
  blink?: boolean;
  className?: string;
  label?: string;
};

const PUTTY = "#d9d4cb";
const PUTTY_LIGHT = "#e3dfd7";
const GROUND = "#141414";
const AMBER = "#f2b33d";

const KEYS: { id: RecorderKey; cx: number }[] = [
  { id: "rec", cx: 110 },
  { id: "play", cx: 230 },
  { id: "stop", cx: 350 },
  { id: "share", cx: 470 },
];

function KeyIcon({
  id,
  cx,
  ink,
  dim,
  blink,
}: {
  id: RecorderKey;
  cx: number;
  ink: string;
  dim: boolean;
  blink?: boolean;
}) {
  if (id === "rec")
    return (
      <circle
        data-part="rec-light"
        className={blink ? "rec-blink" : undefined}
        cx={cx}
        cy={790}
        r={13}
        fill={dim ? "#5a2a2c" : "#e5484d"}
      />
    );
  if (id === "play") return <path d={`M${cx - 10} 772 L${cx + 16} 790 L${cx - 10} 808 Z`} fill={ink} />;
  if (id === "stop") return <rect x={cx - 12} y={778} width={24} height={24} rx={3} fill={ink} />;
  return (
    <path
      d={`M${cx - 12} 802 L${cx + 12} 778 M${cx} 778 L${cx + 12} 778 L${cx + 12} 790`}
      stroke={ink}
      strokeWidth={6}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Reel({ cx, spin }: { cx: number; spin?: boolean }) {
  return (
    <g data-part="reel" className={spin ? "reel-spin" : undefined}>
      <circle cx={cx} cy={445} r={58} fill="none" stroke="#5a564f" strokeWidth={10} />
      <circle cx={cx} cy={445} r={22} fill={PUTTY} />
      {[0, 120, 240].map((a) => (
        <rect
          key={a}
          x={cx - 3}
          y={423}
          width={6}
          height={12}
          rx={2}
          fill={GROUND}
          transform={`rotate(${a} ${cx} 445)`}
        />
      ))}
    </g>
  );
}

// O que a tela mostra: projeto, faixa, barra de progresso e tempos. Em camadas, só a acesa fica opaca.
function ScreenLayer({ screen, on, layered }: { screen: RecorderScreen; on: boolean; layered: boolean }) {
  const progress = Math.min(1, Math.max(0, screen.progress));
  const title = screen.title.length > 18 ? `${screen.title.slice(0, 17)}…` : screen.title;
  return (
    <g
      data-part={layered ? "screen-layer" : undefined}
      data-active={layered && on ? "" : undefined}
      aria-hidden={layered && !on ? true : undefined}
      className={layered ? "screen-fade" : undefined}
      style={{ opacity: on ? 1 : 0 }}
    >
      <text x={84} y={116} fill="#8f8a82" fontSize={20} className="font-sans">
        {screen.top}
      </text>
      <text x={84} y={168} fill="#e9e5dd" fontSize={40} fontWeight={500} className="font-sans">
        {title}
      </text>
      <rect x={84} y={214} width={432} height={8} rx={4} fill="#2a2a2a" />
      <rect data-part="screen-progress" x={84} y={214} width={432 * progress} height={8} rx={4} fill={AMBER} />
      <text x={84} y={270} fill="#8f8a82" fontSize={22} className="font-sans num">
        {screen.left ?? ""}
      </text>
      <text x={516} y={270} fill="#8f8a82" fontSize={22} textAnchor="end" className="font-sans num">
        {screen.right ?? ""}
      </text>
    </g>
  );
}

export function Recorder({
  screen,
  screens,
  active = 0,
  lit = null,
  spin = false,
  blink = false,
  className = "",
  label = "Gravador MyDemos",
}: RecorderProps) {
  // O texto da tela nunca sai dela: corta em 18 caracteres e ainda recorta pelo contorno da tela.
  const clip = `screen-${useId().replace(/:/g, "")}`;
  const layers = screens ?? [screen];
  return (
    <svg viewBox="0 0 600 900" role="img" aria-label={label} className={`block h-auto w-full ${className}`}>
      <rect width={600} height={900} rx={44} fill={PUTTY} />
      <rect x={16} y={16} width={568} height={868} rx={32} fill={PUTTY_LIGHT} />

      <defs>
        <clipPath id={clip}>
          <rect x={72} y={64} width={456} height={250} />
        </clipPath>
      </defs>
      <g data-part="screen">
        <rect x={56} y={64} width={488} height={250} rx={14} fill={GROUND} />
        <g clipPath={`url(#${clip})`}>
          {layers.map((layer, i) => (
            <ScreenLayer key={i} screen={layer} on={i === active} layered={layers.length > 1} />
          ))}
        </g>
      </g>

      <rect x={56} y={350} width={488} height={190} rx={14} fill="#1c1c1c" />
      <Reel cx={190} spin={spin} />
      <Reel cx={410} spin={spin} />
      <rect x={248} y={432} width={104} height={26} rx={4} fill="#2a2a2a" />

      <g fill="#b9b3a9">
        {[600, 628, 656, 684].flatMap((cy) =>
          [84, 112, 140, 168, 196, 224].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={6} />),
        )}
      </g>

      <circle cx={430} cy={642} r={70} fill={GROUND} />
      <rect x={425} y={584} width={10} height={34} rx={5} fill={PUTTY_LIGHT} />

      {KEYS.map(({ id, cx }) => {
        const on = lit === id && id !== "rec";
        return (
          <g key={id} data-part={`key-${id}`}>
            <circle cx={cx} cy={790} r={38} fill={on ? AMBER : GROUND} />
            <KeyIcon
              id={id}
              cx={cx}
              ink={on ? GROUND : PUTTY_LIGHT}
              dim={lit !== null && lit !== "rec"}
              blink={blink}
            />
          </g>
        );
      })}
    </svg>
  );
}
