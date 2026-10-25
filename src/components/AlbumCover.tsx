import { coverArt } from "@/lib/cover";

type AlbumCoverProps = { name: string; className?: string; showName?: boolean };

// Capa tipográfica do projeto: tom escuro tirado do nome, iniciais grandes em tinta clara do mesmo tom.
// O tamanho vem da largura do contêiner (container query), então serve de miniatura a capa inteira.
export function AlbumCover({ name, className = "", showName = true }: AlbumCoverProps) {
  const art = coverArt(name);
  return (
    <div
      role="img"
      aria-label={`Capa de ${name}`}
      className={`relative aspect-square overflow-hidden rounded-[var(--radius-art)] [container-type:inline-size] ${className}`}
      style={{ background: art.background, color: art.ink }}
    >
      {showName && (
        <span className="absolute top-[7cqi] left-[8cqi] right-[8cqi] truncate text-[max(10px,7cqi)] leading-tight font-medium">
          {name}
        </span>
      )}
      <span className="absolute bottom-[2cqi] left-[6cqi] text-[52cqi] leading-[0.8] font-semibold tracking-[-0.06em]">
        {art.initials}
      </span>
    </div>
  );
}
