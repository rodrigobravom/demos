import { useT } from "@/components/i18n/LocaleProvider";
import { coverArt, type Shape } from "@/lib/cover";
import { fill } from "@/lib/i18n/fill";

type AlbumCoverProps = { name: string; seed?: number | null; className?: string; showName?: boolean };

function Piece({ shape }: { shape: Shape }) {
  const paint = { fill: shape.fill ?? "none", stroke: shape.stroke, strokeWidth: shape.strokeWidth };
  if (shape.el === "circle") return <circle cx={shape.cx} cy={shape.cy} r={shape.r} {...paint} />;
  if (shape.el === "rect") return <rect x={shape.x} y={shape.y} width={shape.width} height={shape.height} {...paint} />;
  return <path d={shape.d} {...paint} />;
}

// Capa do projeto: um pôster de formas tirado do nome (ou da semente escolhida em "Outra arte"), com o nome
// pequeno no alto, como numa capa de disco. O tamanho vem da largura do contêiner (container query): abaixo de
// 196px o nome ficaria menor que 11px e some (ele já está escrito ao lado ou embaixo da capa).
export function AlbumCover({ name, seed, className = "", showName = true }: AlbumCoverProps) {
  const { common } = useT();
  const { palette, composition, shapes } = coverArt(name, seed);
  return (
    <div
      role="img"
      aria-label={fill(common.cover, { name })}
      data-composition={composition}
      className={`@container relative aspect-square overflow-hidden rounded-[var(--radius-art)] ${className}`}
      style={{ background: palette.ground }}
    >
      <svg viewBox="0 0 320 320" aria-hidden className="absolute inset-0 size-full">
        {shapes.map((shape, i) => (
          <Piece key={i} shape={shape} />
        ))}
      </svg>
      {showName && (
        <span
          data-part="cover-name"
          className="absolute top-[6cqi] right-[7cqi] left-[7cqi] truncate text-[max(11px,5.6cqi)] leading-tight font-medium @max-[196px]:hidden"
          style={{ color: palette.ink }}
        >
          {name}
        </span>
      )}
    </div>
  );
}
