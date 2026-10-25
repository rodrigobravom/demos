// Capa de álbum desenhada a partir do nome do projeto: sempre a mesma para o mesmo nome.

export type CoverArt = { initials: string; hue: number; background: string; ink: string };

// Faixa de violeta/índigo que a identidade visual não usa.
const BANNED_FROM = 250;
const BANNED_TO = 290;

export function coverInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "D";
  const chars = words.length >= 2 ? [Array.from(words[0])[0], Array.from(words[1])[0]] : Array.from(words[0]).slice(0, 2);
  return chars.join("").toLocaleUpperCase("pt-BR");
}

// FNV-1a de 32 bits: rápido e estável entre servidor e navegador.
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (const ch of text.normalize("NFC").toLocaleLowerCase("pt-BR")) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function coverArt(name: string): CoverArt {
  const allowed = 360 - (BANNED_TO - BANNED_FROM + 1);
  let hue = hash(name.trim()) % allowed;
  if (hue >= BANNED_FROM) hue += BANNED_TO - BANNED_FROM + 1;
  return {
    initials: coverInitials(name),
    hue,
    background: `hsl(${hue} 30% 16%)`,
    ink: `hsl(${hue} 55% 86%)`,
  };
}
